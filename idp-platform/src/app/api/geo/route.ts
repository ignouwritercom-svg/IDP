import { NextRequest, NextResponse } from 'next/server';
import { detectGeo } from '@/lib/geo';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const forwarded = req.headers.get('x-forwarded-for');
  const realIp = req.headers.get('x-real-ip');
  const ip = forwarded?.split(',')[0]?.trim() || realIp || undefined;

  const geo = await detectGeo(ip);

  return NextResponse.json(geo, {
    headers: { 'Cache-Control': 'no-store' },
  });
}
