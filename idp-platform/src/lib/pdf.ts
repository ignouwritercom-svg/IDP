import { PDFDocument, rgb, StandardFonts, PageSizes } from 'pdf-lib';
import { format } from 'date-fns';

const NAVY = rgb(0 / 255, 26 / 255, 102 / 255);
const BLUE = rgb(0 / 255, 51 / 255, 204 / 255);
const GOLD = rgb(255 / 255, 215 / 255, 0 / 255);
const WHITE = rgb(1, 1, 1);
const DARK = rgb(10 / 255, 22 / 255, 40 / 255);
const GRAY = rgb(100 / 255, 116 / 255, 139 / 255);

type ApplicationData = {
  id: string;
  idpNumber?: string | null;
  fullName: string;
  email: string;
  phone: string;
  dob?: Date | null;
  country: string;
  address?: string | null;
  destinationCountry?: string | null;
  licenseNumber?: string | null;
  licenseIssueDate?: Date | null;
  licenseExpiryDate?: Date | null;
  productType: string;
  validity: number;
  profilePhotoUrl?: string | null;
  createdAt: Date;
};

function calcExpiryDate(issue: Date, validityYears: number): Date {
  const d = new Date(issue);
  d.setFullYear(d.getFullYear() + validityYears);
  return d;
}

async function embedImageSafe(
  doc: PDFDocument,
  dataUrl: string
): Promise<import('pdf-lib').PDFImage | null> {
  try {
    const base64Data = dataUrl.split(',')[1];
    const bytes = Buffer.from(base64Data, 'base64');
    if (dataUrl.includes('image/png')) {
      return await doc.embedPng(bytes);
    }
    return await doc.embedJpg(bytes);
  } catch {
    return null;
  }
}

