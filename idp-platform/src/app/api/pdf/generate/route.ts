import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { generateQRCode } from '@/lib/qr';
import { generateIDPBooklet, generateIDCard } from '@/lib/pdf';
import { uploadFile } from '@/lib/s3';
import { sendEmail, applicationApprovedEmail } from '@/lib/ses';
import { nanoid } from 'nanoid';
import { format } from 'date-fns';

const schema = z.object({ applicationId: z.string() });

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { clerkId: userId } });
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const application = await prisma.application.findUnique({
    where: { id: parsed.data.applicationId },
    include: { user: true },
  });

  if (!application) return NextResponse.json({ error: 'Application not found' }, { status: 404 });

  // Generate IDP number
  const idpNumber = `IDP-${format(new Date(), 'yyyyMMdd')}-${nanoid(5).toUpperCase()}`;

  // Generate QR code
  const qrDataUrl = await generateQRCode(application.id);

  // Generate PDFs
  const bookletBuffer = await generateIDPBooklet(
    { ...application, idpNumber },
    qrDataUrl
  );
  const idCardBuffer = await generateIDCard(
    { ...application, idpNumber },
    qrDataUrl
  );

  // Upload to S3
  const bookletKey = `idps/${application.id}/booklet.pdf`;
  const idCardKey = `idps/${application.id}/idcard.pdf`;

  await uploadFile(bookletKey, Buffer.from(bookletBuffer), 'application/pdf');
  await uploadFile(idCardKey, Buffer.from(idCardBuffer), 'application/pdf');

  // Update application
  const updated = await prisma.application.update({
    where: { id: application.id },
    data: {
      idpNumber,
      qrCode: qrDataUrl,
      pdfBookletUrl: bookletKey,
      pdfIdCardUrl: idCardKey,
      status: 'APPROVED',
    },
  });

  // Generate presigned download URLs for email
  const { getPresignedDownloadUrl } = await import('@/lib/s3');
  const bookletUrl = await getPresignedDownloadUrl(bookletKey);
  const idCardUrl = await getPresignedDownloadUrl(idCardKey);

  // Send approval email
  try {
    await sendEmail(
      application.email,
      'Your IDP is Ready — Download Now 🎉',
      applicationApprovedEmail(
        { ...updated, idpNumber: updated.idpNumber! },
        bookletUrl,
        idCardUrl
      )
    );
  } catch (err) {
    console.error('Approval email failed:', err);
  }

  return NextResponse.json({ success: true, pdfBookletUrl: bookletUrl, pdfIdCardUrl: idCardUrl });
}
