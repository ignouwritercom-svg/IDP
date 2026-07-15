import { generateIDPCard, generateIDPBooklet } from '../src/lib/pdf';
import { generateQRCode } from '../src/lib/qr';
import fs from 'fs';

async function main() {
  const application = {
    id: 'test-diff-id',
    idpNumber: 'IDP/26/DL/P9999',
    fullName: 'TEST USER',
    address: '123 RESIDENCE ST, NEW YORK, NY, 10001, UNITED STATES',
    country: 'CHINA', // Nationality / License Country
    dob: new Date('1990-01-01'),
    gender: 'MALE',
    licenseNumber: 'A12345678',
    profilePhotoUrl: '',
    issueDate: new Date(),
    expiryDate: new Date(new Date().getFullYear() + 3, new Date().getMonth(), new Date().getDate()),
    validity: 3,
    destinationCountry: 'UNITED KINGDOM',
    licenseClass: 'B',
    countryOfBirth: 'CANADA',
    countryOfResidence: 'UNITED STATES',
    parentName: 'TEST PARENT',
  };

  console.log('Generating QR code...');
  process.env.NEXT_PUBLIC_APP_URL = 'https://example.com';
  const qrBytes = await generateQRCode(application.id);

  console.log('Generating IDP Card...');
  const cardBytes = await generateIDPCard(application, qrBytes, null);
  fs.writeFileSync('test-diff-card.pdf', cardBytes);

  console.log('Generating IDP Booklet...');
  const bookletBytes = await generateIDPBooklet(application, qrBytes, null);
  fs.writeFileSync('test-diff-booklet.pdf', bookletBytes);
  console.log('Done generating test PDFs.');
}

main().catch(console.error);
