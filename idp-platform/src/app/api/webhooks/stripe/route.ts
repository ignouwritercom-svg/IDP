import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { prisma } from '@/lib/prisma';
import { sendEmail, applicationConfirmationEmail, sendAdminNewApplicationNotificationEmail } from '@/lib/ses';
import { getOrCreateGuestUser } from '@/lib/userCreation';

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get('stripe-signature');

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || process.env.STRIPE_MERCHANT_KEY_ID;

  let event;
  try {
    if (webhookSecret && signature) {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } else {
      event = JSON.parse(body);
    }
  } catch (err: any) {
    console.error('Stripe Webhook Error:', err.message);
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;
    console.log(`✅ Stripe PaymentIntent succeeded: ${paymentIntent.id}`);

    try {
      const dbPayment = await prisma.payment.findFirst({
        where: { providerPaymentId: paymentIntent.id },
        include: { application: true },
      });

      if (dbPayment) {
        const needsActivation =
          dbPayment.status !== 'COMPLETED' ||
          dbPayment.application.status === 'PENDING_PAYMENT';

        await prisma.payment.update({
          where: { id: dbPayment.id },
          data: { status: 'COMPLETED' },
        });

        if (dbPayment.application.status === 'PENDING_PAYMENT') {
          await prisma.application.update({
            where: { id: dbPayment.application.id },
            data: { status: 'PENDING' },
          });
        }

        if (needsActivation) {
          const user = await prisma.user.findUnique({
            where: { id: dbPayment.application.userId },
          });

          // Send confirmation email
          try {
            await sendEmail(
              dbPayment.application.email,
              `Your IDP Application #${dbPayment.application.id.slice(-8).toUpperCase()} — Payment Confirmed ✅`,
              applicationConfirmationEmail({
                ...dbPayment.application,
                password: user?.plainPassword || null,
              })
            );
          } catch (emailErr) {
            console.error('[Stripe Webhook] User confirmation email failed:', emailErr);
          }

          // Send admin notification
          try {
            await sendAdminNewApplicationNotificationEmail(
              { ...dbPayment.application },
              'STRIPE'
            );
          } catch (adminErr) {
            console.error('[Stripe Webhook] Admin notification failed:', adminErr);
          }
        }
      }
    } catch (dbErr) {
      console.error('[Stripe Webhook] Error processing payment intent:', dbErr);
    }
  }

  return NextResponse.json({ received: true });
}
