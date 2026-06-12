import { prisma } from '../src/lib/prisma';

async function main() {
  const application = await prisma.application.findFirst({
    where: {
      fullName: {
        contains: 'Ayan Mehdi',
        mode: 'insensitive',
      },
    },
  });

  if (!application) {
    console.log('Application not found');
    return;
  }

  console.log('Application ID:', application.id);
  console.log('Full Name:', application.fullName);
  console.log('Product Type:', application.productType);
  console.log('Address:', application.address);
  console.log('Admin Notes:', application.adminNotes);
}

main().catch(console.error);
