import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function run() {
  try {
    const apps = await prisma.application.findMany({
      where: {
        status: { in: ['APPROVED', 'COMPLETED'] }
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        country: true,
        countryOfResidence: true,
        pdfIdCardUrl: true,
        status: true,
      }
    });

    console.log(`Found ${apps.length} approved/completed applications:`);
    for (const app of apps) {
      const isDiff = app.countryOfResidence !== app.country;
      console.log(`- ID: ${app.id}, Name: ${app.fullName}, Email: ${app.email}, Status: ${app.status}`);
      console.log(`  License Country: ${app.country}, Residence: ${app.countryOfResidence} ${isDiff ? '<< AFFECTED >>' : ''}`);
    }
  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
}

run();
