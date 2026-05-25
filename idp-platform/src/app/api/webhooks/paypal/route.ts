import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const event = JSON.parse(rawBody);

  // PayPal signature verification would be done here in production
  // using the PayPal-Transmission-Id, PayPal-Transmission-Time, etc. headers
  // For now, we process trusted events
  if (event.event_type === 'PAYMENT.CAPTURE.COMPLETED') {
    const orderId = event.resource?.supplementary_data?.related_ids?.order_id;
    if (orderId) {
      const dbPayment = await prisma.payment.findFirst({
        where: { providerOrderId: orderId },
        include: { application: true },
      });
      if (dbPayment) {
        await prisma.payment.update({
          where: { id: dbPayment.id },
          data: { status: 'COMPLETED' },
        });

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
          }
        }
      }
    }
  }

  return NextResponse.json({ received: true });
}
