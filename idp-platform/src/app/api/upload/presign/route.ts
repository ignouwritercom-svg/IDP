import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { z } from 'zod';
import { getPresignedUploadUrl, getPresignedDownloadUrl, getCloudFrontUrl } from '@/lib/s3';

const presignSchema = z.object({
  key: z.string().min(1).refine((k) => k.startsWith('uploads/'), {
    message: 'Key must start with uploads/',
  }),
  mimeType: z.string().refine((m) => m.startsWith('image/'), {
    message: 'Only image/* MIME types are allowed',
  }),
});

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const parsed = presignSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { key, mimeType } = parsed.data;
  const uploadUrl = await getPresignedUploadUrl(key, mimeType, 300);
  const cloudFrontUrl = getCloudFrontUrl(key);

  return NextResponse.json({ uploadUrl, key, cloudFrontUrl });
}
