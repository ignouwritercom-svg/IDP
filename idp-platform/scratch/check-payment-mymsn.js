const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Searching for payment pay_TkCklxSYJ7Qa4l and email mymsn98@gmail.com ...');
  
  const payments = await prisma.payment.findMany({
    where: {
      OR: [
        { providerPaymentId: 'pay_TkCklxSYJ7Qa4l' },
        { providerPaymentId: { contains: 'TkCklxSYJ7Qa4l' } }
      ]
    },
    include: { application: true }
  });
  console.log('Payment matching:', JSON.stringify(payments, null, 2));

  const apps = await prisma.application.findMany({
    where: {
      OR: [
        { email: { contains: 'mymsn98', mode: 'insensitive' } },
        { phone: { contains: '4384567844' } }
      ]
    },
    include: { payment: true }
  });
  console.log('Matching applications:', JSON.stringify(apps, null, 2));

  const users = await prisma.user.findMany({
    where: {
      OR: [
        { email: { contains: 'mymsn98', mode: 'insensitive' } },
        { phone: { contains: '4384567844' } }
      ]
    }
  });
  console.log('Matching users:', JSON.stringify(users, null, 2));

  const recentApps = await prisma.application.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5,
    select: {
      id: true,
      fullName: true,
      email: true,
      createdAt: true,
      finalAmount: true,
      status: true
    }
  });
  console.log('Recent 5 apps in DB:', JSON.stringify(recentApps, null, 2));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
