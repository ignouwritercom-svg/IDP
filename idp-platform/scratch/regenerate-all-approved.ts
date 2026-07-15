import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import { prisma } from '../src/lib/prisma';
import { generateQRCode } from '../src/lib/qr';
import { generateIDPBooklet, generateIDPCard } from '../src/lib/pdf';
import { uploadFile, deleteObject, getPresignedDownloadUrl } from '../src/lib/s3';
import { ApplicationForPDF } from '../src/types';

async function main() {
  // Find all APPROVED or COMPLETED applications
  const applications = await prisma.application.findMany({
    where: {
      status: { in: ['APPROVED', 'COMPLETED'] },
    },
  });

  console.log(`Starting PDF regeneration for ${applications.length} approved/completed applications...`);

  for (const app of applications) {
    try {
      console.log(`\n--------------------------------------------`);
      console.log(`Processing: ${app.fullName} (${app.id})`);
      console.log(`License Country: "${app.country}", Residence: "${app.countryOfResidence}", Birth: "${app.countryOfBirth}"`);

      // Generate QR Code
      const qrBytes = await generateQRCode(app.id);
      const qrCodeDataUrl = `data:image/png;base64,${qrBytes.toString('base64')}`;

      // Fetch profile photo from S3 if available
      let profilePhotoBytes: Buffer | null = null;
      if (app.profilePhotoUrl) {
        try {
          const photoDownloadUrl = await getPresignedDownloadUrl(app.profilePhotoUrl, 300);
          const res = await fetch(photoDownloadUrl);
          if (res.ok) {
            profilePhotoBytes = Buffer.from(await res.arrayBuffer());
            console.log(`Successfully fetched profile photo (${profilePhotoBytes.length} bytes)`);
          } else {
            console.warn(`Profile photo S3 fetch failed with status: ${res.status}`);
          }
        } catch (err) {
          console.error(`Failed to fetch profile photo for ${app.fullName}:`, err);
        }
      }

      // Build stable dates
      const issueDate = app.createdAt;
      const expiryDate = new Date(app.createdAt);
      expiryDate.setFullYear(issueDate.getFullYear() + app.validity);

      // Build appForPDF mapping with correct prioritizations
      const appForPDF: ApplicationForPDF = {
        id: app.id,
        idpNumber: app.idpNumber || 'IDP/TEMP',
        fullName: app.fullName,
        address: app.address || '',
        country: app.country,
        countryOfBirth: app.countryOfBirth || app.country,
        countryOfResidence: app.countryOfResidence || app.country,
        dob: app.dob || new Date(),
        gender: app.gender || 'MALE',
        licenseNumber: app.licenseNumber || '',
        licenseClass: app.licenseClass || 'B',
        parentName: app.parentName || '',
        profilePhotoUrl: app.profilePhotoUrl || '',
        issueDate,
        expiryDate,
        validity: app.validity,
        destinationCountry: app.destinationCountry || '',
      };

      console.log(`Generating booklet and ID card buffers...`);
      const bookletBuffer = await generateIDPBooklet(appForPDF, qrBytes, profilePhotoBytes);
      const idCardBuffer = await generateIDPCard(appForPDF, qrBytes, profilePhotoBytes);

      // Delete old S3 files if they exist
      if (app.pdfBookletUrl) {
        try {
          await deleteObject(app.pdfBookletUrl);
        } catch (err) {
          console.warn(`Failed to delete old booklet PDF (might not exist):`, err);
        }
      }
      if (app.pdfIdCardUrl) {
        try {
          await deleteObject(app.pdfIdCardUrl);
        } catch (err) {
          console.warn(`Failed to delete old ID card PDF (might not exist):`, err);
        }
      }

      // Define unique keys
      const timestamp = Date.now();
      const bookletKey = `idps/${app.id}/booklet_${timestamp}.pdf`;
      const idCardKey = `idps/${app.id}/idcard_${timestamp}.pdf`;

      console.log(`Uploading new files to S3...`);
      await uploadFile(bookletKey, Buffer.from(bookletBuffer), 'application/pdf');
      await uploadFile(idCardKey, Buffer.from(idCardBuffer), 'application/pdf');

      // Update database record
      await prisma.application.update({
        where: { id: app.id },
        data: {
          qrCode: qrCodeDataUrl,
          pdfBookletUrl: bookletKey,
          pdfIdCardUrl: idCardKey,
          pdfRegeneratedAt: new Date(),
        },
      });

      console.log(`SUCCESS: Regenerated PDFs for ${app.fullName}`);
    } catch (err) {
      console.error(`ERROR processing application ${app.id}:`, err);
    }
  }

  console.log('\n============================================');
  console.log('PDF Regeneration complete for all approved/completed applications.');
}

main().catch(console.error).finally(() => prisma.$disconnect());
