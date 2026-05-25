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
    const { notes } = await req.json();
    
    await prisma.application.update({
      where: { id },
      data: {
        adminNotes: notes,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Failed to save admin notes:", error);
    return NextResponse.json({ error: error.message || "Failed to save notes" }, { status: 500 });
  }
}
