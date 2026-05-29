import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const partners = await prisma.partner.findMany({
    include: {
      coupons: true
    }
  });

  console.log(`Found ${partners.length} partners. Syncing to Coupon table...`);

  for (const partner of partners) {
    const existingCoupon = await prisma.coupon.findFirst({
      where: { partnerId: partner.id }
    });

    if (existingCoupon) {
      await prisma.coupon.update({
        where: { id: existingCoupon.id },
        data: {
          code: partner.referralCode.toUpperCase().replace(/\s+/g, ""),
          commissionRate: partner.commissionRate,
          isActive: partner.isActive
        }
      });
      console.log(`Updated coupon for Partner ${partner.referralCode}`);
    } else {
      await prisma.coupon.create({
        data: {
          code: partner.referralCode.toUpperCase().replace(/\s+/g, ""),
          discountType: "PERCENT",
          discountValue: 10, // Default 10% discount for referrals
          commissionRate: partner.commissionRate,
          partnerId: partner.id,
          isActive: partner.isActive
        }
      });
      console.log(`Created new 10% discount coupon for Partner ${partner.referralCode}`);
    }
  }

  console.log("Sync complete!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
