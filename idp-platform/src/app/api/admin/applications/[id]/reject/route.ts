import { NextRequest, NextResponse } from "next/server";
import { checkRoleApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendEmail, applicationRejectedEmail } from "@/lib/ses";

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
    const { reason } = await req.json();
    if (!reason || typeof reason !== "string") {
      return NextResponse.json({ error: "Rejection reason is required" }, { status: 400 });
    }

    const application = await prisma.application.findUnique({
      where: { id },
    });

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    const updated = await prisma.application.update({
      where: { id },
      data: {
        status: "REJECTED",
        rejectionReason: reason,
      },
    });

    await sendEmail(
      application.email,
      "Update regarding your IDP Application",
      applicationRejectedEmail({
        ...updated,
        rejectionReason: reason,
      })
    );

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Rejection flow failed:", error);
    return NextResponse.json({ error: error.message || "Rejection failed" }, { status: 500 });
  }
}
