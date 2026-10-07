import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { z } from 'zod';
import { createOrder } from '@/lib/razorpay';
import { getDbPrices } from '@/lib/pricing-server';
import { fetchRates } from '@/lib/currency';
import { prisma } from '@/lib/prisma';
import { getOrCreateGuestUser } from '@/lib/userCreation';

const applicationDataSchema = z.object({
  productType: z.enum(['DIGITAL', 'NFC_KIT']),
  validity: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  fullName: z.string(),
  email: z.string().email(),
  phone: z.string(),
  dob: z.string().optional(),
  country: z.string(),
  address: z.string().optional(),
  destinationCountry: z.string().optional(),
  licenseNumber: z.string().optional(),
  licenseIssueDate: z.string().optional(),
  licenseExpiryDate: z.string().optional(),
  gender: z.string().optional(),
  countryOfBirth: z.string().optional(),
  countryOfResidence: z.string().optional(),
  licenseClass: z.string().optional(),
  parentName: z.string().optional(),
  currency: z.string().default('USD'),
  baseAmount: z.number(),
  finalAmount: z.number(),
  couponCode: z.string().optional(),
  discountAmount: z.number().default(0),
  adminNotes: z.string().optional(),
});

const schema = z.object({
  productType: z.enum(['DIGITAL', 'NFC_KIT']),
  validity: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  currency: z.string().default('USD'),
  couponCode: z.string().optional(),
  discountAmount: z.number().min(0).default(0),
  applicationData: applicationDataSchema.optional(),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const { productType, validity, currency, discountAmount, applicationData } = parsed.data;
  const { usdPrices, inrPrices } = await getDbPrices();
  
  let baseAmount = usdPrices[productType][validity];
  if (currency === 'INR') {
    baseAmount = inrPrices[productType][validity];
  } else if (currency !== 'USD') {
    const rates = await fetchRates();
    if (rates && rates[currency]) {
      baseAmount = Math.ceil(baseAmount * rates[currency]);
    }
  }
  
  const finalAmount = Math.max(0, baseAmount - discountAmount);

  // Razorpay test accounts created in India cannot process USD payments.
  // In test mode: we convert USD → INR (approximate rate) so the modal shows
  // a realistic rupee figure. With LIVE keys this block is skipped entirely
  // and the customer is charged the exact USD amount they see on screen.
  const isTestKey = process.env.RAZORPAY_KEY_ID?.startsWith('rzp_test_');
  let gatewayCurrency = currency;
  let gatewayAmount = finalAmount;

  if (currency === 'USD' && isTestKey) {
    gatewayCurrency = 'INR';
    // Use a fixed approximate conversion rate for test only
    const USD_TO_INR = 84;
    gatewayAmount = Math.round(finalAmount * USD_TO_INR);
  }

  // Pre-create draft application if applicationData is provided
  let createdApplicationId: string | undefined;

  if (applicationData) {
    try {
      const { userId } = await auth();
      let userIdToLink = '';
      if (userId) {
        let user = await prisma.user.findUnique({ where: { clerkId: userId } });
        if (!user) {
          user = await prisma.user.create({
            data: {
              clerkId: userId,
              email: applicationData.email,
              name: applicationData.fullName,
              phone: applicationData.phone,
              country: applicationData.country,
            },
          });
        }
        userIdToLink = user.id;
      } else {
        const guestUser = await getOrCreateGuestUser({
          email: applicationData.email,
          fullName: applicationData.fullName,
          phone: applicationData.phone,
          country: applicationData.country,
        });
        userIdToLink = guestUser.userId;
      }

      const draftApp = await prisma.application.create({
        data: {
          userId: userIdToLink,
          productType: applicationData.productType,
          validity: applicationData.validity,
          status: 'PENDING_PAYMENT',
          fullName: applicationData.fullName,
          email: applicationData.email,
          phone: applicationData.phone,
          dob: applicationData.dob ? new Date(applicationData.dob) : null,
          country: applicationData.country,
          address: applicationData.address,
          destinationCountry: applicationData.destinationCountry,
          licenseNumber: applicationData.licenseNumber,
          licenseIssueDate: applicationData.licenseIssueDate ? new Date(applicationData.licenseIssueDate) : null,
          licenseExpiryDate: applicationData.licenseExpiryDate ? new Date(applicationData.licenseExpiryDate) : null,
          gender: applicationData.gender,
          countryOfBirth: applicationData.countryOfBirth,
          countryOfResidence: applicationData.countryOfResidence,
          licenseClass: applicationData.licenseClass,
          parentName: applicationData.parentName,
          currency: applicationData.currency,
          baseAmount: applicationData.baseAmount,
          finalAmount: applicationData.finalAmount,
          couponCode: applicationData.couponCode,
          discountAmount: applicationData.discountAmount,
          adminNotes: applicationData.adminNotes,
        },
      });
      createdApplicationId = draftApp.id;
    } catch (draftErr) {
      console.error('[Razorpay] Failed to pre-save draft application:', draftErr);
    }
  }

  let order;
  try {
    const orderNotes: Record<string, string> = {
      service: 'IDP Application',
    };
    if (createdApplicationId) orderNotes.applicationId = createdApplicationId;
    if (applicationData?.email) orderNotes.email = applicationData.email;

    order = await createOrder(gatewayAmount, gatewayCurrency, `IDP-${Date.now()}`, orderNotes);

    // If draft application was created, link payment record with providerOrderId
    if (createdApplicationId && order?.id) {
      await prisma.payment.create({
        data: {
          applicationId: createdApplicationId,
          provider: 'RAZORPAY',
          amount: finalAmount,
          currency: currency,
          status: 'PENDING',
          providerOrderId: order.id,
        },
      });
    }
  } catch (err: any) {
    console.error('[Razorpay] order creation failed:', err);
    const message =
      err?.error?.description ||
      err?.message ||
      'Razorpay order creation failed';
    return NextResponse.json({ error: message }, { status: 502 });
  }

  return NextResponse.json({
    orderId: order.id,
    amount: gatewayAmount,
    currency: gatewayCurrency,
    keyId: process.env.RAZORPAY_KEY_ID,
    applicationId: createdApplicationId,
  });
}
