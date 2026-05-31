import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { z } from 'zod';
import { createOrder } from '@/lib/razorpay';
import { BASE_PRICES } from '@/config/pricing';

const schema = z.object({
  productType: z.enum(['DIGITAL', 'NFC_KIT']),
  validity: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  currency: z.string().default('USD'),
  couponCode: z.string().optional(),
  discountAmount: z.number().min(0).default(0),
});

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const { productType, validity, currency, discountAmount } = parsed.data;
  const baseAmount = BASE_PRICES[productType][validity];
  const finalAmount = Math.max(0, baseAmount - discountAmount);

  // Razorpay test accounts created in India do not have international card payments enabled by default,
  // causing USD payments to fail during local testing. We map USD to INR for test transactions.
  const isTestKey = process.env.RAZORPAY_KEY_ID?.startsWith('rzp_test_');
  const gatewayCurrency = (currency === 'USD' && isTestKey) ? 'INR' : currency;

  const order = await createOrder(finalAmount, gatewayCurrency, `IDP-${Date.now()}`);

  return NextResponse.json({
    orderId: order.id,
    amount: finalAmount,
    currency: gatewayCurrency,
    keyId: process.env.RAZORPAY_KEY_ID,
  });
}
