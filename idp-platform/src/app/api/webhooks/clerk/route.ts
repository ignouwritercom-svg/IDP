import { NextRequest, NextResponse } from 'next/server';
import { sendEmail } from '@/lib/ses';

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    const eventType = payload?.type;

    // Handle Clerk email.created event (fires when OTP or verification email is requested)
    if (eventType === 'email.created') {
      const data = payload?.data;
      const toEmail = data?.to_email_address;
      const subject = data?.subject || 'Your Verification Code';
      const body = data?.body || '';

      if (toEmail && body) {
        await sendEmail(toEmail, subject, body);
        console.log(`[Clerk Webhook] Successfully delivered OTP email via Resend to: ${toEmail}`);
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[Clerk Webhook Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Webhook processing failed' },
      { status: 500 }
    );
  }
}
