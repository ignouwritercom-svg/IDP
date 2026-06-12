import { generateIDPCard, generateIDPBooklet } from '../src/lib/pdf';
import { generateQRCode } from '../src/lib/qr';
import fs from 'fs';

async function main() {
  const application = {
    id: 'test-app-id',
    idpNumber: 'IDP/26/DL/P1003',
    fullName: 'JOHN WATSON',
    address: '380 BIRCH BARK DR BRICK, NEW JERSEY(NJ), 08723',
    country: 'UNITED STATES',
    dob: new Date('1990-05-15'),
    gender: 'MALE',
    licenseNumber: 'A5491 02837 46519',
    profilePhotoUrl: '',
    issueDate: new Date(),
    expiryDate: new Date(new Date().getFullYear() + 3, new Date().getMonth(), new Date().getDate()),
    validity: 3,
    destinationCountry: 'UNITED KINGDOM',
    licenseClass: 'A, B, C, D, E',
  };

  console.log('Generating QR code...');
  process.env.NEXT_PUBLIC_APP_URL = 'https://example.com';
  const qrBytes = await generateQRCode(application.id);

  console.log('Generating IDP Card...');
  const cardBytes = await generateIDPCard(application, qrBytes, null);
  fs.writeFileSync('test-card.pdf', cardBytes);
  console.log('IDP Card written to test-card.pdf');

  console.log('Generating IDP Booklet...');
  const bookletBytes = await generateIDPBooklet(application, qrBytes, null);
  fs.writeFileSync('test-booklet.pdf', bookletBytes);
  console.log('IDP Booklet written to test-booklet.pdf');
}

main().catch(console.error);
