// Local-disk file storage (used when STORAGE_DRIVER=local).
//
// Files live in a folder on this server (STORAGE_DIR) under their original
// keys, e.g. uploads/passports/<applicationId>/<timestamp>.jpg.
// Browsers upload/download through short-lived, HMAC-signed links handled by
// /api/files/upload and /api/files/download, which replace S3 presigned URLs.
//
// Required env when enabled:
//   STORAGE_DRIVER=local
//   STORAGE_DIR              absolute folder, e.g. /var/www/idp-files
//   STORAGE_SIGNING_SECRET   random string, 32+ characters
// Optional env:
//   STORAGE_PUBLIC_ORIGIN    origin used in signed links (default NEXT_PUBLIC_APP_URL)
//   STORAGE_PUBLIC_URL       base URL nginx serves public files from, e.g. https://files.example.com
//   STORAGE_MAX_UPLOAD_MB    max upload size in MB (default 30)

import { createHmac, randomBytes, timingSafeEqual } from 'crypto';
import { createReadStream, promises as fs } from 'fs';
import path from 'path';

export interface StoredObject {
  Body?: { transformToByteArray(): Promise<Uint8Array> };
  ContentType?: string;
}

export type LinkAction = 'upload' | 'download';

interface TokenPayload {
  k: string; // storage key
  a: LinkAction;
  e: number; // expiry, unix seconds
  t?: string; // required Content-Type for uploads
}

export class StorageTooLargeError extends Error {
  constructor() {
    super('File is too large');
    this.name = 'StorageTooLargeError';
  }
}

export const MAX_UPLOAD_BYTES =
  (Number(process.env.STORAGE_MAX_UPLOAD_MB) > 0 ? Number(process.env.STORAGE_MAX_UPLOAD_MB) : 30) *
  1024 *
  1024;

const FILE_MODE = 0o640;
const DIR_MODE = 0o750;

function rootDir(): string {
  const dir = process.env.STORAGE_DIR;
  if (!dir) throw new Error('STORAGE_DIR is not set');
  return path.resolve(dir);
}

function signingSecret(): string {
  const secret = process.env.STORAGE_SIGNING_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('STORAGE_SIGNING_SECRET must be set to a random string of 32+ characters');
  }
  return secret;
}

