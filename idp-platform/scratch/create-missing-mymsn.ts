import fs from 'fs';
import path from 'path';

// Load .env
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8');
  content.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
      const idx = trimmed.indexOf('=');
      const key = trimmed.slice(0, idx).trim();
      let val = trimmed.slice(idx + 1).trim();
      if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
      if (val.startsWith("'") && val.endsWith("'")) val = val.slice(1, -1);
      process.env[key] = val;
    }
  });
}

import { prisma } from '../src/lib/prisma';
import { getOrCreateGuestUser } from '../src/lib/userCreation';
import { sendEmail, applicationConfirmationEmail, sendAdminNewApplicationNotificationEmail } from '../src/lib/ses';

async function main() {
  const email = 'mymsn98@gmail.com';
  const phone = '+14384567844';
  const fullName = 'Applicant (mymsn98)';
  const country = 'Canada';
  const paymentId = 'pay_TkCklxSYJ7Qa4l';

  console.log(`Creating user and application for ${email}...`);

  const guestUser = await getOrCreateGuestUser({
    email,
    fullName,
    phone,
    country,
  });

  console.log('Guest user result:', guestUser);

  const application = await prisma.application.create({
    data: {
      userId: guestUser.userId,
      productType: 'DIGITAL',
      validity: 1,
      status: 'PENDING',
      fullName: fullName,
      email: email,
      phone: phone,
      country: country,
      currency: 'USD',
      baseAmount: 31,
      finalAmount: 31,
      discountAmount: 0,
      adminNotes: `Recovered Razorpay payment: ${paymentId}. Customer can upload license & photo in portal.`,
      payment: {
        create: {
          provider: 'RAZORPAY',
          amount: 31,
          currency: 'USD',
          status: 'COMPLETED',
          providerPaymentId: paymentId,
          providerOrderId: `rec_${paymentId}`,
        },
      },
    },
    include: {
      payment: true,
      user: true,
    },
  });

  console.log('Successfully created application:', application.id);

  // Send confirmation email
  try {
    await sendEmail(
      email,
      `Your IDP Application #${application.id.slice(-8).toUpperCase()} — Payment Confirmed ✅`,
      applicationConfirmationEmail({
        fullName,
        email,
        phone,
        country,
        productType: 'DIGITAL',
        validity: 1,
        finalAmount: 31,
        currency: 'USD',
        id: application.id,
        password: guestUser.generatedPassword || null,
      })
    );
    console.log('Confirmation email sent to user.');
  } catch (err) {
    console.error('Email send failed:', err);
  }

  // Send admin notification
  try {
    await sendAdminNewApplicationNotificationEmail(
      {
        fullName,
        email,
        phone,
        country,
        productType: 'DIGITAL',
        validity: 1,
        finalAmount: 31,
        currency: 'USD',
        id: application.id,
      },
      'RAZORPAY'
    );
    console.log('Admin notification sent.');
  } catch (err) {
    console.error('Admin email failed:', err);
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
