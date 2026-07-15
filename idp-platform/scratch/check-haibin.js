const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  try {
    const app = await prisma.application.findUnique({
      where: { id: 'cmrmftjgs0002la04onvg1rdt' }
    });
    console.log(JSON.stringify(app, null, 2));
  } catch (err) {
    console.error(err);
  } finally {
    await prisma.$disconnect();
  }
}

run();