// ─── IDP BOOKLET (A5) ───────────────────────────────────────────────────────
export async function generateIDPBooklet(
  application: ApplicationData,
  qrDataUrl: string,
  profileDataUrl?: string
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const boldFont = await doc.embedFont(StandardFonts.HelveticaBold);
  const regularFont = await doc.embedFont(StandardFonts.Helvetica);

  const A5 = { width: 419, height: 595 };

  // ── Page 1: Cover ──────────────────────────────────────────────────────────
  const cover = doc.addPage([A5.width, A5.height]);
  const { width, height } = cover.getSize();

  // Navy background
  cover.drawRectangle({ x: 0, y: 0, width, height, color: NAVY });

  // Top gold line
  cover.drawRectangle({ x: 0, y: height - 6, width, height: 6, color: GOLD });

  // Title
  cover.drawText('INTERNATIONAL DRIVING PERMIT', {
    x: 20,
    y: height - 60,
    size: 14,
    font: boldFont,
    color: WHITE,
    maxWidth: width - 40,
  });

  cover.drawText('Driving International Association', {
    x: 20,
    y: height - 82,
    size: 10,
    font: regularFont,
    color: GOLD,
  });

  // Divider (solid light color)
  cover.drawRectangle({ x: 20, y: height - 92, width: width - 40, height: 1, color: rgb(0.8, 0.8, 0.8) });

  // Profile photo circle (simulated with square)
  let photoY = height - 260;
  if (profileDataUrl) {
    const img = await embedImageSafe(doc, profileDataUrl);
    if (img) {
      const size = 100;
      const xPos = (width - size) / 2;
      cover.drawImage(img, { x: xPos, y: photoY, width: size, height: size });
    }
  } else {
    // Placeholder circle
    cover.drawCircle({ x: width / 2, y: photoY + 50, size: 52, color: rgb(0.2, 0.3, 0.6) });
    cover.drawText('PHOTO', { x: width / 2 - 18, y: photoY + 45, size: 10, font: boldFont, color: WHITE });
  }

  // Name
  cover.drawText(application.fullName.toUpperCase(), {
    x: 20,
    y: height - 295,
    size: 16,
    font: boldFont,
    color: WHITE,
    maxWidth: width - 40,
  });

  // IDP Number
  const idpNum = application.idpNumber || 'PENDING';
  cover.drawText(`IDP No: ${idpNum}`, {
    x: 20,
    y: height - 318,
    size: 11,
    font: boldFont,
    color: GOLD,
  });

  // Validity
  const issueDate = application.createdAt;
  const expiryDate = calcExpiryDate(issueDate, application.validity);
  cover.drawText(
    `Valid: ${format(issueDate, 'dd MMM yyyy')} — ${format(expiryDate, 'dd MMM yyyy')}`,
    { x: 20, y: height - 338, size: 9, font: regularFont, color: rgb(0.9, 0.9, 0.9) }
  );

  // Multilingual brief note
  const notes = [
    { lang: 'EN', text: 'Valid only with original driving license.' },
    { lang: 'AR', text: 'صالحة مع رخصة القيادة الأصلية فقط.' },
    { lang: 'FR', text: 'Valable uniquement avec le permis original.' },
    { lang: 'ES', text: 'Válido solo con licencia original.' },
    { lang: 'DE', text: 'Gültig nur mit originalem Führerschein.' },
  ];
  let noteY = height - 380;
  notes.forEach((n) => {
    cover.drawText(`[${n.lang}] ${n.text}`, {
      x: 20,
      y: noteY,
      size: 7,
      font: regularFont,
      color: rgb(0.7, 0.7, 0.7),
      maxWidth: width - 40,
    });
    noteY -= 16;
  });

  // QR Code bottom right
  const qrImg = await embedImageSafe(doc, qrDataUrl);
  if (qrImg) {
    cover.drawImage(qrImg, { x: width - 100, y: 30, width: 80, height: 80 });
    cover.drawText('Scan to verify', {
      x: width - 100,
      y: 22,
      size: 7,
      font: regularFont,
      color: rgb(0.6, 0.6, 0.6),
    });
  }

  // Bottom gold line
  cover.drawRectangle({ x: 0, y: 0, width, height: 6, color: GOLD });

  // ── Page 2: Personal Details ───────────────────────────────────────────────
  const detailsPage = doc.addPage([A5.width, A5.height]);

  detailsPage.drawRectangle({ x: 0, y: height - 60, width, height: 60, color: NAVY });
  detailsPage.drawText('PERMIT HOLDER DETAILS', {
    x: 20,
    y: height - 38,
    size: 13,
    font: boldFont,
    color: WHITE,
  });

  const rows = [
    ['Full Name', application.fullName],
    ['Date of Birth', application.dob ? format(application.dob, 'dd MMM yyyy') : 'N/A'],
    ['Nationality', application.country],
    ['Address', application.address || 'N/A'],
    ['License Number', application.licenseNumber || 'N/A'],
    ['License Issue Date', application.licenseIssueDate ? format(application.licenseIssueDate, 'dd MMM yyyy') : 'N/A'],
    ['License Expiry Date', application.licenseExpiryDate ? format(application.licenseExpiryDate, 'dd MMM yyyy') : 'N/A'],
    ['Destination', application.destinationCountry || 'Worldwide'],
    ['Validity Period', `${application.validity} Year${application.validity > 1 ? 's' : ''}`],
    ['Vehicle Categories', 'A, B, C, D, BE'],
  ];

  let rowY = height - 90;
  rows.forEach((row, i) => {
    const bg = i % 2 === 0 ? rgb(0.97, 0.98, 1) : WHITE;
    detailsPage.drawRectangle({ x: 20, y: rowY - 16, width: width - 40, height: 22, color: bg });
    detailsPage.drawText(row[0], { x: 28, y: rowY - 8, size: 9, font: boldFont, color: DARK });
    detailsPage.drawText(String(row[1]), {
      x: 200,
      y: rowY - 8,
      size: 9,
      font: regularFont,
      color: DARK,
      maxWidth: width - 220,
    });
    rowY -= 24;
  });

  // IDP Number box
  detailsPage.drawRectangle({
    x: 20, y: 50, width: width - 40, height: 40,
    color: NAVY,
  });
  detailsPage.drawText(`IDP Number: ${idpNum}`, {
    x: 28, y: 66, size: 11, font: boldFont, color: GOLD,
  });

  // ── Page 3: Disclaimer ─────────────────────────────────────────────────────
  const disclaimerPage = doc.addPage([A5.width, A5.height]);
  disclaimerPage.drawRectangle({ x: 0, y: height - 60, width, height: 60, color: BLUE });
  disclaimerPage.drawText('IMPORTANT NOTICE', {
    x: 20, y: height - 38, size: 13, font: boldFont, color: WHITE,
  });

  const disclaimers = [
    { lang: 'ENGLISH', text: 'This permit is valid only when accompanied by the original domestic driving license. It does not replace your national driving license.' },
    { lang: 'ARABIC (عربي)', text: 'هذه الوثيقة صالحة فقط عند تقديمها مع رخصة القيادة الأصلية. لا تحل محل رخصة القيادة الوطنية.' },
    { lang: 'FRANÇAIS', text: 'Ce permis n\'est valable qu\'accompagné du permis de conduire national original. Il ne remplace pas votre permis national.' },
    { lang: 'ESPAÑOL', text: 'Este permiso solo es válido acompañado de la licencia de conducir nacional original. No reemplaza su licencia nacional.' },
    { lang: 'DEUTSCH', text: 'Dieser Ausweis ist nur gültig, wenn er mit dem Original-Führerschein vorgelegt wird. Er ersetzt nicht Ihren nationalen Führerschein.' },
  ];

  let dY = height - 90;
  disclaimers.forEach((d) => {
    disclaimerPage.drawText(d.lang, { x: 20, y: dY, size: 9, font: boldFont, color: NAVY });
    dY -= 14;
    disclaimerPage.drawText(d.text, {
      x: 20, y: dY, size: 8, font: regularFont, color: DARK, maxWidth: width - 40,
      lineHeight: 13,
    });
    dY -= 48;
    disclaimerPage.drawRectangle({ x: 20, y: dY + 10, width: width - 40, height: 0.5, color: rgb(0.9, 0.9, 0.9) });
    dY -= 8;
  });

  return doc.save();
}

