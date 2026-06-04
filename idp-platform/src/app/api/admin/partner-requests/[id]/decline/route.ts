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

    // Update PartnerRequest status to REJECTED
    await prisma.partnerRequest.update({
      where: { id },
      data: { status: "REJECTED" },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Failed to decline partner request:", error);
    return NextResponse.json(
      { error: error.message || "Failed to decline partner request" },
      { status: 500 }
    );
  }
}
