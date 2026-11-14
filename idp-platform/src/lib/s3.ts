import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import * as disk from './diskStorage';
import type { StoredObject } from './diskStorage';

// Storage backend:
//   STORAGE_DRIVER=local  -> files live in a folder on this server (see diskStorage.ts)
//   anything else         -> AWS S3 + CloudFront (original behaviour)
const USE_DISK = process.env.STORAGE_DRIVER === 'local';

const s3 = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

const BUCKET = process.env.AWS_S3_BUCKET!;
const CLOUDFRONT_DOMAIN = process.env.CLOUDFRONT_DOMAIN!;

export function getS3KeyFromUrl(urlOrKey: string): string {
  if (urlOrKey.startsWith("http://") || urlOrKey.startsWith("https://")) {
    // Our own signed links (local-disk storage): the key is inside the signed token.
    const signedKey = disk.keyFromSignedUrl(urlOrKey);
    if (signedKey) return signedKey;
    try {
      const url = new URL(urlOrKey);
      // Remove leading slash if present
      return decodeURIComponent(url.pathname.substring(1));
    } catch (e) {
      console.error("Failed to parse URL, using raw string", e);
    }
  }
  return urlOrKey;
}

export function getCloudFrontUrl(key: string): string {
  if (USE_DISK) return disk.publicUrl(key);
  return `https://${CLOUDFRONT_DOMAIN}/${key}`;
}

export async function uploadFile(
  key: string,
  buffer: Buffer,
  mimeType: string
): Promise<string> {
  if (USE_DISK) {
    await disk.writeBuffer(key, buffer);
    return getCloudFrontUrl(key);
  }
  await s3.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: buffer,
      ContentType: mimeType,
    })
  );
  return getCloudFrontUrl(key);
}

export const uploadToS3 = uploadFile;

export async function getPresignedUploadUrl(
  key: string,
  mimeType: string,
  expiresIn = 300
): Promise<string> {
  if (USE_DISK) return disk.signedUrl('upload', key, expiresIn, mimeType);
  return getSignedUrl(
    s3,
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      ContentType: mimeType,
    }),
    { expiresIn }
  );
}

export async function getPresignedDownloadUrl(
  keyOrUrl: string,
  expiresIn = 60 * 60 * 24 * 7 // 7 days
): Promise<string> {
  const key = getS3KeyFromUrl(keyOrUrl);
  if (USE_DISK) return disk.signedUrl('download', key, expiresIn);
  return getSignedUrl(
    s3,
    new GetObjectCommand({
      Bucket: BUCKET,
      Key: key,
    }),
    { expiresIn }
  );
}

export async function deleteObject(key: string): Promise<void> {
  if (USE_DISK) return disk.deleteFile(getS3KeyFromUrl(key));
  await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
}

export async function getS3Object(keyOrUrl: string): Promise<StoredObject> {
  const key = getS3KeyFromUrl(keyOrUrl);
  if (USE_DISK) return disk.readObject(key);
  return s3.send(
    new GetObjectCommand({
      Bucket: BUCKET,
      Key: key,
    })
  );
}