// ─── ID CARD (Credit Card Size) ──────────────────────────────────────────────
export async function generateIDCard(
  application: ApplicationData,
  qrDataUrl: string,
  profileDataUrl?: string
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const boldFont = await doc.embedFont(StandardFonts.HelveticaBold);
  const regularFont = await doc.embedFont(StandardFonts.Helvetica);

  const CARD = { width: 242, height: 153 };
  const idpNum = application.idpNumber || 'PENDING';
  const issueDate = application.createdAt;
  const expiryDate = calcExpiryDate(issueDate, application.validity);

  // ── Front ──────────────────────────────────────────────────────────────────
  const front = doc.addPage([CARD.width, CARD.height]);
  front.drawRectangle({ x: 0, y: 0, width: CARD.width, height: CARD.height, color: NAVY });
  front.drawRectangle({ x: 0, y: CARD.height - 4, width: CARD.width, height: 4, color: GOLD });

  front.drawText('DRIVING INTERNATIONAL ASSOCIATION', {
    x: 8, y: CARD.height - 16, size: 5.5, font: boldFont, color: rgb(0.8, 0.8, 0.8),
  });
  front.drawText('INTERNATIONAL DRIVING PERMIT', {
    x: 8, y: CARD.height - 27, size: 8, font: boldFont, color: GOLD,
  });

  // Profile photo
  if (profileDataUrl) {
    const img = await embedImageSafe(doc, profileDataUrl);
    if (img) {
      front.drawImage(img, { x: 8, y: 30, width: 50, height: 60 });
    }
  } else {
    front.drawRectangle({ x: 8, y: 30, width: 50, height: 60, color: BLUE });
    front.drawText('PHOTO', { x: 16, y: 56, size: 7, font: boldFont, color: WHITE });
  }

  // Name and info
  front.drawText(application.fullName.toUpperCase(), {
    x: 68, y: CARD.height - 50, size: 8, font: boldFont, color: WHITE, maxWidth: CARD.width - 80,
  });
  front.drawText(`IDP No: ${idpNum}`, { x: 68, y: CARD.height - 63, size: 7, font: boldFont, color: GOLD });
  front.drawText(`Valid Until: ${format(expiryDate, 'dd/MM/yyyy')}`, {
    x: 68, y: CARD.height - 74, size: 6.5, font: regularFont, color: rgb(0.9, 0.9, 0.9),
  });
  front.drawText(application.country, {
    x: 68, y: CARD.height - 85, size: 6.5, font: regularFont, color: rgb(0.8, 0.8, 0.8),
  });

  // QR bottom right
  const qrImg = await embedImageSafe(doc, qrDataUrl);
  if (qrImg) {
    front.drawImage(qrImg, { x: CARD.width - 50, y: 8, width: 42, height: 42 });
  }
  front.drawRectangle({ x: 0, y: 0, width: CARD.width, height: 4, color: GOLD });

  // ── Back ───────────────────────────────────────────────────────────────────
  const back = doc.addPage([CARD.width, CARD.height]);
  back.drawRectangle({ x: 0, y: 0, width: CARD.width, height: CARD.height, color: WHITE });
  back.drawRectangle({ x: 0, y: CARD.height - 4, width: CARD.width, height: 4, color: NAVY });

  // Barcode-style lines (decorative)
  const barW = 1.2;
  const gaps = [0, 2, 4.5, 6, 8.5, 10, 13, 14.5, 17, 18.5, 21, 23, 26];
  gaps.forEach((g, i) => {
    const h = i % 3 === 0 ? 35 : 28;
    back.drawRectangle({ x: 20 + g * 3, y: CARD.height - 50, width: barW, height: h, color: DARK });
  });
  back.drawText(idpNum, { x: 20, y: CARD.height - 58, size: 6, font: regularFont, color: DARK });

  back.drawText('drivinginternationalassociation.com', {
    x: 20, y: CARD.height - 80, size: 7, font: boldFont, color: NAVY,
  });
  back.drawText('info@drivinginternationalassociation.com', {
    x: 20, y: CARD.height - 92, size: 6.5, font: regularFont, color: GRAY,
  });

  back.drawText(
    'Valid only when accompanied by original national driving license. Not valid in Japan, China, or South Korea.',
    { x: 8, y: 30, size: 5.5, font: regularFont, color: GRAY, maxWidth: CARD.width - 16, lineHeight: 9 }
  );

  back.drawRectangle({ x: 0, y: 0, width: CARD.width, height: 4, color: GOLD });

  return doc.save();
}
