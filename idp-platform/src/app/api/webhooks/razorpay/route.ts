import { NextRequest, NextResponse } from 'next/server';
import { verifyWebhookSignature } from '@/lib/razorpay';
import { prisma } from '@/lib/prisma';
import { sendEmail, applicationConfirmationEmail, sendAdminNewApplicationNotificationEmail } from '@/lib/ses';
import { getOrCreateGuestUser } from '@/lib/userCreation';

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get('x-razorpay-signature') || '';

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  const event = JSON.parse(rawBody);

  if (event.event === 'payment.captured') {
    const payment = event.payload?.payment?.entity;
    if (payment) {
      const orderId = payment.order_id;
      const paymentId = payment.id;
      const notesAppId = payment.notes?.applicationId;

      let dbPayment = await prisma.payment.findFirst({
        where: {
          OR: [
            ...(orderId ? [{ providerOrderId: orderId }] : []),
            ...(paymentId ? [{ providerPaymentId: paymentId }] : []),
            ...(notesAppId ? [{ applicationId: notesAppId }] : []),
          ],
        },
        include: { application: true },
      });

      if (dbPayment) {
        const needsActivation =
          dbPayment.status !== 'COMPLETED' ||
          dbPayment.application.status === 'PENDING_PAYMENT';

        await prisma.payment.update({
          where: { id: dbPayment.id },
          data: {
            status: 'COMPLETED',
            providerPaymentId: paymentId || dbPayment.providerPaymentId,
          },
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
            console.error('[Razorpay Webhook] User confirmation email failed:', emailErr);
          }

          // Send admin notification
          try {
            await sendAdminNewApplicationNotificationEmail(
              { ...dbPayment.application },
              'RAZORPAY'
            );
          } catch (adminErr) {
            console.error('[Razorpay Webhook] Admin notification failed:', adminErr);
          }

          // Check for partner commission via coupon
          if (dbPayment.application.couponCode) {
            const coupon = await prisma.coupon.findUnique({
              where: { code: dbPayment.application.couponCode },
            });
            if (coupon?.partnerId) {
              const commissionAmount = (dbPayment.amount * coupon.commissionRate) / 100;
              await prisma.commission.create({
                data: {
                  partnerId: coupon.partnerId,
                  paymentId: dbPayment.id,
                  amount: commissionAmount,
                  status: 'PENDING',
                },
              });
              await prisma.partner.update({
                where: { id: coupon.partnerId },
                data: {
                  totalReferrals: { increment: 1 },
                  totalCommissionEarned: { increment: commissionAmount },
                },
              });
            }
          }
        }
      } else if (payment.email) {
        // Fallback: Recover payment that had no pre-created record
        try {
          const email = payment.email;
          const phone = payment.contact || '';
          const amountPaid = payment.amount ? payment.amount / 100 : 31;
          const currency = (payment.currency || 'USD').toUpperCase();
          const fullName = payment.notes?.fullName || `Applicant (${email.split('@')[0]})`;

          const guestUser = await getOrCreateGuestUser({
            email,
            fullName,
            phone,
            country: 'International',
          });

          const recoveredApp = await prisma.application.create({
            data: {
              userId: guestUser.userId,
              productType: 'DIGITAL',
              validity: 1,
              status: 'PENDING',
              fullName,
              email,
              phone,
              country: 'International',
              currency,
              baseAmount: amountPaid,
              finalAmount: amountPaid,
              adminNotes: `Auto-recovered from Razorpay Webhook for Payment ID: ${paymentId}`,
              payment: {
                create: {
                  provider: 'RAZORPAY',
                  amount: amountPaid,
                  currency,
                  status: 'COMPLETED',
                  providerPaymentId: paymentId,
                  providerOrderId: orderId || `rec_${paymentId}`,
                },
              },
            },
          });

          try {
            await sendEmail(
              email,
              `Your IDP Application #${recoveredApp.id.slice(-8).toUpperCase()} — Payment Confirmed ✅`,
              applicationConfirmationEmail({
                fullName,
                email,
                phone,
                country: 'International',
                productType: 'DIGITAL',
                validity: 1,
                finalAmount: amountPaid,
                currency,
                id: recoveredApp.id,
                password: guestUser.generatedPassword || null,
              })
            );
          } catch (emailErr) {
            console.error('[Razorpay Webhook Recovery] Email failed:', emailErr);
          }

          try {
            await sendAdminNewApplicationNotificationEmail(
              { ...recoveredApp },
              'RAZORPAY'
            );
          } catch (adminErr) {
            console.error('[Razorpay Webhook Recovery] Admin email failed:', adminErr);
          }
        } catch (recoverErr) {
          console.error('[Razorpay Webhook] Failed to auto-recover unlinked payment:', recoverErr);
        }
      }
    }
  }

  return NextResponse.json({ received: true });
}
