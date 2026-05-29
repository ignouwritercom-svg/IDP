import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const partners = await prisma.partner.findMany({
    include: {
      user: {
        select: {
          name: true,
          email: true
        }
      },
      coupons: true
    }
  });
  console.log("=== ALL PARTNERS IN DATABASE ===");
  console.log(JSON.stringify(partners, null, 2));

  const coupons = await prisma.coupon.findMany();
  console.log("\n=== ALL COUPONS IN DATABASE ===");
  console.log(JSON.stringify(coupons, null, 2));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
