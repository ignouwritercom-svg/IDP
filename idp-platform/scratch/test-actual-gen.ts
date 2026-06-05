import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import { prisma } from '../src/lib/prisma';
import { generateQRCode } from '../src/lib/qr';
import { generateIDPBooklet, generateIDPCard } from '../src/lib/pdf';
import { uploadFile, getPresignedDownloadUrl } from '../src/lib/s3';

async function main() {
  const appId = 'cmpzbzlsi0001u5wcznhzmr7v';
  console.log('Fetching application from DB...');
  const application = await prisma.application.findUnique({
    where: { id: appId },
  });

  if (!application) {
    console.error('Application not found');
    return;
  }

  console.log('Generating QR code...');
  const qrBytes = await generateQRCode(application.id);

  console.log('Fetching profile photo from S3...');
  let profilePhotoBytes: Buffer | null = null;
  if (application.profilePhotoUrl) {
    const photoDownloadUrl = await getPresignedDownloadUrl(application.profilePhotoUrl, 300);
    console.log('Presigned download URL:', photoDownloadUrl);
    const res = await fetch(photoDownloadUrl);
    console.log('Fetch response status:', res.status);
    if (res.ok) {
      profilePhotoBytes = Buffer.from(await res.arrayBuffer());
      console.log('Profile photo downloaded successfully, size:', profilePhotoBytes.length);
    } else {
      console.warn(`Profile photo S3 fetch failed with status: ${res.status}`);
    }
  }

  const issueDate = new Date();
  const expiryDate = new Date();
  expiryDate.setFullYear(issueDate.getFullYear() + application.validity);

  const appForPDF = {
    id: application.id,
    idpNumber: application.idpNumber || 'IDP/TEST',
    fullName: application.fullName,
    address: application.address || '',
    country: application.country,
    dob: application.dob || new Date(),
    gender: (application as any).gender || 'MALE',
    licenseNumber: application.licenseNumber || '',
    profilePhotoUrl: application.profilePhotoUrl || '',
    issueDate,
    expiryDate,
    validity: application.validity,
    destinationCountry: application.destinationCountry || '',
    licenseClass: application.licenseClass || 'B',
  };

  console.log('Generating Booklet PDF...');
  const bookletBuffer = await generateIDPBooklet(appForPDF, qrBytes, profilePhotoBytes);
  console.log('Booklet buffer length:', bookletBuffer.length);
  const fs = require('fs');
  fs.writeFileSync('test-booklet.pdf', bookletBuffer);
  console.log('Booklet written to test-booklet.pdf');

  console.log('Generating Card PDF...');
  const idCardBuffer = await generateIDPCard(appForPDF, qrBytes, profilePhotoBytes);
  console.log('Card buffer length:', idCardBuffer.length);
  fs.writeFileSync('test-card.pdf', idCardBuffer);
  console.log('Card written to test-card.pdf');
}

main().catch(console.error);
