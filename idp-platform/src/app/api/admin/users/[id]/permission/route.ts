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
    const { status } = await req.json();
    if (!["NONE", "REQUESTED", "APPROVED", "REJECTED"].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        multipleIdpStatus: status,
      },
    });

    return NextResponse.json({ success: true, status: updatedUser.multipleIdpStatus });
  } catch (error: any) {
    console.error("Failed to update user permission status:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update permission status" },
      { status: 500 }
    );
  }
}
