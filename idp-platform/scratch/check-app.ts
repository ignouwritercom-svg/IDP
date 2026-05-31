import { prisma } from '../src/lib/prisma';

async function main() {
  const apps = await prisma.application.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5,
    include: { payment: true }
  });
  console.log(JSON.stringify(apps, null, 2));
}

main().catch(console.error);
