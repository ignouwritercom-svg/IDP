import { NextRequest, NextResponse } from "next/server";
import { checkRoleApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendReuploadRequestEmail } from "@/lib/ses";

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
    const { passport, license, profile, notes } = await req.json();

    if (!passport && !license && !profile) {
      return NextResponse.json(
        { error: "At least one document must be selected for re-upload" },
        { status: 400 }
      );
    }

    const application = await prisma.application.findUnique({
      where: { id },
    });

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    // Determine which fields to nullify in database
    const dataToUpdate: any = {
      status: "PENDING", // set back to PENDING so they can upload again
    };

    const requestedDocs: string[] = [];

    if (passport) {
      dataToUpdate.passportUrl = null;
      requestedDocs.push("Passport Photo");
    }
    if (license) {
      dataToUpdate.licenseUrl = null;
      requestedDocs.push("Driving License Photo");
    }
    if (profile) {
      dataToUpdate.profilePhotoUrl = null;
      requestedDocs.push("Profile Photo");
    }

    // Append to adminNotes if provided
    if (notes) {
      const existingNotes = application.adminNotes ? `${application.adminNotes}\n` : "";
      dataToUpdate.adminNotes = `${existingNotes}[Re-upload Request]: ${notes}`;
    }

    const updated = await prisma.application.update({
      where: { id },
      data: dataToUpdate,
    });

    // Send the email with details on what is wrong
    await sendReuploadRequestEmail(updated, requestedDocs, notes || undefined);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Re-upload request flow failed:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process re-upload request" },
      { status: 500 }
    );
  }
}
