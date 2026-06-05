import { NextRequest, NextResponse } from "next/server";
import { checkRoleApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendFormEditRequestEmail } from "@/lib/ses";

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

    if (!notes) {
      return NextResponse.json(
        { error: "Notes/instructions must be provided" },
        { status: 400 }
      );
    }

    const application = await prisma.application.findUnique({
      where: { id },
    });

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    // Determine which fields to update in database
    const dataToUpdate: any = {
      status: "PENDING", // set back to PENDING so they can edit it
    };

    // Append to adminNotes
    const existingNotes = application.adminNotes ? `${application.adminNotes}\n` : "";
    dataToUpdate.adminNotes = `${existingNotes}[Form Edit Request]: ${notes}`;

    const updated = await prisma.application.update({
      where: { id },
      data: dataToUpdate,
    });

    // Send the email with details on what is wrong
    await sendFormEditRequestEmail(updated, notes);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Form edit request flow failed:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process edit request" },
      { status: 500 }
    );
  }
}
