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

  const application = await prisma.application.findUnique({
    where: { id },
  });

  if (!application) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }

  // Generate the PDF by calling the internal endpoint or executing the same logic
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/pdf/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Pass the headers needed if auth is mocked or checked
      },
      body: JSON.stringify({ applicationId: id }),
    });

    // If the above requires user auth session headers, let's also support direct code execution as fallback
    if (!response.ok) {
      console.warn("Internal PDF generate call failed or was unauthorized. Running generator directly...");
      
      const { generateQRCode } = await import("@/lib/qr");
      const { generateIDPBooklet, generateIDCard } = await import("@/lib/pdf");
      const { uploadFile, getPresignedDownloadUrl } = await import("@/lib/s3");
      const { sendEmail, applicationApprovedEmail } = await import("@/lib/ses");
      const { nanoid } = await import("nanoid");
      const { format } = await import("date-fns");

      const idpNumber = `IDP-${format(new Date(), "yyyyMMdd")}-${nanoid(5).toUpperCase()}`;
      const qrDataUrl = await generateQRCode(application.id);

      const bookletBuffer = await generateIDPBooklet(
        { ...application, idpNumber },
        qrDataUrl
      );
      const idCardBuffer = await generateIDCard(
        { ...application, idpNumber },
        qrDataUrl
      );

      const bookletKey = `idps/${application.id}/booklet.pdf`;
      const idCardKey = `idps/${application.id}/idcard.pdf`;

      await uploadFile(bookletKey, Buffer.from(bookletBuffer), "application/pdf");
      await uploadFile(idCardKey, Buffer.from(idCardBuffer), "application/pdf");

      const updated = await prisma.application.update({
        where: { id: application.id },
        data: {
          idpNumber,
          qrCode: qrDataUrl,
          pdfBookletUrl: bookletKey,
          pdfIdCardUrl: idCardKey,
          status: "APPROVED",
        },
      });

      const bookletUrl = await getPresignedDownloadUrl(bookletKey);
      const idCardUrl = await getPresignedDownloadUrl(idCardKey);

      await sendEmail(
        application.email,
        "Your IDP is Ready — Download Now 🎉",
        applicationApprovedEmail(
          { ...updated, idpNumber: updated.idpNumber! },
          bookletUrl,
          idCardUrl
        )
      );

      return NextResponse.json({ success: true, idpNumber });
    }

    const data = await response.json();
    return NextResponse.json({ success: true, idpNumber: data.idpNumber });
  } catch (error: any) {
    console.error("Approval flow failed:", error);
    return NextResponse.json({ error: error.message || "Approval failed" }, { status: 500 });
  }
}
