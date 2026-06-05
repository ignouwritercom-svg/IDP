const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  try {
    const apps = await prisma.application.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { payment: true },
    });
    console.log('--- Last 5 Applications ---');
    apps.forEach((app) => {
      console.log(`ID: ${app.id}`);
      console.log(`Name: ${app.fullName}`);
      console.log(`Email: ${app.email}`);
      console.log(`Status: ${app.status}`);
      console.log(`Final Amount: ${app.finalAmount} ${app.currency}`);
      console.log(`Payment:`, app.payment ? {
        id: app.payment.id,
        provider: app.payment.provider,
        amount: app.payment.amount,
        status: app.payment.status,
        providerPaymentId: app.payment.providerPaymentId,
        providerOrderId: app.payment.providerOrderId,
      } : 'None');
      console.log('---------------------------');
    });
  } catch (err) {
    console.error('Database query failed:', err);
  } finally {
    await prisma.$disconnect();
  }
}

run();
