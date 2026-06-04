import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    let user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      // Create user if not exists yet
      user = await prisma.user.create({
        data: {
          clerkId: userId,
          email: "", // Will be updated during application submission or sync
          role: "USER",
        },
      });
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        multipleIdpStatus: "REQUESTED",
      },
    });

    return NextResponse.json({ success: true, status: updatedUser.multipleIdpStatus });
  } catch (error: any) {
    console.error("Failed to request permission:", error);
    return NextResponse.json(
      { error: error.message || "Failed to submit request" },
      { status: 500 }
    );
  }
}
