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
      const { generateIDPBooklet, generateIDPCard } = await import("@/lib/pdf");
      const { uploadFile, getPresignedDownloadUrl } = await import("@/lib/s3");
      const { sendApplicationApprovedEmail } = await import("@/lib/ses");
      const { generateIDPNumber } = await import("@/lib/utils");

      const idpNumber = application.idpNumber || generateIDPNumber();
      const qrBytes = await generateQRCode(application.id, req.nextUrl.origin);
      const qrCodeDataUrl = `data:image/png;base64,${qrBytes.toString('base64')}`;

      let profilePhotoBytes: Buffer | null = null;
      if (application.profilePhotoUrl) {
        try {
          const photoDownloadUrl = await getPresignedDownloadUrl(application.profilePhotoUrl, 300);
          const res = await fetch(photoDownloadUrl);
          if (res.ok) {
            profilePhotoBytes = Buffer.from(await res.arrayBuffer());
          }
        } catch (err) {
          console.error("Failed to fetch profile photo in approve fallback:", err);
        }
      }

      // Map application properties to ApplicationForPDF type using stable dates
      const issueDate = application.createdAt;
      const expiryDate = new Date(application.createdAt);
      expiryDate.setFullYear(issueDate.getFullYear() + application.validity);

      const appForPDF = {
        id: application.id,
        idpNumber,
        fullName: application.fullName,
        address: application.address || '',
        country: application.country,
        countryOfBirth: application.countryOfBirth || application.country,
        countryOfResidence: application.countryOfResidence || application.country,
        dob: application.dob || new Date(),
        gender: application.gender || 'MALE',
        licenseNumber: application.licenseNumber || '',
        licenseClass: application.licenseClass || 'B',
        parentName: application.parentName || '',
        profilePhotoUrl: application.profilePhotoUrl || '',
        issueDate,
        expiryDate,
        validity: application.validity,
        destinationCountry: application.destinationCountry || '',
      };

      const bookletBuffer = await generateIDPBooklet(
        appForPDF,
        qrBytes,
        profilePhotoBytes
      );
      const idCardBuffer = await generateIDPCard(
        appForPDF,
        qrBytes,
        profilePhotoBytes
      );

      // Delete old files from S3 if they exist to prevent clutter
      if (application.pdfBookletUrl) {
        try {
          const { deleteObject } = await import("@/lib/s3");
          await deleteObject(application.pdfBookletUrl);
        } catch (err) {
          console.error("Failed to delete old booklet PDF in fallback:", err);
        }
      }
      if (application.pdfIdCardUrl) {
        try {
          const { deleteObject } = await import("@/lib/s3");
          await deleteObject(application.pdfIdCardUrl);
        } catch (err) {
          console.error("Failed to delete old idcard PDF in fallback:", err);
        }
      }

      // Define unique S3 paths with a timestamp cache-buster
      const timestamp = Date.now();
      const bookletKey = `idps/${application.id}/booklet_${timestamp}.pdf`;
      const idCardKey = `idps/${application.id}/idcard_${timestamp}.pdf`;

      await uploadFile(bookletKey, Buffer.from(bookletBuffer), "application/pdf");
      await uploadFile(idCardKey, Buffer.from(idCardBuffer), "application/pdf");

      const updated = await prisma.application.update({
        where: { id: application.id },
        data: {
          idpNumber,
          qrCode: qrCodeDataUrl,
          pdfBookletUrl: bookletKey,
          pdfIdCardUrl: idCardKey,
          status: "APPROVED",
          pdfRegeneratedAt: new Date(),
        },
      });

      const bookletUrl = `${process.env.NEXT_PUBLIC_APP_URL}/booklet/${application.id}`;
      const idCardUrl = `${process.env.NEXT_PUBLIC_APP_URL}/card/${application.id}`;

      try {
        await sendApplicationApprovedEmail(
          updated,
          idCardUrl,
          bookletUrl
        );
      } catch (emailErr) {
        console.error("Failed to send approval email:", emailErr);
      }

      return NextResponse.json({ success: true, idpNumber });
    }

    const data = await response.json();
    return NextResponse.json({ success: true, idpNumber: data.idpNumber });
  } catch (error: any) {
    console.error("Approval flow failed:", error);
    return NextResponse.json({ error: error.message || "Approval failed" }, { status: 500 });
  }
}
