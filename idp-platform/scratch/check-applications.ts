import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const email = "harvin8811@gmail.com";
  console.log(`Searching for applications with email: ${email}`);
  
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      applications: {
        include: {
          payment: true,
          shipment: true,
        },
        orderBy: {
          createdAt: 'asc',
        },
      },
    },
  });

  if (!user) {
    console.log("No user found with that email!");
    return;
  }

  console.log("User details:", {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    multipleIdpStatus: user.multipleIdpStatus,
  });

  console.log(`\nFound ${user.applications.length} applications:`);
  for (const app of user.applications) {
    console.log("-----------------------------------------");
    console.log(`Application ID: ${app.id}`);
    console.log(`IDP Number: ${app.idpNumber}`);
    console.log(`Status: ${app.status}`);
    console.log(`Product Type: ${app.productType}`);
    console.log(`Destination Country: ${app.destinationCountry}`);
    console.log(`Country (Nationality): ${app.country}`);
    console.log(`Validity: ${app.validity} year(s)`);
    console.log(`Amount: ${app.finalAmount} ${app.currency}`);
    console.log(`Created At: ${app.createdAt.toISOString()}`);
    console.log(`Updated At: ${app.updatedAt.toISOString()}`);
    console.log(`Payment:`, app.payment ? {
      id: app.payment.id,
      provider: app.payment.provider,
      status: app.payment.status,
      amount: app.payment.amount,
      providerPaymentId: app.payment.providerPaymentId,
      providerOrderId: app.payment.providerOrderId,
      createdAt: app.payment.createdAt.toISOString(),
    } : "None");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
