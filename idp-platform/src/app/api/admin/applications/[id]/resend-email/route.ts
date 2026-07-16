import { NextRequest, NextResponse } from "next/server";
import { checkRoleApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  sendEmail,
  applicationConfirmationEmail,
  applicationApprovedEmail,
  applicationRejectedEmail,
  shippingDispatchedEmail,
} from "@/lib/ses";
import { getPresignedDownloadUrl } from "@/lib/s3";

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
    const { emailType } = await req.json();
    if (!emailType) {
      return NextResponse.json({ error: "Email type is required" }, { status: 400 });
    }

    const application = await prisma.application.findUnique({
      where: { id },
      include: { shipment: true },
    });

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    let subject = "";
    let htmlContent = "";

    switch (emailType) {
      case "confirmation":
        subject = "Your IDP Application Confirmed!";
        htmlContent = applicationConfirmationEmail(application);
        break;
      case "approved":
        if (application.status !== "APPROVED" && application.status !== "COMPLETED") {
          return NextResponse.json({ error: "Application is not in approved state" }, { status: 400 });
        }
        subject = "Your IDP is Ready — Download Now 🎉";
        const bookletUrl = application.pdfBookletUrl ? `${process.env.NEXT_PUBLIC_APP_URL}/booklet/${application.id}` : "";
        const idCardUrl = application.pdfIdCardUrl ? `${process.env.NEXT_PUBLIC_APP_URL}/card/${application.id}` : "";
        htmlContent = applicationApprovedEmail(
          { ...application, idpNumber: application.idpNumber || "PENDING" },
          bookletUrl,
          idCardUrl
        );
        break;
      case "rejected":
        subject = "Update regarding your IDP Application";
        htmlContent = applicationRejectedEmail(application);
        break;
      case "shipping":
        if (!application.shipment) {
          return NextResponse.json({ error: "No shipment details found" }, { status: 400 });
        }
        subject = "Your IDP Kit is on the Way! 📦";
        htmlContent = shippingDispatchedEmail(application, application.shipment);
        break;
      default:
        return NextResponse.json({ error: "Invalid email type" }, { status: 400 });
    }

    await sendEmail(application.email, subject, htmlContent);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Resending email failed:", error);
    return NextResponse.json({ error: error.message || "Resend failed" }, { status: 500 });
  }
}
