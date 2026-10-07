import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { z } from 'zod';
import { verifySignature } from '@/lib/razorpay';
import { prisma } from '@/lib/prisma';
import { sendEmail, applicationConfirmationEmail, sendAdminNewApplicationNotificationEmail } from '@/lib/ses';

const schema = z.object({
  razorpay_payment_id: z.string(),
  razorpay_order_id: z.string(),
  razorpay_signature: z.string(),
  applicationData: z.object({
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
  }),
});

import { getOrCreateGuestUser } from '@/lib/userCreation';

export async function POST(req: NextRequest) {
  const { userId } = await auth();

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const { razorpay_payment_id, razorpay_order_id, razorpay_signature, applicationData } = parsed.data;

  const isValid = verifySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);
  if (!isValid) return NextResponse.json({ error: 'Invalid payment signature' }, { status: 400 });

  // Idempotency check: prevent duplicate application creation for the same payment
  let existingPayment = await prisma.payment.findFirst({
    where: {
      OR: [
        { providerPaymentId: razorpay_payment_id },
        { providerOrderId: razorpay_order_id },
      ],
    },
    include: { application: true },
  });

  let application: any;
  let plainPassword: string | null = null;
  let userIdToLink = '';

  if (existingPayment && existingPayment.status === 'COMPLETED' && existingPayment.application.status !== 'PENDING_PAYMENT') {
    console.log(`Payment ${razorpay_payment_id} already processed. Returning existing application: ${existingPayment.applicationId}`);
    return NextResponse.json({
      success: true,
      applicationId: existingPayment.applicationId,
      message: 'Payment already verified.',
    });
  }

  if (existingPayment) {
    // Complete the existing draft application and payment
    application = await prisma.application.update({
      where: { id: existingPayment.applicationId },
      data: {
        status: 'PENDING',
        fullName: applicationData.fullName,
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
        adminNotes: applicationData.adminNotes,
      },
      include: { user: true },
    });

    await prisma.payment.update({
      where: { id: existingPayment.id },
      data: {
        status: 'COMPLETED',
        providerPaymentId: razorpay_payment_id,
        providerOrderId: razorpay_order_id,
      },
    });

    userIdToLink = application.userId;
    plainPassword = application.user?.plainPassword || null;
  } else {
    // Get or create user record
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
      plainPassword = user.plainPassword;
    } else {
      const guestUser = await getOrCreateGuestUser({
        email: applicationData.email,
        fullName: applicationData.fullName,
        phone: applicationData.phone,
        country: applicationData.country,
      });
      userIdToLink = guestUser.userId;
      plainPassword = guestUser.generatedPassword || null;
    }

    // Create application
    application = await prisma.application.create({
      data: {
        userId: userIdToLink,
        productType: applicationData.productType,
        validity: applicationData.validity,
        status: 'PENDING',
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
        payment: {
          create: {
            provider: 'RAZORPAY',
            amount: applicationData.finalAmount,
            currency: applicationData.currency,
            status: 'COMPLETED',
            providerPaymentId: razorpay_payment_id,
            providerOrderId: razorpay_order_id,
          },
        },
      },
    });
  }

  // Reset multipleIdpStatus to "NONE" if role is USER so they must request permission for the next one
  const userObj = await prisma.user.findUnique({ where: { id: userIdToLink } });
  if (userObj && userObj.role === "USER") {
    await prisma.user.update({
      where: { id: userIdToLink },
      data: { multipleIdpStatus: "NONE" },
    });
  }

  const payment = await prisma.payment.findUnique({
    where: { applicationId: application.id },
  });

  if (applicationData.couponCode && payment) {
    await prisma.coupon.update({
      where: { code: applicationData.couponCode },
      data: { usedCount: { increment: 1 } },
    });

    try {
      const { processReferralCommission } = await import("@/lib/referrals");
      await processReferralCommission(applicationData.couponCode, payment.id, applicationData.finalAmount);
    } catch (refErr) {
      console.error("Referral processing failed:", refErr);
    }
  }

  // Send confirmation email
  try {
    await sendEmail(
      applicationData.email,
      `Your IDP Application #${application.id.slice(-8).toUpperCase()} — Payment Confirmed ✅`,
      applicationConfirmationEmail({ ...applicationData, id: application.id, password: plainPassword })
    );
  } catch (err) {
    console.error('Email send failed:', err);
  }

  // Send admin notification
  try {
    await sendAdminNewApplicationNotificationEmail(
      { ...applicationData, id: application.id },
      'RAZORPAY'
    );
  } catch (err) {
    console.error('Admin email send failed:', err);
  }

  return NextResponse.json({ applicationId: application.id, success: true });
}
