import { NextRequest, NextResponse } from "next/server";
import { checkRoleApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateRandomPassword } from "@/lib/userCreation";
import { sendPartnerWelcomeEmail } from "@/lib/ses";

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
    // Find the partner request
    const partnerRequest = await prisma.partnerRequest.findUnique({
      where: { id },
    });

    if (!partnerRequest) {
      return NextResponse.json({ error: "Partner request not found." }, { status: 404 });
    }

    if (partnerRequest.status !== "PENDING") {
      return NextResponse.json(
        { error: "This partner request is already processed." },
        { status: 400 }
      );
    }

    const { email, name, phone, address } = partnerRequest;
    const emailLower = email.toLowerCase().trim();

    // 1. Check if user already exists
    let user = await prisma.user.findUnique({
      where: { email: emailLower },
    });

    let generatedPassword = "";
    let clerkId = "";

    if (user) {
      // If user exists, we promote their role to PARTNER and check password
      clerkId = user.clerkId;
      generatedPassword = user.plainPassword || generateRandomPassword();

      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          role: "PARTNER",
          name: user.name || name,
          phone: user.phone || phone,
          plainPassword: generatedPassword,
        },
      });
    } else {
      // Create user
      generatedPassword = generateRandomPassword();

      const hasClerkKeys = !!process.env.CLERK_SECRET_KEY;

      if (hasClerkKeys) {
        try {
          const { clerkClient } = await import("@clerk/nextjs/server");
          const client = await clerkClient();
          const list = await client.users.getUserList({ emailAddress: [emailLower] });

          if (list.data && list.data.length > 0) {
            clerkId = list.data[0].id;
          } else {
            const nameParts = name.trim().split(/\s+/);
            const firstName = nameParts[0] || "Partner";
            const lastName = nameParts.slice(1).join(" ") || undefined;

            const newClerkUser = await client.users.createUser({
              emailAddress: [emailLower],
              password: generatedPassword,
              firstName,
              lastName,
              publicMetadata: { role: "partner" },
            });
            clerkId = newClerkUser.id;
          }
        } catch (clerkErr) {
          console.error("Clerk user creation error:", clerkErr);
          if (process.env.NODE_ENV === "development") {
            clerkId = "dev_mock_clerk_id_" + Math.random().toString(36).substr(2, 9);
          } else {
            clerkId = "clerk_id_" + Math.random().toString(36).substr(2, 9);
          }
        }
      } else {
        clerkId = "dev_mock_clerk_id_" + Math.random().toString(36).substr(2, 9);
      }

      user = await prisma.user.create({
        data: {
          clerkId,
          email: emailLower,
          name,
          phone,
          role: "PARTNER",
          plainPassword: generatedPassword,
        },
      });
    }

    // Update role in Clerk publicMetadata
    try {
      const hasClerkKeys = !!process.env.CLERK_SECRET_KEY;
      if (hasClerkKeys && !user.clerkId.startsWith("dev_mock_clerk_id_") && !user.clerkId.startsWith("clerk_id_")) {
        const { clerkClient } = await import("@clerk/nextjs/server");
        const client = await clerkClient();
        await client.users.updateUser(user.clerkId, {
          publicMetadata: { role: "partner" },
        });
      }
    } catch (clerkErr) {
      console.warn("Clerk role metadata update skipped/failed:", clerkErr);
    }

    // 2. Create Partner record if not existing
    let partner = await prisma.partner.findUnique({
      where: { userId: user.id },
    });

    if (!partner) {
      const baseCode = `REF-${(user.name || user.email.split("@")[0])
        .replace(/[^a-zA-Z0-9]/g, "")
        .toUpperCase()
        .slice(0, 8)}`;
      let referralCode = baseCode;
      let count = 1;

      while (await prisma.partner.findUnique({ where: { referralCode } })) {
        referralCode = `${baseCode}-${count}`;
        count++;
      }

      partner = await prisma.partner.create({
        data: {
          userId: user.id,
          referralCode,
          commissionRate: 10.0,
          isActive: true,
        },
      });

      // Create custom 10% coupon linked to this partner
      await prisma.coupon.create({
        data: {
          code: referralCode.toUpperCase().replace(/\s+/g, ""),
          discountType: "PERCENT",
          discountValue: 10.0,
          commissionRate: 10.0,
          partnerId: partner.id,
          isActive: true,
        },
      });
    } else {
      partner = await prisma.partner.update({
        where: { id: partner.id },
        data: { isActive: true },
      });
    }

    // 3. Update PartnerRequest status
    await prisma.partnerRequest.update({
      where: { id },
      data: { status: "APPROVED" },
    });

    // 4. Send Welcome Email
    try {
      await sendPartnerWelcomeEmail(partner, user, generatedPassword);
    } catch (emailErr) {
      console.error("Failed to send partner welcome email:", emailErr);
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Failed to approve partner request:", error);
    return NextResponse.json(
      { error: error.message || "Failed to approve partner request" },
      { status: 500 }
    );
  }
}
