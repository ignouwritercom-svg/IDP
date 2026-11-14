import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

// Storage backend: AWS S3 by default. Set S3_ENDPOINT to use an S3-compatible
// server (MinIO on the VPS) instead:
//   S3_ENDPOINT           public URL used inside presigned links (browser-facing)
//   S3_INTERNAL_ENDPOINT  optional server-side URL (e.g. http://127.0.0.1:9000)
//   S3_REGION, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY
// AWS_* variables stay in use for SES and as fallbacks. With none of the S3_*
// variables set, behaviour is identical to the original AWS S3 setup.
const S3_ENDPOINT = process.env.S3_ENDPOINT || undefined;
const S3_INTERNAL_ENDPOINT = process.env.S3_INTERNAL_ENDPOINT || S3_ENDPOINT;

const clientConfig = {
  region: process.env.S3_REGION || (S3_ENDPOINT ? 'us-east-1' : process.env.AWS_REGION!),
  credentials: {
    accessKeyId: (process.env.S3_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID)!,
    secretAccessKey: (process.env.S3_SECRET_ACCESS_KEY || process.env.AWS_SECRET_ACCESS_KEY)!,
  },
  ...(S3_ENDPOINT
    ? {
        forcePathStyle: true,
        requestChecksumCalculation: 'WHEN_REQUIRED' as const,
        responseChecksumValidation: 'WHEN_REQUIRED' as const,
      }
    : {}),
};

// Server-side reads, writes and deletes.
const s3 = new S3Client({
  ...clientConfig,
  ...(S3_INTERNAL_ENDPOINT ? { endpoint: S3_INTERNAL_ENDPOINT } : {}),
});

// Presigned URLs are opened by browsers, so they must be signed for the public host.
const s3Signer = S3_ENDPOINT ? new S3Client({ ...clientConfig, endpoint: S3_ENDPOINT }) : s3;

const BUCKET = (process.env.S3_BUCKET || process.env.AWS_S3_BUCKET)!;
const CLOUDFRONT_DOMAIN = process.env.CLOUDFRONT_DOMAIN!;

export async function uploadFile(
  key: string,
  buffer: Buffer,
  mimeType: string
): Promise<string> {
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
  return getSignedUrl(
    s3Signer,
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      ContentType: mimeType,
    }),
    { expiresIn }
  );
}

export function getS3KeyFromUrl(urlOrKey: string): string {
  if (urlOrKey.startsWith("http://") || urlOrKey.startsWith("https://")) {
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

export async function getPresignedDownloadUrl(
  keyOrUrl: string,
  expiresIn = 60 * 60 * 24 * 7 // 7 days
): Promise<string> {
  const key = getS3KeyFromUrl(keyOrUrl);
  return getSignedUrl(
    s3Signer,
    new GetObjectCommand({
      Bucket: BUCKET,
      Key: key,
    }),
    { expiresIn }
  );
}

export async function deleteObject(key: string): Promise<void> {
  await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
}

export async function getS3Object(keyOrUrl: string) {
  const key = getS3KeyFromUrl(keyOrUrl);
  return s3.send(
    new GetObjectCommand({
      Bucket: BUCKET,
      Key: key,
    })
  );
}

export function getCloudFrontUrl(key: string): string {
  return `https://${CLOUDFRONT_DOMAIN}/${key}`;
}
