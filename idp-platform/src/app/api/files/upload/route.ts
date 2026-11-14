import { NextRequest, NextResponse } from 'next/server';
import { StorageTooLargeError, MAX_UPLOAD_BYTES, verifyToken, writeFromStream } from '@/lib/diskStorage';

// Receives browser uploads made with links from getPresignedUploadUrl()
// when STORAGE_DRIVER=local. Authorization is the signed, short-lived token.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function reply(status: number, message: string) {
  return new NextResponse(message, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function PUT(req: NextRequest) {
  if (process.env.STORAGE_DRIVER !== 'local') return reply(404, 'Not found');

  const token = req.nextUrl.searchParams.get('token') ?? '';
  const payload = verifyToken(token, 'upload');
  if (!payload) return reply(403, 'Invalid or expired link');

  const sentType = (req.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
  if (payload.t && sentType !== payload.t) return reply(415, 'Unexpected content type');

  const declared = Number(req.headers.get('content-length') ?? '0');
  if (declared > MAX_UPLOAD_BYTES) return reply(413, 'File is too large');
  if (!req.body) return reply(400, 'Empty upload');

  try {
    await writeFromStream(payload.k, req.body as unknown as AsyncIterable<Uint8Array>);
  } catch (err) {
    if (err instanceof StorageTooLargeError) return reply(413, 'File is too large');
    console.error('[files/upload] failed:', err);
    return reply(500, 'Upload failed');
  }
  return new NextResponse(null, { status: 200, headers: { 'Cache-Control': 'no-store' } });
}
