import { NextRequest, NextResponse } from 'next/server';
import { Readable } from 'stream';
import { contentTypeForKey, isInlineSafe, openReadStream, statFile, verifyToken } from '@/lib/diskStorage';

// Serves files for links made with getPresignedDownloadUrl() when
// STORAGE_DRIVER=local. Authorization is the signed, short-lived token.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function reply(status: number, message: string) {
  return new NextResponse(message, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function GET(req: NextRequest) {
  if (process.env.STORAGE_DRIVER !== 'local') return reply(404, 'Not found');

  const token = req.nextUrl.searchParams.get('token') ?? '';
  const payload = verifyToken(token, 'download');
  if (!payload) return reply(403, 'Invalid or expired link');

  const info = await statFile(payload.k).catch(() => null);
  if (!info) return reply(404, 'File not found');

  const contentType = contentTypeForKey(payload.k);
  const fileName = payload.k.split('/').pop() ?? 'file';
  const stream = openReadStream(payload.k);
  const body = Readable.toWeb(stream) as unknown as ReadableStream;

  return new NextResponse(body, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Content-Length': String(info.size),
      'Content-Disposition': `${isInlineSafe(contentType) ? 'inline' : 'attachment'}; filename="${fileName.replace(/[^\w.\-]/g, '_')}"`,
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
      'Cache-Control': 'private, max-age=300',
    },
  });
}