function publicOrigin(): string {
  return (process.env.STORAGE_PUBLIC_ORIGIN || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(
    /\/+$/,
    ''
  );
}

/** Public URL for files that nginx serves directly (blog/media/page images). */
export function publicUrl(key: string): string {
  const base = (process.env.STORAGE_PUBLIC_URL || (process.env.CLOUDFRONT_DOMAIN ? `https://${process.env.CLOUDFRONT_DOMAIN}` : publicOrigin())).replace(/\/+$/, '');
  return `${base}/${key}`;
}

/** Turns a storage key into an absolute path inside STORAGE_DIR, or throws. */
export function resolveKeyPath(key: string): string {
  if (typeof key !== 'string' || key.length === 0 || key.length > 512) {
    throw new Error('Invalid storage key');
  }
  if (key.includes('\0') || key.includes('\\') || key.startsWith('/')) {
    throw new Error('Invalid storage key');
  }
  const parts = key.split('/');
  if (parts.some((p) => p === '' || p === '.' || p === '..')) {
    throw new Error('Invalid storage key');
  }
  const root = rootDir();
  const full = path.resolve(root, ...parts);
  if (!full.startsWith(root + path.sep)) {
    throw new Error('Invalid storage key');
  }
  return full;
}

// ---- signed links ---------------------------------------------------------

function sign(body: string): Buffer {
  return createHmac('sha256', signingSecret()).update(body).digest();
}

export function createToken(payload: TokenPayload): string {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${body}.${sign(body).toString('base64url')}`;
}

export function verifyToken(token: string, action: LinkAction): TokenPayload | null {
  const pieces = token.split('.');
  if (pieces.length !== 2 || !pieces[0] || !pieces[1]) return null;
  const [body, sig] = pieces;
  const expected = sign(body);
  const given = Buffer.from(sig, 'base64url');
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  let payload: TokenPayload;
  try {
    payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
  if (!payload || payload.a !== action || typeof payload.k !== 'string' || typeof payload.e !== 'number') {
    return null;
  }
  if (Math.floor(Date.now() / 1000) > payload.e) return null;
  return payload;
}

/**
 * Recovers the storage key from one of our own signed links
 * (https://host/api/files/download?token=...). The signature must be valid, but
 * expiry is ignored, so a form that was open for hours can still be saved.
 * Returns null for anything that is not a genuine link we issued.
 */
export function keyFromSignedUrl(link: string): string | null {
  try {
    const url = new URL(link);
    if (url.pathname !== '/api/files/download' && url.pathname !== '/api/files/upload') return null;
    const token = url.searchParams.get('token') ?? '';
    const pieces = token.split('.');
    if (pieces.length !== 2 || !pieces[0] || !pieces[1]) return null;
    const expected = sign(pieces[0]);
    const given = Buffer.from(pieces[1], 'base64url');
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
    const payload = JSON.parse(Buffer.from(pieces[0], 'base64url').toString('utf8'));
    if (!payload || typeof payload.k !== 'string') return null;
    resolveKeyPath(payload.k);
    return payload.k;
  } catch {
    return null;
  }
}

export function signedUrl(action: LinkAction, key: string, expiresInSeconds: number, mimeType?: string): string {
  resolveKeyPath(key); // reject bad keys before signing
  const token = createToken({
    k: key,
    a: action,
    e: Math.floor(Date.now() / 1000) + expiresInSeconds,
    ...(mimeType ? { t: mimeType.toLowerCase() } : {}),
  });
  return `${publicOrigin()}/api/files/${action}?token=${token}`;
}

// ---- file operations ------------------------------------------------------

async function ensureParent(full: string) {
  await fs.mkdir(path.dirname(full), { recursive: true, mode: DIR_MODE });
}

function tempPathFor(full: string) {
  return `${full}.tmp-${randomBytes(6).toString('hex')}`;
}

export async function writeBuffer(key: string, data: Buffer): Promise<void> {
  const full = resolveKeyPath(key);
  await ensureParent(full);
  const tmp = tempPathFor(full);
  try {
    await fs.writeFile(tmp, data, { mode: FILE_MODE });
    await fs.rename(tmp, full);
  } catch (err) {
    await fs.rm(tmp, { force: true });
    throw err;
  }
}

/** Streams an upload to disk, refusing anything larger than maxBytes. */
export async function writeFromStream(
  key: string,
  source: AsyncIterable<Uint8Array>,
  maxBytes: number = MAX_UPLOAD_BYTES
): Promise<number> {
  const full = resolveKeyPath(key);
  await ensureParent(full);
  const tmp = tempPathFor(full);
  const handle = await fs.open(tmp, 'wx', FILE_MODE);
  let total = 0;
  try {
    for await (const chunk of source) {
      total += chunk.byteLength;
      if (total > maxBytes) throw new StorageTooLargeError();
      await handle.write(chunk);
    }
    await handle.close();
    await fs.rename(tmp, full);
    return total;
  } catch (err) {
    await handle.close().catch(() => {});
    await fs.rm(tmp, { force: true });
    throw err;
  }
}

export async function readObject(key: string): Promise<StoredObject> {
  const full = resolveKeyPath(key);
  let buf: Buffer;
  try {
    buf = await fs.readFile(full);
  } catch (err: any) {
    if (err?.code === 'ENOENT') {
      const notFound = new Error('The specified key does not exist.');
      notFound.name = 'NoSuchKey';
      throw notFound;
    }
    throw err;
  }
  return {
    Body: { transformToByteArray: async () => new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength) },
    ContentType: contentTypeForKey(key),
  };
}

export async function statFile(key: string): Promise<{ size: number } | null> {
  try {
    const st = await fs.stat(resolveKeyPath(key));
    return st.isFile() ? { size: st.size } : null;
  } catch (err: any) {
    if (err?.code === 'ENOENT') return null;
    throw err;
  }
}

export function openReadStream(key: string) {
  return createReadStream(resolveKeyPath(key));
}

export async function deleteFile(key: string): Promise<void> {
  await fs.rm(resolveKeyPath(key), { force: true });
}

// ---- content types --------------------------------------------------------

const CONTENT_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

export function contentTypeForKey(key: string): string {
  const ext = key.includes('.') ? key.split('.').pop()!.toLowerCase() : '';
  return CONTENT_TYPES[ext] ?? 'application/octet-stream';
}

/** Only these are shown inside the browser; everything else downloads as a file. */
export function isInlineSafe(contentType: string): boolean {
  return contentType.startsWith('image/') || contentType === 'application/pdf';
}
