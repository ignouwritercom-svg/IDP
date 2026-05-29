import { NextRequest, NextResponse } from "next/server";
import { checkRoleApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const isAdmin = await checkRoleApi("ADMIN");
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { role } = await req.json();
    if (!["USER", "ADMIN", "PARTNER"].includes(role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: { role },
    });

    // If role is set to PARTNER, create Partner record if not existing
    if (role === "PARTNER") {
      const existingPartner = await prisma.partner.findUnique({
        where: { userId: id },
      });

      if (!existingPartner) {
        const baseCode = `REF-${(updatedUser.name || updatedUser.email.split("@")[0])
          .replace(/[^a-zA-Z0-9]/g, "")
          .toUpperCase()
          .slice(0, 8)}`;
        let referralCode = baseCode;
        let count = 1;

        while (await prisma.partner.findUnique({ where: { referralCode } })) {
          referralCode = `${baseCode}-${count}`;
          count++;
        }

        const newPartner = await prisma.partner.create({
          data: {
            userId: id,
            referralCode,
            commissionRate: 10.0, // Default 10% commission rate
            isActive: true,
          },
        });

        // Automatically create matching 10% customer discount Coupon linked to this partner
        await prisma.coupon.create({
          data: {
            code: referralCode.toUpperCase().replace(/\s+/g, ""),
            discountType: "PERCENT",
            discountValue: 10.0, // 10% off for customers using a partner code
            commissionRate: 10.0,
            partnerId: newPartner.id,
            isActive: true,
          },
        });
      } else {
        await prisma.partner.update({
          where: { userId: id },
          data: { isActive: true },
        });
      }
    } else {
      // If downgraded from PARTNER, set Partner status to inactive
      const existingPartner = await prisma.partner.findUnique({
        where: { userId: id },
      });
      if (existingPartner) {
        await prisma.partner.update({
          where: { userId: id },
          data: { isActive: false },
        });
      }
    }

    // Update role in Clerk publicMetadata as well
    try {
      const { clerkClient } = await import("@clerk/nextjs/server");
      const client = await clerkClient();
      await client.users.updateUser(updatedUser.clerkId, {
        publicMetadata: { role: role.toLowerCase() },
      });
    } catch (clerkErr) {
      console.warn("Clerk user role metadata update skipped/failed:", clerkErr);
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Failed to change user role:", error);
    return NextResponse.json({ error: error.message || "Failed to update role" }, { status: 500 });
  }
}
