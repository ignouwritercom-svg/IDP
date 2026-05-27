import { PDFDocument, rgb, StandardFonts, PDFPage, PDFFont } from 'pdf-lib';
import { format } from 'date-fns';
import fs from 'fs';
import path from 'path';
import { ApplicationForPDF } from '../types';

// Helper: format date
const formatDate = (date?: Date | null) =>
  date ? format(new Date(date), 'dd/MM/yyyy') : '';

// Helper: hex color parser
function hex(h: string): { r: number; g: number; b: number } {
  const cleaned = h.replace('#', '');
  const r = parseInt(cleaned.slice(0, 2), 16) / 255;
  const g = parseInt(cleaned.slice(2, 4), 16) / 255;
  const b = parseInt(cleaned.slice(4, 6), 16) / 255;
  return { r, g, b };
}

// Helper: load asset
async function loadAsset(filename: string): Promise<Buffer> {
  const filePath = path.join(process.cwd(), 'public', 'images', filename);
  return fs.readFileSync(filePath);
}

// Helper: wrap text
function wrapText(
  text: string,
  maxWidth: number,
  font: PDFFont,
  size: number
): string[] {
  const paragraphs = text.split(/\r?\n/);
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(' ');
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const testWidth = font.widthOfTextAtSize(testLine, size);
      if (testWidth > maxWidth) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) {
      lines.push(currentLine);
    }
  }
  return lines;
}

// Helper: draw dashed border
function drawDashedBorder(page: PDFPage, margin: number = 10) {
  const { width, height } = page.getSize();
  const c = hex('#001A66');
  const color = rgb(c.r, c.g, c.b);
  const thickness = 1.5;
  const dashArray = [5, 4];

  // Bottom line
  page.drawLine({
    start: { x: margin, y: margin },
    end: { x: width - margin, y: margin },
    thickness,
    color,
    dashArray,
  });
  // Right line
  page.drawLine({
    start: { x: width - margin, y: margin },
    end: { x: width - margin, y: height - margin },
    thickness,
    color,
    dashArray,
  });
  // Top line
  page.drawLine({
    start: { x: width - margin, y: height - margin },
    end: { x: margin, y: height - margin },
    thickness,
    color,
    dashArray,
  });
  // Left line
  page.drawLine({
    start: { x: margin, y: height - margin },
    end: { x: margin, y: margin },
    thickness,
    color,
    dashArray,
  });
}

// Helper: draw page number
function drawPageNumber(page: PDFPage, num: number, font: PDFFont, margin: number = 50) {
  const { width, height } = page.getSize();
  page.drawText(`Page No. ${num}`, {
    x: width - margin - 60,
    y: height - 35,
    size: 9,
    font,
    color: rgb(0.2, 0.2, 0.2),
  });
}

// Helper: draw bottom no.
function drawBottomNo(page: PDFPage, font: PDFFont, idpNumber: string = '') {
  const { width } = page.getSize();
  const text = `No. ${idpNumber || '.....................................................................'}`;
  const textWidth = font.widthOfTextAtSize(text, 9);
  page.drawText(text, {
    x: (width - textWidth) / 2,
    y: 35,
    size: 9,
    font,
    color: rgb(0.2, 0.2, 0.2),
  });
}

// Helper: draw paragraph
function drawParagraph(
  page: PDFPage,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  font: PDFFont,
  size: number,
  lineHeight: number
): number {
  const lines = wrapText(text, maxWidth, font, size);
  let currentY = y;
  for (const line of lines) {
    page.drawText(line, { x, y: currentY, size, font });
    currentY -= lineHeight;
  }
  return currentY;
}

// Helper: draw vector icons
function drawMotorcycleIcon(page: PDFPage, x: number, y: number) {
  // body
  page.drawRectangle({
    x: x + 5,
    y: y + 5,
    width: 14,
    height: 6,
    color: rgb(0.2, 0.2, 0.2),
  });
  // wheels
  page.drawCircle({ x: x + 4, y: y + 4, size: 2.5, color: rgb(0, 0, 0) });
  page.drawCircle({ x: x + 20, y: y + 4, size: 2.5, color: rgb(0, 0, 0) });
  // handlebar
  page.drawLine({
    start: { x: x + 16, y: y + 10 },
    end: { x: x + 18, y: y + 15 },
    thickness: 1.5,
    color: rgb(0.2, 0.2, 0.2),
  });
}

function drawCarIcon(page: PDFPage, x: number, y: number) {
  // body
  page.drawRectangle({
    x: x + 2,
    y: y + 4,
    width: 22,
    height: 6,
    color: rgb(0.2, 0.2, 0.2),
  });
  // cabin
  page.drawRectangle({
    x: x + 6,
    y: y + 10,
    width: 12,
    height: 6,
    color: rgb(0.2, 0.2, 0.2),
  });
  // wheels
  page.drawCircle({ x: x + 6, y: y + 3, size: 2.5, color: rgb(0, 0, 0) });
  page.drawCircle({ x: x + 18, y: y + 3, size: 2.5, color: rgb(0, 0, 0) });
}

function drawTruckIcon(page: PDFPage, x: number, y: number) {
  // cargo body
  page.drawRectangle({
    x: x + 8,
    y: y + 6,
    width: 18,
    height: 12,
    color: rgb(0.2, 0.2, 0.2),
  });
  // cabin
  page.drawRectangle({
    x: x + 2,
    y: y + 6,
    width: 6,
    height: 8,
    color: rgb(0.2, 0.2, 0.2),
  });
  // wheels
  page.drawCircle({ x: x + 5, y: y + 3, size: 2.5, color: rgb(0, 0, 0) });
  page.drawCircle({ x: x + 16, y: y + 3, size: 2.5, color: rgb(0, 0, 0) });
  page.drawCircle({ x: x + 21, y: y + 3, size: 2.5, color: rgb(0, 0, 0) });
}

function drawVanIcon(page: PDFPage, x: number, y: number) {
  // body
  page.drawRectangle({
    x: x + 2,
    y: y + 5,
    width: 22,
    height: 10,
    color: rgb(0.2, 0.2, 0.2),
  });
  // wheels
  page.drawCircle({ x: x + 6, y: y + 3, size: 2.5, color: rgb(0, 0, 0) });
  page.drawCircle({ x: x + 18, y: y + 3, size: 2.5, color: rgb(0, 0, 0) });
}

function drawBusIcon(page: PDFPage, x: number, y: number) {
  // body
  page.drawRectangle({
    x: x + 2,
    y: y + 5,
    width: 26,
    height: 10,
    color: rgb(0.2, 0.2, 0.2),
  });
  // wheels
  page.drawCircle({ x: x + 6, y: y + 3, size: 2.5, color: rgb(0, 0, 0) });
  page.drawCircle({ x: x + 22, y: y + 3, size: 2.5, color: rgb(0, 0, 0) });
}

function drawCarTrailerIcon(page: PDFPage, x: number, y: number) {
  // car
  page.drawRectangle({
    x: x + 2,
    y: y + 5,
    width: 14,
    height: 6,
    color: rgb(0.2, 0.2, 0.2),
  });
  // connector
  page.drawLine({
    start: { x: x + 16, y: y + 7 },
    end: { x: x + 20, y: y + 7 },
    thickness: 1,
    color: rgb(0.2, 0.2, 0.2),
  });
  // trailer
  page.drawRectangle({
    x: x + 20,
    y: y + 5,
    width: 10,
    height: 8,
    color: rgb(0.2, 0.2, 0.2),
  });
}

function drawTruckTrailerIcon(page: PDFPage, x: number, y: number) {
  // truck
  page.drawRectangle({
    x: x + 2,
    y: y + 5,
    width: 14,
    height: 8,
    color: rgb(0.2, 0.2, 0.2),
  });
  // connector
  page.drawLine({
    start: { x: x + 16, y: y + 7 },
    end: { x: x + 20, y: y + 7 },
    thickness: 1,
    color: rgb(0.2, 0.2, 0.2),
  });
  // trailer
  page.drawRectangle({
    x: x + 20,
    y: y + 5,
    width: 12,
    height: 8,
    color: rgb(0.2, 0.2, 0.2),
  });
}

// ─── IDP CARD (card.pdf) ───────────────────────────────────────────────────
export async function generateIDPCard(
  application: ApplicationForPDF,
  qrBytes: Buffer,
  profilePhotoBytes: Buffer | null
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();

  // Load assets
  const logoBuffer = await loadAsset('dia-logo.png').catch(() => null);
  const stampBuffer = await loadAsset('dia-stamp.png').catch(() => null);
  const sigBuffer = await loadAsset('signature.png').catch(() => null);

  const logoImg = logoBuffer ? await pdfDoc.embedPng(logoBuffer) : null;
  const stampImg = stampBuffer ? await pdfDoc.embedPng(stampBuffer) : null;
  const sigImg = sigBuffer ? await pdfDoc.embedPng(sigBuffer) : null;
  const qrImg = qrBytes ? await pdfDoc.embedPng(qrBytes) : null;

  let profileImg = null;
  if (profilePhotoBytes) {
    try {
      profileImg = await pdfDoc.embedJpg(profilePhotoBytes);
    } catch {
      try {
        profileImg = await pdfDoc.embedPng(profilePhotoBytes);
      } catch (e) {
        console.error('Failed to embed profile photo for card:', e);
      }
    }
  }

  // Embed fonts
  const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const obliqueFont = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

  // ----------------------------------------------------
  // PAGE 1: CARD FRONT
  // ----------------------------------------------------
  const front = pdfDoc.addPage([773, 438]);

  // Cream base background
  front.drawRectangle({
    x: 0,
    y: 0,
    width: 773,
    height: 438,
    color: rgb(0.99, 0.98, 0.96),
  });

  // Top Header Banner
  front.drawRectangle({
    x: 0,
    y: 330,
    width: 773,
    height: 108,
    color: rgb(0.02, 0.42, 0.78),
  });

  // Header texts
  front.drawText('INTERNATIONAL DRIVING PERMIT', {
    x: 20,
    y: 410,
    size: 14,
    font: boldFont,
    color: rgb(1, 1, 1),
  });
  front.drawText('PERMISO DE CONDUCIR INTERNACIONAL', {
    x: 20,
    y: 393,
    size: 11,
    font: regularFont,
    color: rgb(1, 1, 1),
  });
  front.drawText('PERMIS DE CONDUIRE INTERNATIONAL', {
    x: 20,
    y: 378,
    size: 11,
    font: regularFont,
    color: rgb(1, 1, 1),
  });
  // Translits
  front.drawText("Mezhdunarodnoe voditel'skoe udostoverenie", {
    x: 20,
    y: 363,
    size: 9,
    font: regularFont,
    color: rgb(1, 1, 1),
  });
  front.drawText(
    'Rukhsa Qiyada Dawliya  |  Kokusai Unten Menkyosho  |  Guoji Jiashi Xukezheng',
    {
      x: 20,
      y: 348,
      size: 8,
      font: regularFont,
      color: rgb(1, 1, 1),
    }
  );

  // Logo in header
  if (logoImg) {
    front.drawImage(logoImg, { x: 700, y: 358, width: 60, height: 60 });
  }

  // Black bar below header
  front.drawRectangle({
    x: 0,
    y: 318,
    width: 773,
    height: 12,
    color: rgb(0, 0, 0),
  });
  const barText = "TRANSLATION OF FOREIGN DRIVER'S LICENSE";
  const barTextWidth = boldFont.widthOfTextAtSize(barText, 8);
  front.drawText(barText, {
    x: (773 - barTextWidth) / 2,
    y: 321,
    size: 8,
    font: boldFont,
    color: rgb(1, 1, 1),
  });

  // Flag strip
  const flagColors = [
    rgb(0.7, 0.05, 0.05), // red
    rgb(0.02, 0.42, 0.78), // blue
    rgb(1, 1, 1), // white
    rgb(0.95, 0.8, 0.1), // yellow
    rgb(0.1, 0.6, 0.2), // green
  ];
  const rectWidth = 773 / 25;
  for (let i = 0; i < 25; i++) {
    front.drawRectangle({
      x: i * rectWidth,
      y: 310,
      width: rectWidth,
      height: 8,
      color: flagColors[i % flagColors.length],
    });
  }

  // Large background watermark stamp
  if (stampImg) {
    front.drawImage(stampImg, {
      x: 380,
      y: 100,
      width: 200,
      height: 200,
      opacity: 0.12,
    });
  }

  // LEFT SIDE - Photo Box
  front.drawRectangle({
    x: 15,
    y: 80,
    width: 190,
    height: 220,
    borderColor: rgb(0, 0, 0),
    borderWidth: 1,
    color: profileImg ? undefined : rgb(0.85, 0.85, 0.85),
  });
  if (profileImg) {
    front.drawImage(profileImg, { x: 15, y: 80, width: 190, height: 220 });
  }
  // Semi-transparent stamp watermark on photo
  if (stampImg) {
    front.drawImage(stampImg, {
      x: 70,
      y: 125,
      width: 80,
      height: 80,
      opacity: 0.4,
    });
  }

  // RIGHT SIDE - Data Fields
  const labelColor = rgb(0.3, 0.3, 0.3);
  const valColor = rgb(0, 0, 0);

  // FULL NAME
  front.drawText('FULL NAME', {
    x: 220,
    y: 290,
    size: 8,
    font: boldFont,
    color: labelColor,
  });
  front.drawText(application.fullName.toUpperCase(), {
    x: 220,
    y: 279,
    size: 9,
    font: boldFont,
    color: valColor,
  });

  // ADDRESS
  front.drawText('ADDRESS', {
    x: 220,
    y: 264,
    size: 8,
    font: boldFont,
    color: labelColor,
  });
  const addrLines = wrapText(application.address || '', 530, boldFont, 9);
  let addrY = 253;
  for (let i = 0; i < Math.min(addrLines.length, 2); i++) {
    front.drawText(addrLines[i], {
      x: 220,
      y: addrY,
      size: 9,
      font: boldFont,
      color: valColor,
    });
    addrY -= 11;
  }

  // COUNTRY OF BIRTH
  front.drawText('COUNTRY OF BIRTH :', {
    x: 220,
    y: 228,
    size: 8,
    font: boldFont,
    color: labelColor,
  });
  front.drawText(application.country.toUpperCase(), {
    x: 220,
    y: 217,
    size: 9,
    font: boldFont,
    color: valColor,
  });

  // DOB
  front.drawText('DOB', {
    x: 220,
    y: 202,
    size: 8,
    font: boldFont,
    color: labelColor,
  });
  front.drawText(formatDate(application.dob), {
    x: 220,
    y: 191,
    size: 9,
    font: boldFont,
    color: valColor,
  });

  // SEX
  front.drawText('SEX', {
    x: 220,
    y: 176,
    size: 8,
    font: boldFont,
    color: labelColor,
  });
  front.drawText(application.gender.toUpperCase(), {
    x: 220,
    y: 165,
    size: 9,
    font: boldFont,
    color: valColor,
  });

  // CATEGORY
  front.drawText('CATEGORY', {
    x: 220,
    y: 150,
    size: 8,
    font: boldFont,
    color: labelColor,
  });
  front.drawText('B', {
    x: 220,
    y: 139,
    size: 9,
    font: boldFont,
    color: valColor,
  });

  // Signature
  if (sigImg) {
    front.drawImage(sigImg, { x: 580, y: 90, width: 100, height: 40, opacity: 0.9 });
  }
  front.drawText('Signature', {
    x: 600,
    y: 82,
    size: 8,
    font: obliqueFont,
    color: labelColor,
  });

  // Red Issued/Expires Bar
  front.drawRectangle({
    x: 0,
    y: 50,
    width: 773,
    height: 28,
    color: rgb(0.7, 0.05, 0.05),
  });
  front.drawText(`ISSUED:  ${formatDate(application.issueDate)}`, {
    x: 30,
    y: 59,
    size: 11,
    font: boldFont,
    color: rgb(1, 1, 1),
  });
  front.drawText(`EXPIRES:  ${formatDate(application.expiryDate)}`, {
    x: 500,
    y: 59,
    size: 11,
    font: boldFont,
    color: rgb(1, 1, 1),
  });

  // ----------------------------------------------------
  // PAGE 2: CARD BACK
  // ----------------------------------------------------
  const back = pdfDoc.addPage([773, 438]);

  // Base background
  back.drawRectangle({
    x: 0,
    y: 0,
    width: 773,
    height: 438,
    color: rgb(1, 1, 1),
  });

  // Association Name
  const assocText = 'DRIVING INTERNATIONAL ASSOCIATION';
  const assocWidth = boldFont.widthOfTextAtSize(assocText, 22);
  back.drawText(assocText, {
    x: (773 - assocWidth) / 2,
    y: 400,
    size: 22,
    font: boldFont,
    color: rgb(0, 0, 0),
  });

  // Black bar below name
  back.drawRectangle({
    x: 0,
    y: 355,
    width: 773,
    height: 15,
    color: rgb(0, 0, 0),
  });

  // Middle section light blue-gray gradient background
  back.drawRectangle({
    x: 0,
    y: 130,
    width: 773,
    height: 225,
    color: rgb(0.88, 0.92, 0.96),
  });

  // Left Column queries
  back.drawText('In case of queries, please contact:', {
    x: 20,
    y: 330,
    size: 9,
    font: obliqueFont,
    color: rgb(0, 0, 0),
  });
  back.drawText('Email: info@drivinginternationalassociation.com', {
    x: 20,
    y: 313,
    size: 9,
    font: regularFont,
    color: rgb(0, 0, 0),
  });
  back.drawText('Website: www.drivinginternationalassociation.com', {
    x: 20,
    y: 296,
    size: 9,
    font: regularFont,
    color: rgb(0, 0, 0),
  });

  // Driving Categories
  back.drawText('*DRIVING CATEGORIES:', {
    x: 20,
    y: 265,
    size: 10,
    font: boldFont,
    color: rgb(0, 0, 0),
  });

  // Categories table
  const tableX = 20;
  const tableY = 245;
  const rowHeight = 20;
  const colWidths = [25, 275];
  const tableRows = [
    ['A', 'Motorcycle'],
    ['B', 'Passanger Car.'],
    ['C', 'Vehicle over 7700 lbs (3500 kg)'],
    ['D', 'Vehicle over 8 seats'],
    ['E', 'Vehicle of B, C or D with other than a light trailer'],
  ];

  for (let i = 0; i < tableRows.length; i++) {
    const y = tableY - (i + 1) * rowHeight;

    // Col 1 Box
    back.drawRectangle({
      x: tableX,
      y,
      width: colWidths[0],
      height: rowHeight,
      borderColor: rgb(0, 0, 0),
      borderWidth: 0.5,
    });
    // Col 2 Box
    back.drawRectangle({
      x: tableX + colWidths[0],
      y,
      width: colWidths[1],
      height: rowHeight,
      borderColor: rgb(0, 0, 0),
      borderWidth: 0.5,
    });

    // Col 1 Letter
    const letter = tableRows[i][0];
    const letterW = boldFont.widthOfTextAtSize(letter, 9);
    back.drawText(letter, {
      x: tableX + (colWidths[0] - letterW) / 2,
      y: y + 6,
      size: 9,
      font: boldFont,
      color: rgb(0, 0, 0),
    });

    // Col 2 Desc
    back.drawText(tableRows[i][1], {
      x: tableX + colWidths[0] + 5,
      y: y + 6,
      size: 8,
      font: regularFont,
      color: rgb(0, 0, 0),
    });
  }

  // Right Column - Permit Details
  back.drawText('INTERNATIONAL DRIVING PERMIT', {
    x: 380,
    y: 315,
    size: 9,
    font: boldFont,
    color: rgb(0, 0, 0),
  });
  back.drawText(`NO:  ${application.idpNumber}`, {
    x: 380,
    y: 298,
    size: 9,
    font: boldFont,
    color: rgb(0.7, 0.05, 0.05),
  });

  // QR Code
  if (qrImg) {
    back.drawImage(qrImg, { x: 390, y: 155, width: 100, height: 100 });
  }

  // NFC Circle and Phone Icon
  back.drawCircle({
    x: 565,
    y: 205,
    size: 45,
    borderColor: rgb(0, 0, 0),
    borderWidth: 1,
  });

  const nfcW = boldFont.widthOfTextAtSize('NFC', 10);
  back.drawText('NFC', {
    x: 565 - nfcW / 2,
    y: 200,
    size: 10,
    font: boldFont,
    color: rgb(0, 0, 0),
  });

  // Phone Icon (Vector)
  back.drawRectangle({
    x: 557,
    y: 165,
    width: 16,
    height: 28,
    borderColor: rgb(0, 0, 0),
    borderWidth: 1,
    color: rgb(1, 1, 1),
  });
  back.drawCircle({
    x: 565,
    y: 170,
    size: 1.5,
    color: rgb(0, 0, 0),
  });
  back.drawRectangle({
    x: 559,
    y: 174,
    width: 12,
    height: 16,
    borderColor: rgb(0, 0, 0),
    borderWidth: 0.5,
  });

  // Footer bar
  back.drawRectangle({
    x: 0,
    y: 0,
    width: 773,
    height: 35,
    color: rgb(0.7, 0.05, 0.05),
  });
  const footerText =
    'THIS IS A NON-GOVERNMENT IDENTIFICATION CARD– TRANSLATION BASED ON CURRENT FOREIGN DRIVING PERMIT';
  const footerW = boldFont.widthOfTextAtSize(footerText, 7);
  back.drawText(footerText, {
    x: (773 - footerW) / 2,
    y: 14,
    size: 7,
    font: boldFont,
    color: rgb(1, 1, 1),
  });

  return await pdfDoc.save();
}

// ─── IDP BOOKLET (A4, 11 Pages) ────────────────────────────────────────────
export async function generateIDPBooklet(
  application: ApplicationForPDF,
  qrBytes: Buffer,
  profilePhotoBytes: Buffer | null
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const W = 595.28; // A4 width
  const H = 841.89; // A4 height
  const MARGIN = 50;

  // Load assets
  const logoBuffer = await loadAsset('dia-logo.png').catch(() => null);
  const stampBuffer = await loadAsset('dia-stamp.png').catch(() => null);
  const sigBuffer = await loadAsset('signature.png').catch(() => null);

  const logoImg = logoBuffer ? await pdfDoc.embedPng(logoBuffer) : null;
  const stampImg = stampBuffer ? await pdfDoc.embedPng(stampBuffer) : null;
  const sigImg = sigBuffer ? await pdfDoc.embedPng(sigBuffer) : null;
  const qrImg = qrBytes ? await pdfDoc.embedPng(qrBytes) : null;

  let profileImg = null;
  if (profilePhotoBytes) {
    try {
      profileImg = await pdfDoc.embedJpg(profilePhotoBytes);
    } catch {
      try {
        profileImg = await pdfDoc.embedPng(profilePhotoBytes);
      } catch (e) {
        console.error('Failed to embed profile photo for booklet:', e);
      }
    }
  }

  // Embed fonts
  const reg = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const oblique = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);
  const boldOblique = await pdfDoc.embedFont(StandardFonts.HelveticaBoldOblique);

  const fonts = { reg, bold, oblique, boldOblique };

  const flagColors = [
    rgb(0.9, 0.1, 0.1), // Red
    rgb(1, 1, 1),       // White
    rgb(0.02, 0.42, 0.78), // Blue
    rgb(0.95, 0.8, 0),  // Yellow
    rgb(0, 0.5, 0.2),   // Green
    rgb(0, 0, 0),       // Black
  ];

  // Helper for dotted input lines
  const drawDottedInput = (
    page: PDFPage,
    label: string,
    val: string,
    y: number
  ) => {
    page.drawText(label, { x: MARGIN, y, size: 12, font: reg });
    const labelW = reg.widthOfTextAtSize(label, 12);
    page.drawText(val, { x: MARGIN + labelW + 5, y, size: 12, font: bold });
    const valW = bold.widthOfTextAtSize(val, 12);
    const startX = MARGIN + labelW + 5 + valW + 5;
    const endX = W - MARGIN;
    let dots = '';
    while (reg.widthOfTextAtSize(dots + '.', 12) < endX - startX) {
      dots += '.';
    }
    if (startX < endX) {
      page.drawText(dots, { x: startX, y, size: 12, font: reg });
    }
  };

  const drawDottedField = (
    page: PDFPage,
    y: number,
    label: string,
    value: string,
    num: string
  ) => {
    page.drawText(label, { x: MARGIN, y, size: 10, font: reg });
    const labelW = reg.widthOfTextAtSize(label, 10);
    page.drawText(value, { x: MARGIN + labelW + 5, y, size: 10, font: bold });
    const valueW = bold.widthOfTextAtSize(value, 10);
    const numX = W - MARGIN - 15;
    page.drawText(num, { x: W - MARGIN, y, size: 10, font: bold });

    const dotsStart = MARGIN + labelW + 5 + valueW + 5;
    const dotsEnd = numX - 5;
    let dots = '';
    while (reg.widthOfTextAtSize(dots + '.', 10) < dotsEnd - dotsStart) {
      dots += '.';
    }
    if (dotsStart < dotsEnd) {
      page.drawText(dots, { x: dotsStart, y, size: 10, font: reg });
    }
  };

  // ----------------------------------------------------
  // PAGE 1: COVER
  // ----------------------------------------------------
  const p1 = pdfDoc.addPage([W, H]);
  drawDashedBorder(p1);

  // Header Title
  const coverTitle1 = 'INTERNATIONAL MOTOR TRAFFIC';
  const c1W = reg.widthOfTextAtSize(coverTitle1, 13);
  p1.drawText(coverTitle1, { x: (W - c1W) / 2, y: 720, size: 13, font: reg });

  const coverTitle2 = 'INTERNATIONAL DRIVING PERMIT';
  const c2W = bold.widthOfTextAtSize(coverTitle2, 18);
  p1.drawText(coverTitle2, { x: (W - c2W) / 2, y: 688, size: 18, font: bold });

  // IDP Number
  const noLabel = 'NO. ';
  const idpVal = application.idpNumber;
  const noW = reg.widthOfTextAtSize(noLabel, 13);
  const valW = bold.widthOfTextAtSize(idpVal, 13);
  const startX = (W - (noW + valW)) / 2;
  p1.drawText(noLabel, { x: startX, y: 655, size: 13, font: reg });
  p1.drawText(idpVal, { x: startX + noW, y: 655, size: 13, font: bold });

  const dotsUnder =
    '......................................................................................................';
  const dotsW = reg.widthOfTextAtSize(dotsUnder, 13);
  p1.drawText(dotsUnder, { x: (W - dotsW) / 2, y: 642, size: 13, font: reg });

  // Sub texts
  const sub1 = 'Convention on International Road Traffic of 19 September, 1949';
  const s1W = reg.widthOfTextAtSize(sub1, 12);
  p1.drawText(sub1, { x: (W - s1W) / 2, y: 610, size: 12, font: reg });

  const sub2 = '(United Nation)';
  const s2W = reg.widthOfTextAtSize(sub2, 12);
  p1.drawText(sub2, { x: (W - s2W) / 2, y: 592, size: 12, font: reg });

  const imp1 = 'IMPORTANT- This permit is valid when shown with Domestic';
  const i1W = bold.widthOfTextAtSize(imp1, 12);
  p1.drawText(imp1, { x: (W - i1W) / 2, y: 560, size: 12, font: bold });

  const imp2 = "Driver's License";
  const i2W = bold.widthOfTextAtSize(imp2, 12);
  p1.drawText(imp2, { x: (W - i2W) / 2, y: 543, size: 12, font: bold });

  // Dotted inputs
  drawDottedInput(p1, 'Valid until ', formatDate(application.expiryDate), 500);
  drawDottedInput(p1, 'Date Issued ', formatDate(application.issueDate), 472);
  drawDottedInput(p1, 'Domestic License No ', application.licenseNumber || '', 444);

  // Horizontal divider
  p1.drawLine({
    start: { x: MARGIN, y: 218 },
    end: { x: W - MARGIN, y: 218 },
    thickness: 1,
    color: rgb(0, 0, 0),
  });

  // Bottom Section
  p1.drawEllipse({
    x: 100,
    y: 145,
    xScale: 50,
    yScale: 35,
    borderColor: rgb(0, 0, 0),
    borderWidth: 1,
  });
  const sealW = reg.widthOfTextAtSize('Seal or', 10);
  p1.drawText('Seal or', { x: 100 - sealW / 2, y: 152, size: 10, font: reg });
  const stampW = reg.widthOfTextAtSize('Stamp', 10);
  p1.drawText('Stamp', { x: 100 - stampW / 2, y: 138, size: 10, font: reg });

  // Right Column
  p1.drawText('AUTHORIZED SIGNATORY', {
    x: 330,
    y: 210,
    size: 13,
    font: bold,
    color: rgb(0, 0, 0),
  });
  p1.drawText('Driving International Association', {
    x: 330,
    y: 193,
    size: 11,
    font: bold,
    color: rgb(0, 0, 0),
  });
  p1.drawText('(DIA)', { x: 330, y: 178, size: 11, font: bold, color: rgb(0, 0, 0) });
  p1.drawText('Verified & Digitally Logged', {
    x: 330,
    y: 163,
    size: 11,
    font: bold,
    color: rgb(0, 0, 0),
  });

  if (sigImg) {
    p1.drawImage(sigImg, { x: 310, y: 105, width: 130, height: 55 });
  }
  p1.drawLine({
    start: { x: 300, y: 100 },
    end: { x: 530, y: 100 },
    thickness: 1,
    color: rgb(0, 0, 0),
  });

  drawBottomNo(p1, reg, application.idpNumber);

  // ----------------------------------------------------
  // PAGE 2: VALIDITY TEXT
  // ----------------------------------------------------
  const p2 = pdfDoc.addPage([W, H]);
  drawDashedBorder(p2);
  drawPageNumber(p2, 2, reg);

  const p2Text1 =
    'This permit is valid in the territory of all the Contracting states with the exception of the territory of the Contracting State where issued, for the period of 1 to 3 year from the date of issue, for the driving of vehicle included in the category or categories mentioned on the last page of this permit.';
  drawParagraph(p2, p2Text1, MARGIN, 745, W - 2 * MARGIN, reg, 11, 18);

  const conventionTitle1 = 'International Convention of Road Traffic';
  const ct1W = boldOblique.widthOfTextAtSize(conventionTitle1, 24);
  p2.drawText(conventionTitle1, {
    x: (W - ct1W) / 2,
    y: 490,
    size: 24,
    font: boldOblique,
    color: rgb(0.15, 0.28, 0.73),
  });

  const conventionTitle2 = 'of 19th September 1949';
  const ct2W = boldOblique.widthOfTextAtSize(conventionTitle2, 24);
  p2.drawText(conventionTitle2, {
    x: (W - ct2W) / 2,
    y: 458,
    size: 24,
    font: boldOblique,
    color: rgb(0.15, 0.28, 0.73),
  });

  const p2Text2 =
    'It is understood that this permit shall in no way affect the obligation of the holder to conform strictly to the laws and regulations relating to residence or the exercise of a profession which are in force in each country through which he travels.';
  drawParagraph(p2, p2Text2, MARGIN, 340, W - 2 * MARGIN, reg, 11, 18);

  drawBottomNo(p2, reg, application.idpNumber);

  // ----------------------------------------------------
  // PAGE 3: LIST OF CONTRACTING STATES
  // ----------------------------------------------------
  const p3 = pdfDoc.addPage([W, H]);
  drawDashedBorder(p3);
  drawPageNumber(p3, 3, reg);

  const p3Title = 'List of Contracting States';
  const p3TitleW = bold.widthOfTextAtSize(p3Title, 16);
  p3.drawText(p3Title, { x: (W - p3TitleW) / 2, y: 800, size: 16, font: bold });

  const p3Subtitle = 'Convention on International Road Traffic of 1949';
  const p3SubW = reg.widthOfTextAtSize(p3Subtitle, 12);
  p3.drawText(p3Subtitle, { x: (W - p3SubW) / 2, y: 780, size: 12, font: reg });

  // Border Table
  p3.drawRectangle({
    x: 40,
    y: 112,
    width: 515,
    height: 652,
    borderColor: rgb(0, 0, 0),
    borderWidth: 1,
  });
  // Vertical column lines
  p3.drawLine({
    start: { x: 240, y: 112 },
    end: { x: 240, y: 764 },
    thickness: 0.5,
    color: rgb(0, 0, 0),
  });
  p3.drawLine({
    start: { x: 430, y: 112 },
    end: { x: 430, y: 764 },
    thickness: 0.5,
    color: rgb(0, 0, 0),
  });

  const col1 = [
    'Albania',
    'Algeria',
    'Argentina',
    'Australia',
    'Austria',
    'Bangladesh',
    'Barbados',
    'Belgium',
    'Benin',
    'Botswana',
    'Brunei Darussalam',
    'Bulgaria',
    'Burkina Faso',
    'Cambodia',
    'Canada',
    'Central African Republic',
    'Chile',
    'Congo',
    "Cote d'Ivoire",
    'Croatia',
    'Cuba',
    'Cyprus',
    'Czech Republic',
    'Democratic Republic of the Congo',
    'Denmark',
    'Dominican Republic',
    'Ecuador',
    'Egypt',
    'Estonia',
    'Fiji',
    'Finland',
    'France',
    'Georgia',
    'Ghana',
    'Greece',
  ];
  const col2 = [
    'Guatemala',
    'Haiti',
    'Holy See',
    'Hungary',
    'Iceland',
    'India',
    'Ireland',
    'Israel',
    'Italy',
    'Jamaica',
    'Japan',
    'Jordan',
    'Kyrgyzstan',
    "Lao People's Democratic Republic",
    'Lebanon',
    'Lesotho',
    'Liechtenstein',
    'Lithuania',
    'Luxembourg',
    'Madagascar',
    'Malawi',
    'Malaysia',
    'Mali',
    'Malta',
    'Monaco',
    'Montenegro',
    'Morocco',
    'Namibia',
    'Netherlands',
    'New Zealand',
    'Niger',
    'Nigeria',
    'Norway',
    'Papua New Guinea',
    'Paraguay',
  ];
  const col3 = [
    'Peru',
    'Philippines',
    'Poland',
    'Portugal',
    'Republic of Korea',
    'Romania',
    'Russian Federation',
    'Rwanda',
    'San Marino',
    'Senegal',
    'Serbia',
    'Sierra Leone',
    'Singapore',
    'Slovakia',
    'Slovenia',
    'South Africa',
    'Spain',
    'Sri Lanka',
    'Sweden',
    'Switzerland',
    'Syrian Arab Republic',
    'Thailand',
    'Togo',
    'Trinidad and Tobago',
    'Tunisia',
    'Turkey',
    'Uganda',
    'United Arab Emirates',
    'United Kingdom of Great Britain and Northern Ireland',
    'United States of America',
    'Venezuela (Bolivarian Republic of)',
    'Vietnam',
    'Zimbabwe',
    '',
    '',
  ];

  const colX = [55, 245, 435];
  const colMaxW = [175, 175, 110];

  for (let r = 0; r < 35; r++) {
    const y = 760 - r * 18.2;
    if (r < 34) {
      p3.drawLine({
        start: { x: 40, y: y - 4 },
        end: { x: 555, y: y - 4 },
        thickness: 0.5,
        color: rgb(0.8, 0.8, 0.8),
      });
    }

    // Col 1 Text
    const c1 = col1[r] || '';
    const c1Lines = wrapText(c1, colMaxW[0], reg, 9);
    if (c1Lines.length > 1) {
      p3.drawText(c1Lines[0], { x: colX[0], y: y + 2, size: 8, font: reg });
      p3.drawText(c1Lines[1], { x: colX[0], y: y - 6, size: 8, font: reg });
    } else {
      p3.drawText(c1, { x: colX[0], y: y - 2, size: 9, font: reg });
    }

    // Col 2 Text
    const c2 = col2[r] || '';
    const c2Lines = wrapText(c2, colMaxW[1], reg, 9);
    if (c2Lines.length > 1) {
      p3.drawText(c2Lines[0], { x: colX[1], y: y + 2, size: 8, font: reg });
      p3.drawText(c2Lines[1], { x: colX[1], y: y - 6, size: 8, font: reg });
    } else {
      p3.drawText(c2, { x: colX[1], y: y - 2, size: 9, font: reg });
    }

    // Col 3 Text
    const c3 = col3[r] || '';
    const c3Lines = wrapText(c3, colMaxW[2], reg, 9);
    if (c3Lines.length > 1) {
      p3.drawText(c3Lines[0], { x: colX[2], y: y + 2, size: 7, font: reg });
      p3.drawText(c3Lines[1], { x: colX[2], y: y - 5, size: 7, font: reg });
    } else {
      p3.drawText(c3, { x: colX[2], y: y - 2, size: 9, font: reg });
    }
  }

  drawBottomNo(p3, reg, application.idpNumber);

  // ----------------------------------------------------
  // PAGE 4: PARTICULAR CONCERNING THE DRIVER (English)
  // ----------------------------------------------------
  const p4 = pdfDoc.addPage([W, H]);
  drawDashedBorder(p4);
  drawPageNumber(p4, 4, reg);

  p4.drawText('PARTICULAR CONCERNING THE DRIVER', {
    x: MARGIN,
    y: 805,
    size: 13,
    font: bold,
  });

  drawDottedField(p4, 775, 'Name: ', application.fullName, '1');
  drawDottedField(p4, 750, 'Relation Name: ', '', '2');
  drawDottedField(p4, 725, 'Place of Birth: ', application.country, '3');
  drawDottedField(p4, 700, 'Date of Birth: ', formatDate(application.dob), '4');

  // Address (Permanent place of residence)
  const addrLabel = 'Permanent place of residence: ';
  const addrLabelW = reg.widthOfTextAtSize(addrLabel, 10);
  p4.drawText(addrLabel, { x: MARGIN, y: 672, size: 10, font: reg });
  p4.drawText('5', { x: W - MARGIN, y: 672, size: 10, font: bold });

  const addrMaxW = W - 2 * MARGIN - addrLabelW - 30;
  const addrLinesBooklet = wrapText(application.address || '', addrMaxW, bold, 10);
  if (addrLinesBooklet.length > 1) {
    p4.drawText(addrLinesBooklet[0], {
      x: MARGIN + addrLabelW + 5,
      y: 672,
      size: 10,
      font: bold,
    });
    p4.drawText(addrLinesBooklet[1], {
      x: MARGIN + addrLabelW + 5,
      y: 657,
      size: 10,
      font: bold,
    });
    const line1W = bold.widthOfTextAtSize(addrLinesBooklet[1], 10);
    const dStart = MARGIN + addrLabelW + 5 + line1W + 5;
    const dEnd = W - MARGIN - 20;
    let dStr = '';
    while (reg.widthOfTextAtSize(dStr + '.', 10) < dEnd - dStart) {
      dStr += '.';
    }
    p4.drawText(dStr, { x: dStart, y: 657, size: 10, font: reg });
  } else {
    const val = addrLinesBooklet[0] || '';
    p4.drawText(val, { x: MARGIN + addrLabelW + 5, y: 672, size: 10, font: bold });
    const valW = bold.widthOfTextAtSize(val, 10);
    const dStart = MARGIN + addrLabelW + 5 + valW + 5;
    const dEnd = W - MARGIN - 20;
    let dStr = '';
    while (reg.widthOfTextAtSize(dStr + '.', 10) < dEnd - dStart) {
      dStr += '.';
    }
    p4.drawText(dStr, { x: dStart, y: 672, size: 10, font: reg });
  }

  p4.drawLine({
    start: { x: MARGIN, y: 640 },
    end: { x: W - MARGIN, y: 640 },
    thickness: 1,
    color: rgb(0, 0, 0),
  });

  p4.drawText('Vehicles for which the permit is valid:', {
    x: MARGIN,
    y: 625,
    size: 11,
    font: bold,
  });

  // Table of categories
  const tblX = MARGIN;
  const tblWidth = 495;
  const col1W = 450;
  const col2W = 45;
  const rowHeights = [45, 70, 55, 55, 40];
  const catRows = [
    {
      letter: 'A',
      text: "Motorcycles, with or without a side-car, invalid carriages and three-wheeled motor vehicles with an unladen weight not exceeding 400 kg (900lbs.)",
    },
    {
      letter: 'B',
      text: "Motor vehicles used for the transport of passengers and comprising, in addition to the driver's seat, at most eight seats, or those used for the transport of goods and having a permissible maximum weight not exceeding 3,500 kg (7,700 lbs.). Vehicles in this category may be coupled with a light trailer.",
    },
    {
      letter: 'C',
      text: 'Motor vehicles used for the transport of goods and of which the permissible maximum weight exceeds 3,500 kg (7,700 lbs.). Vehicles in this category may be coupled with a light trailer.',
    },
    {
      letter: 'D',
      text: "Motor vehicles used for the transport of passengers and comprising, in addition to the driver's seat, more than eight seats. Vehicles in this category may be coupled with a light trailer.",
    },
    {
      letter: 'E',
      text: 'Motor vehicles of categories B, C or D, as authorized above, with other than a light trailer.',
    },
  ];

  let currentTblY = 615;
  for (let i = 0; i < 5; i++) {
    const h = rowHeights[i];
    const y = currentTblY - h;

    p4.drawRectangle({
      x: tblX,
      y,
      width: tblWidth,
      height: h,
      borderColor: rgb(0, 0, 0),
      borderWidth: 1,
    });
    p4.drawLine({
      start: { x: tblX + col1W, y },
      end: { x: tblX + col1W, y: currentTblY },
      thickness: 1,
      color: rgb(0, 0, 0),
    });

    const descLines = wrapText(catRows[i].text, col1W - 10, reg, 9);
    let textY = currentTblY - 14;
    for (const line of descLines) {
      p4.drawText(line, { x: tblX + 5, y: textY, size: 9, font: reg });
      textY -= 11;
    }

    const letter = catRows[i].letter;
    const letterW = bold.widthOfTextAtSize(letter, 12);
    p4.drawText(letter, {
      x: tblX + col1W + (col2W - letterW) / 2,
      y: y + (h - 12) / 2,
      size: 12,
      font: bold,
    });

    currentTblY = y;
  }

  // Notes
  const notesText =
    '"Permissible maximum weight" of a vehicle means the weight of the vehicle and its maximum load when the vehicle is ready for the road.\n' +
    '"Maximum load" means the weight of the load declared permissible by the competent authority of the country of registration of the vehicle.\n' +
    '"Light trailers" shall be those of a permissible maximum weight not exceeding 750 kg. (1.650 lbs)';
  drawParagraph(p4, notesText, MARGIN, 310, W - 2 * MARGIN, reg, 9, 14);

  // Double line
  p4.drawLine({
    start: { x: MARGIN, y: 255 },
    end: { x: W - MARGIN, y: 255 },
    thickness: 1,
    color: rgb(0, 0, 0),
  });
  p4.drawLine({
    start: { x: MARGIN, y: 252 },
    end: { x: W - MARGIN, y: 252 },
    thickness: 1,
    color: rgb(0, 0, 0),
  });

  // Exclusions
  const exclTitle = 'EXCLUSIONS';
  const exW = bold.widthOfTextAtSize(exclTitle, 11);
  p4.drawText(exclTitle, { x: (W - exW) / 2, y: 243, size: 11, font: bold });

  p4.drawText(
    'Holder of this permit is delivered of the right to drive in',
    { x: MARGIN, y: 225, size: 10, font: reg }
  );
  p4.drawText(
    '(Country) .............................................................................',
    { x: MARGIN, y: 208, size: 10, font: reg }
  );
  p4.drawText(
    'by reason of ..........................................................................',
    { x: MARGIN, y: 190, size: 10, font: reg }
  );

  p4.drawText('Place:', { x: 200, y: 168, size: 10, font: reg });
  p4.drawText('Date:', { x: 200, y: 152, size: 10, font: reg });

  p4.drawEllipse({
    x: MARGIN + 55,
    y: 135,
    xScale: 45,
    yScale: 30,
    borderColor: rgb(0, 0, 0),
    borderWidth: 1,
  });
  const sW1 = reg.widthOfTextAtSize('Seal or', 9);
  p4.drawText('Seal or', { x: MARGIN + 55 - sW1 / 2, y: 140, size: 9, font: reg });
  const sW2 = reg.widthOfTextAtSize('Stamp', 9);
  p4.drawText('Stamp', { x: MARGIN + 55 - sW2 / 2, y: 126, size: 9, font: reg });

  p4.drawText('Signature', { x: 460, y: 168, size: 9, font: reg });

  drawBottomNo(p4, reg, application.idpNumber);

  // ----------------------------------------------------
  // PAGE 5: VEHICLE CATEGORIES + PHOTO (English)
  // ----------------------------------------------------
  const p5 = pdfDoc.addPage([W, H]);
  drawDashedBorder(p5);
  drawPageNumber(p5, 5, reg);

  const topText =
    "Category B -Motor vehicles other than those in category (A) having a permissible maximum weight not exceeding 3,500Kg (7700Lb) and not more than eight seals in addition to the drivers seat in category M1.";
  drawParagraph(p5, topText, MARGIN, 800, W - 2 * MARGIN, reg, 10, 14);

  // Column 1 - Table with ovals
  const leftTblX = MARGIN;
  const leftTblW = 230;
  const col1Width = 35;
  const col2Width = 195;
  const rowH = 75;

  p5.drawRectangle({
    x: leftTblX,
    y: 430,
    width: leftTblW,
    height: 375,
    borderColor: rgb(0, 0, 0),
    borderWidth: 1,
  });
  p5.drawLine({
    start: { x: leftTblX + col1Width, y: 430 },
    end: { x: leftTblX + col1Width, y: 805 },
    thickness: 1,
    color: rgb(0, 0, 0),
  });

  const letters = ['A', 'B', 'C', 'D', 'E'];
  for (let i = 0; i < 5; i++) {
    const rowY = 430 + (4 - i) * rowH;
    if (i > 0) {
      p5.drawLine({
        start: { x: leftTblX, y: rowY + rowH },
        end: { x: leftTblX + leftTblW, y: rowY + rowH },
        thickness: 1,
        color: rgb(0, 0, 0),
      });
    }

    const letter = letters[i];
    const letterW = bold.widthOfTextAtSize(letter, 12);
    p5.drawText(letter, {
      x: leftTblX + (col1Width - letterW) / 2,
      y: rowY + (rowH - 12) / 2,
      size: 12,
      font: bold,
    });

    const ovalX = leftTblX + col1Width + col2Width / 2;
    const ovalY = rowY + rowH / 2;
    p5.drawEllipse({
      x: ovalX,
      y: ovalY,
      xScale: 70,
      yScale: 28,
      borderColor: rgb(0.1, 0.1, 0.1),
      borderWidth: 0.5,
    });

    const l1W = reg.widthOfTextAtSize('Seal or', 9);
    p5.drawText('Seal or', { x: ovalX - l1W / 2, y: ovalY + 4, size: 9, font: reg });
    const l2W = reg.widthOfTextAtSize('Stamp', 9);
    p5.drawText('Stamp', { x: ovalX - l2W / 2, y: ovalY - 8, size: 9, font: reg });
  }

  p5.drawText(
    'Signature of holder ................................................',
    { x: MARGIN, y: 220, size: 9, font: reg }
  );

  // Column 2 - Photo box
  p5.drawRectangle({
    x: 310,
    y: 385,
    width: 220,
    height: 270,
    borderColor: rgb(0, 0, 0),
    borderWidth: 1,
    color: profileImg ? undefined : rgb(0.85, 0.85, 0.85),
  });

  if (profileImg) {
    p5.drawImage(profileImg, { x: 310, y: 385, width: 220, height: 270 });
  }
  if (stampImg) {
    p5.drawImage(stampImg, {
      x: 310,
      y: 385,
      width: 90,
      height: 90,
      opacity: 0.7,
    });
  }

  // Exclusions (Vienna 1968 Countries exclusions template style)
  const exTitle5 = 'EXCLUSIONS';
  const exW5 = bold.widthOfTextAtSize(exTitle5, 12);
  p5.drawText(exTitle5, { x: (W - exW5) / 2, y: 180, size: 12, font: bold });

  const exSub5 = '(Countries)';
  const exS5W = reg.widthOfTextAtSize(exSub5, 11);
  p5.drawText(exSub5, { x: (W - exS5W) / 2, y: 164, size: 11, font: reg });

  // Two columns of dotted exclusion lines
  p5.drawText('I. ...........................................................', {
    x: MARGIN,
    y: 145,
    size: 10,
    font: reg,
  });
  p5.drawText('II. ..........................................................', {
    x: MARGIN,
    y: 126,
    size: 10,
    font: reg,
  });
  p5.drawText('III. .........................................................', {
    x: MARGIN,
    y: 107,
    size: 10,
    font: reg,
  });
  p5.drawText('IV. ..........................................................', {
    x: MARGIN,
    y: 88,
    size: 10,
    font: reg,
  });

  p5.drawText('V. .........................................................', {
    x: 330,
    y: 145,
    size: 10,
    font: reg,
  });
  p5.drawText('VI. ........................................................', {
    x: 330,
    y: 126,
    size: 10,
    font: reg,
  });
  p5.drawText('VII. .......................................................', {
    x: 330,
    y: 107,
    size: 10,
    font: reg,
  });
  p5.drawText('VIII. ......................................................', {
    x: 330,
    y: 88,
    size: 10,
    font: reg,
  });

  drawBottomNo(p5, reg, application.idpNumber);

  // ----------------------------------------------------
  // PAGE 6: DRIVER PARTICULARS (French)
  // ----------------------------------------------------
  const p6 = pdfDoc.addPage([W, H]);
  drawDashedBorder(p6);
  drawPageNumber(p6, 6, reg);

  p6.drawText('INDICATIONS RELATIVES AU CONDUCTEUR', {
    x: MARGIN,
    y: 805,
    size: 13,
    font: bold,
  });

  drawDottedField(p6, 775, 'Nom: ', application.fullName, '1');
  drawDottedField(p6, 750, 'Prenoms: ', '', '2');
  drawDottedField(p6, 725, 'Lieu de naissance: ', application.country, '3');
  drawDottedField(p6, 700, 'Date de naissance: ', formatDate(application.dob), '4');

  // Address
  const domicileLabel = 'Domicile: ';
  const domicileLabelW = reg.widthOfTextAtSize(domicileLabel, 10);
  p6.drawText(domicileLabel, { x: MARGIN, y: 672, size: 10, font: reg });
  p6.drawText('5', { x: W - MARGIN, y: 672, size: 10, font: bold });

  const domMaxW = W - 2 * MARGIN - domicileLabelW - 30;
  const domLinesBooklet = wrapText(application.address || '', domMaxW, bold, 10);
  if (domLinesBooklet.length > 1) {
    p6.drawText(domLinesBooklet[0], {
      x: MARGIN + domicileLabelW + 5,
      y: 672,
      size: 10,
      font: bold,
    });
    p6.drawText(domLinesBooklet[1], {
      x: MARGIN + domicileLabelW + 5,
      y: 657,
      size: 10,
      font: bold,
    });
    const line1W = bold.widthOfTextAtSize(domLinesBooklet[1], 10);
    const dStart = MARGIN + domicileLabelW + 5 + line1W + 5;
    const dEnd = W - MARGIN - 20;
    let dStr = '';
    while (reg.widthOfTextAtSize(dStr + '.', 10) < dEnd - dStart) {
      dStr += '.';
    }
    p6.drawText(dStr, { x: dStart, y: 657, size: 10, font: reg });
  } else {
    const val = domLinesBooklet[0] || '';
    p6.drawText(val, { x: MARGIN + domicileLabelW + 5, y: 672, size: 10, font: bold });
    const valW = bold.widthOfTextAtSize(val, 10);
    const dStart = MARGIN + domicileLabelW + 5 + valW + 5;
    const dEnd = W - MARGIN - 20;
    let dStr = '';
    while (reg.widthOfTextAtSize(dStr + '.', 10) < dEnd - dStart) {
      dStr += '.';
    }
    p6.drawText(dStr, { x: dStart, y: 672, size: 10, font: reg });
  }

  p6.drawLine({
    start: { x: MARGIN, y: 640 },
    end: { x: W - MARGIN, y: 640 },
    thickness: 1,
    color: rgb(0, 0, 0),
  });

  p6.drawText('Vehicules pour lesquels le permis est valable:', {
    x: MARGIN,
    y: 625,
    size: 11,
    font: bold,
  });

  // Table of categories in French
  const catRowsFrench = [
    {
      letter: 'A',
      text: "Motorcycles avec ou sans sidecar, voitures d'infirme et automobiles a troisroues don't le poids a vide n'excede pas 400 kg (900 livres)",
    },
    {
      letter: 'B',
      text: "Automobiles affectees au transport des personnes et comportant, outre le siege du conducteur, huit places assises au maximum ou affectees au transport des marchandises et ayant un poids maximum autorise qui n'excede pas 3,500 kg (7,700 livres). Aux automobiles de cette categorie peut etre attaee une remoraue teaere",
    },
    {
      letter: 'C',
      text: "Automobiles affecttees au transport des marchandises et don't le poids maximum autorise exceed 3,500 kg (7,700 livres). Aux automobiles de cette categorie peut etre attelee une remorque legere",
    },
    {
      letter: 'D',
      text: "Automobiles affectees au transpM des personnes et comportant, outre le siege du conducteur, plus de huit places assises. Aux automobiles de cette categorie peut etre attelee une remorque legere",
    },
    {
      letter: 'E',
      text: "Automobiles des categories B, C ou D pour lesquelles le conducteur est habilite, avec remorques autres qu'une remorque legere",
    },
  ];

  let currentTblYFrench = 615;
  for (let i = 0; i < 5; i++) {
    const h = rowHeights[i];
    const y = currentTblYFrench - h;

    p6.drawRectangle({
      x: tblX,
      y,
      width: tblWidth,
      height: h,
      borderColor: rgb(0, 0, 0),
      borderWidth: 1,
    });
    p6.drawLine({
      start: { x: tblX + col1W, y },
      end: { x: tblX + col1W, y: currentTblYFrench },
      thickness: 1,
      color: rgb(0, 0, 0),
    });

    const descLines = wrapText(catRowsFrench[i].text, col1W - 10, reg, 9);
    let textY = currentTblYFrench - 14;
    for (const line of descLines) {
      p6.drawText(line, { x: tblX + 5, y: textY, size: 9, font: reg });
      textY -= 11;
    }

    const letter = catRowsFrench[i].letter;
    const letterW = bold.widthOfTextAtSize(letter, 12);
    p6.drawText(letter, {
      x: tblX + col1W + (col2W - letterW) / 2,
      y: y + (h - 12) / 2,
      size: 12,
      font: bold,
    });

    currentTblYFrench = y;
  }

  // Notes
  const notesFrench =
    'Le terme "poids maximum autorise d\'un vehicule designe le poids du vehicule en ordre de marche et de la charge maximum"\n' +
    'Le terme "charge maximum" designe le poids du chargement declare admissible par l\'autorite competente du pays d\'immatriculation du vehicule.\n' +
    'Les remorques legeres sont celles don! le poids maximum autorise ne depasse pas 750 kg';
  drawParagraph(p6, notesFrench, MARGIN, 310, W - 2 * MARGIN, reg, 9, 14);

  // Double line
  p6.drawLine({
    start: { x: MARGIN, y: 255 },
    end: { x: W - MARGIN, y: 255 },
    thickness: 1,
    color: rgb(0, 0, 0),
  });
  p6.drawLine({
    start: { x: MARGIN, y: 252 },
    end: { x: W - MARGIN, y: 252 },
    thickness: 1,
    color: rgb(0, 0, 0),
  });

  // Exclusions French
  const exclTitleFrench = 'EXCLUSIONS';
  const exWF = bold.widthOfTextAtSize(exclTitleFrench, 11);
  p6.drawText(exclTitleFrench, { x: (W - exWF) / 2, y: 243, size: 11, font: bold });

  p6.drawText(
    'Le titulelre est derhu du dtoit de conduire sur le territoire de',
    { x: MARGIN, y: 225, size: 10, font: reg }
  );
  p6.drawText(
    '(pays) .............................................................................',
    { x: MARGIN, y: 208, size: 10, font: reg }
  );
  p6.drawText(
    'en raison de ..........................................................................',
    { x: MARGIN, y: 190, size: 10, font: reg }
  );

  p6.drawText('Lieu:', { x: 200, y: 168, size: 10, font: reg });
  p6.drawText('Date:', { x: 200, y: 152, size: 10, font: reg });

  p6.drawEllipse({
    x: MARGIN + 55,
    y: 135,
    xScale: 45,
    yScale: 30,
    borderColor: rgb(0, 0, 0),
    borderWidth: 1,
  });
  p6.drawText('Sceau ou', { x: MARGIN + 55 - sW1 / 2, y: 140, size: 9, font: reg });
  p6.drawText('cachet', { x: MARGIN + 55 - sW2 / 2, y: 126, size: 9, font: reg });

  p6.drawText('Signature', { x: 460, y: 168, size: 9, font: reg });

  drawBottomNo(p6, reg, application.idpNumber);

  // ----------------------------------------------------
  // PAGE 7: VEHICLE CATEGORIES + PHOTO (French)
  // ----------------------------------------------------
  const p7 = pdfDoc.addPage([W, H]);
  drawDashedBorder(p7);
  drawPageNumber(p7, 7, reg);

  drawParagraph(p7, topText, MARGIN, 800, W - 2 * MARGIN, reg, 10, 14);

  // Column 1 - Table with ovals French
  p7.drawRectangle({
    x: leftTblX,
    y: 430,
    width: leftTblW,
    height: 375,
    borderColor: rgb(0, 0, 0),
    borderWidth: 1,
  });
  p7.drawLine({
    start: { x: leftTblX + col1Width, y: 430 },
    end: { x: leftTblX + col1Width, y: 805 },
    thickness: 1,
    color: rgb(0, 0, 0),
  });

  for (let i = 0; i < 5; i++) {
    const rowY = 430 + (4 - i) * rowH;
    if (i > 0) {
      p7.drawLine({
        start: { x: leftTblX, y: rowY + rowH },
        end: { x: leftTblX + leftTblW, y: rowY + rowH },
        thickness: 1,
        color: rgb(0, 0, 0),
      });
    }

    const letter = letters[i];
    const letterW = bold.widthOfTextAtSize(letter, 12);
    p7.drawText(letter, {
      x: leftTblX + (col1Width - letterW) / 2,
      y: rowY + (rowH - 12) / 2,
      size: 12,
      font: bold,
    });

    const ovalX = leftTblX + col1Width + col2Width / 2;
    const ovalY = rowY + rowH / 2;
    p7.drawEllipse({
      x: ovalX,
      y: ovalY,
      xScale: 70,
      yScale: 28,
      borderColor: rgb(0.1, 0.1, 0.1),
      borderWidth: 0.5,
    });

    const l1W = reg.widthOfTextAtSize('Sceau ou', 9);
    p7.drawText('Sceau ou', { x: ovalX - l1W / 2, y: ovalY + 4, size: 9, font: reg });
    const l2W = reg.widthOfTextAtSize('cachet', 9);
    p7.drawText('cachet', { x: ovalX - l2W / 2, y: ovalY - 8, size: 9, font: reg });
  }

  p7.drawText(
    'Signature du titulaire ................................................',
    { x: MARGIN, y: 220, size: 9, font: reg }
  );

  // Column 2 - Photo box
  p7.drawRectangle({
    x: 310,
    y: 385,
    width: 220,
    height: 270,
    borderColor: rgb(0, 0, 0),
    borderWidth: 1,
    color: profileImg ? undefined : rgb(0.85, 0.85, 0.85),
  });

  if (profileImg) {
    p7.drawImage(profileImg, { x: 310, y: 385, width: 220, height: 270 });
  }
  if (stampImg) {
    p7.drawImage(stampImg, {
      x: 310,
      y: 385,
      width: 90,
      height: 90,
      opacity: 0.7,
    });
  }

  // Exclusions French
  p7.drawText(exTitle5, { x: (W - exW5) / 2, y: 180, size: 12, font: bold });
  p7.drawText(exSub5, { x: (W - exS5W) / 2, y: 164, size: 11, font: reg });

  p7.drawText('I. ...........................................................', {
    x: MARGIN,
    y: 145,
    size: 10,
    font: reg,
  });
  p7.drawText('II. ..........................................................', {
    x: MARGIN,
    y: 126,
    size: 10,
    font: reg,
  });
  p7.drawText('III. .........................................................', {
    x: MARGIN,
    y: 107,
    size: 10,
    font: reg,
  });
  p7.drawText('IV. ..........................................................', {
    x: MARGIN,
    y: 88,
    size: 10,
    font: reg,
  });

  p7.drawText('V. .........................................................', {
    x: 330,
    y: 145,
    size: 10,
    font: reg,
  });
  p7.drawText('VI. ........................................................', {
    x: 330,
    y: 126,
    size: 10,
    font: reg,
  });
  p7.drawText('VII. .......................................................', {
    x: 330,
    y: 107,
    size: 10,
    font: reg,
  });
  p7.drawText('VIII. ......................................................', {
    x: 330,
    y: 88,
    size: 10,
    font: reg,
  });

  drawBottomNo(p7, reg, application.idpNumber);

  // ----------------------------------------------------
  // PAGE 8: FOR INTERNAL USE (CMVR Table 1)
  // ----------------------------------------------------
  const p8 = pdfDoc.addPage([W, H]);
  drawDashedBorder(p8);
  drawPageNumber(p8, 8, reg);

  const internalTitle = '(For Internal Use)';
  const itW = bold.widthOfTextAtSize(internalTitle, 16);
  p8.drawText(internalTitle, { x: (W - itW) / 2, y: 800, size: 16, font: bold });

  const itDesc =
    'Vehicle category comparison across Convention on International Road Traffic of 19 September 1949, Convention on Road Traffic of 8 November 1968.';
  drawParagraph(p8, itDesc, MARGIN, 760, W - 2 * MARGIN, reg, 10, 14);

  const t1X = MARGIN;
  const t1W = 495;
  const cW = [160, 100, 235];

  // Draw Header
  p8.drawRectangle({
    x: t1X,
    y: 700,
    width: t1W,
    height: 30,
    color: rgb(0.9, 0.9, 0.9),
    borderColor: rgb(0, 0, 0),
    borderWidth: 1,
  });
  p8.drawLine({
    start: { x: t1X + cW[0], y: 700 },
    end: { x: t1X + cW[0], y: 730 },
    thickness: 1,
    color: rgb(0, 0, 0),
  });
  p8.drawLine({
    start: { x: t1X + cW[0] + cW[1], y: 700 },
    end: { x: t1X + cW[0] + cW[1], y: 730 },
    thickness: 1,
    color: rgb(0, 0, 0),
  });

  p8.drawText('CMVR', { x: t1X + 10, y: 710, size: 11, font: bold });
  p8.drawText('1949', { x: t1X + cW[0] + 10, y: 710, size: 11, font: bold });
  p8.drawText('1968', { x: t1X + cW[0] + cW[1] + 10, y: 710, size: 11, font: bold });

  const rowsT1 = [
    { h: 70, c1: 'L1', c2: 'A', c3: ['A', 'A1'] },
    { h: 30, c1: 'L1, L2', c2: '', c3: [] },
    { h: 60, c1: 'M1, N1', c2: 'B', c3: ['B'] },
    { h: 60, c1: 'L5-M, L5-N\nL7-M, L7-N', c2: '', c3: ['B1'] },
    { h: 70, c1: 'N2', c2: 'C', c3: ['C', 'C1'] },
  ];

  let currentY = 700;
  for (let r = 0; r < rowsT1.length; r++) {
    const h = rowsT1[r].h;
    const y = currentY - h;

    p8.drawRectangle({
      x: t1X,
      y,
      width: t1W,
      height: h,
      borderColor: rgb(0, 0, 0),
      borderWidth: 1,
    });
    p8.drawLine({
      start: { x: t1X + cW[0], y },
      end: { x: t1X + cW[0], y: currentY },
      thickness: 1,
      color: rgb(0, 0, 0),
    });
    p8.drawLine({
      start: { x: t1X + cW[0] + cW[1], y },
      end: { x: t1X + cW[0] + cW[1], y: currentY },
      thickness: 1,
      color: rgb(0, 0, 0),
    });

    const c1Lines = rowsT1[r].c1.split('\n');
    let textY = y + h - 18;
    for (const line of c1Lines) {
      p8.drawText(line, { x: t1X + 10, y: textY, size: 10, font: reg });
      textY -= 14;
    }

    if (rowsT1[r].c2) {
      p8.drawText(rowsT1[r].c2, {
        x: t1X + cW[0] + 10,
        y: y + h / 2 - 5,
        size: 10,
        font: reg,
      });
    }

    const c3Items = rowsT1[r].c3;
    if (c3Items.length === 1) {
      p8.drawText(c3Items[0], {
        x: t1X + cW[0] + cW[1] + 10,
        y: y + h / 2 - 5,
        size: 10,
        font: reg,
      });
      if (c3Items[0] === 'B') drawCarIcon(p8, t1X + cW[0] + cW[1] + 40, y + h / 2 - 8);
      if (c3Items[0] === 'B1') drawVanIcon(p8, t1X + cW[0] + cW[1] + 40, y + h / 2 - 8);
    } else if (c3Items.length === 2) {
      p8.drawText(c3Items[0], {
        x: t1X + cW[0] + cW[1] + 10,
        y: y + h - 22,
        size: 10,
        font: reg,
      });
      if (c3Items[0] === 'A') drawMotorcycleIcon(p8, t1X + cW[0] + cW[1] + 40, y + h - 26);
      if (c3Items[0] === 'C') drawTruckIcon(p8, t1X + cW[0] + cW[1] + 40, y + h - 26);

      p8.drawText(c3Items[1], {
        x: t1X + cW[0] + cW[1] + 10,
        y: y + 12,
        size: 10,
        font: reg,
      });
      if (c3Items[1] === 'A1') drawMotorcycleIcon(p8, t1X + cW[0] + cW[1] + 40, y + 8);
      if (c3Items[1] === 'C1') drawTruckIcon(p8, t1X + cW[0] + cW[1] + 40, y + 8);
    }

    currentY = y;
  }

  drawBottomNo(p8, reg, application.idpNumber);

  // ----------------------------------------------------
  // PAGE 9: FOR INTERNAL USE (CMVR Table 2)
  // ----------------------------------------------------
  const p9 = pdfDoc.addPage([W, H]);
  drawDashedBorder(p9);
  drawPageNumber(p9, 9, reg);

  p9.drawText(internalTitle, { x: (W - itW) / 2, y: 800, size: 16, font: bold });

  // Draw Header
  p9.drawRectangle({
    x: t1X,
    y: 700,
    width: t1W,
    height: 30,
    color: rgb(0.9, 0.9, 0.9),
    borderColor: rgb(0, 0, 0),
    borderWidth: 1,
  });
  p9.drawLine({
    start: { x: t1X + cW[0], y: 700 },
    end: { x: t1X + cW[0], y: 730 },
    thickness: 1,
    color: rgb(0, 0, 0),
  });
  p9.drawLine({
    start: { x: t1X + cW[0] + cW[1], y: 700 },
    end: { x: t1X + cW[0] + cW[1], y: 730 },
    thickness: 1,
    color: rgb(0, 0, 0),
  });

  p9.drawText('CMVR', { x: t1X + 10, y: 710, size: 11, font: bold });
  p9.drawText('1949 Convention', {
    x: t1X + cW[0] + 10,
    y: 710,
    size: 10,
    font: bold,
  });
  p9.drawText('1968', { x: t1X + cW[0] + cW[1] + 10, y: 710, size: 11, font: bold });

  const rowsT2 = [
    { h: 70, c1: 'M2, M3', c2: 'D', c3: ['D', 'D1'] },
    { h: 70, c1: 'N3', c2: 'E', c3: ['BE', 'CE'] },
    { h: 80, c1: 'N2', c2: '', c3: ['C1E', 'DE', 'D1E'] },
  ];

  currentY = 700;
  for (let r = 0; r < rowsT2.length; r++) {
    const h = rowsT2[r].h;
    const y = currentY - h;

    p9.drawRectangle({
      x: t1X,
      y,
      width: t1W,
      height: h,
      borderColor: rgb(0, 0, 0),
      borderWidth: 1,
    });
    p9.drawLine({
      start: { x: t1X + cW[0], y },
      end: { x: t1X + cW[0], y: currentY },
      thickness: 1,
      color: rgb(0, 0, 0),
    });
    p9.drawLine({
      start: { x: t1X + cW[0] + cW[1], y },
      end: { x: t1X + cW[0] + cW[1], y: currentY },
      thickness: 1,
      color: rgb(0, 0, 0),
    });

    p9.drawText(rowsT2[r].c1, {
      x: t1X + 10,
      y: y + h / 2 - 5,
      size: 10,
      font: reg,
    });

    if (rowsT2[r].c2) {
      p9.drawText(rowsT2[r].c2, {
        x: t1X + cW[0] + 10,
        y: y + h / 2 - 5,
        size: 10,
        font: reg,
      });
    }

    const c3Items = rowsT2[r].c3;
    if (c3Items.length === 2) {
      p9.drawText(c3Items[0], {
        x: t1X + cW[0] + cW[1] + 10,
        y: y + h - 22,
        size: 10,
        font: reg,
      });
      if (c3Items[0] === 'D') drawBusIcon(p9, t1X + cW[0] + cW[1] + 40, y + h - 26);
      if (c3Items[0] === 'BE') drawCarTrailerIcon(p9, t1X + cW[0] + cW[1] + 40, y + h - 26);

      p9.drawText(c3Items[1], {
        x: t1X + cW[0] + cW[1] + 10,
        y: y + 12,
        size: 10,
        font: reg,
      });
      if (c3Items[1] === 'D1') drawBusIcon(p9, t1X + cW[0] + cW[1] + 40, y + 8);
      if (c3Items[1] === 'CE') drawTruckTrailerIcon(p9, t1X + cW[0] + cW[1] + 40, y + 8);
    } else if (c3Items.length === 3) {
      p9.drawText(c3Items[0], {
        x: t1X + cW[0] + cW[1] + 10,
        y: y + h - 22,
        size: 10,
        font: reg,
      });
      if (c3Items[0] === 'C1E') drawTruckTrailerIcon(p9, t1X + cW[0] + cW[1] + 40, y + h - 26);

      p9.drawText(c3Items[1], {
        x: t1X + cW[0] + cW[1] + 10,
        y: y + h / 2 - 5,
        size: 10,
        font: reg,
      });
      if (c3Items[1] === 'DE') drawBusIcon(p9, t1X + cW[0] + cW[1] + 40, y + h / 2 - 8);

      p9.drawText(c3Items[2], {
        x: t1X + cW[0] + cW[1] + 10,
        y: y + 12,
        size: 10,
        font: reg,
      });
      if (c3Items[2] === 'D1E') drawBusIcon(p9, t1X + cW[0] + cW[1] + 40, y + 8);
    }

    currentY = y;
  }

  p9.drawText(
    'Category T shall depend on the category of motor vehicle (prime mover or puller).',
    { x: MARGIN, y: 180, size: 10, font: reg }
  );

  drawBottomNo(p9, reg, application.idpNumber);

  // ----------------------------------------------------
  // PAGE 10: ANNEXURE (Vienna 1968 Countries)
  // ----------------------------------------------------
  const p10 = pdfDoc.addPage([W, H]);
  drawDashedBorder(p10);
  drawPageNumber(p10, 10, reg);

  const annTitle = 'ANNEXURE';
  const atW = bold.widthOfTextAtSize(annTitle, 18);
  p10.drawText(annTitle, { x: (W - atW) / 2, y: 800, size: 18, font: bold });

  const annDesc =
    'Following countries were not signatories to Convention on International Road Traffic of 19 September 1949 but are subsequent Contracting Parties to Convention on Road Traffic of 8 November 1968.';
  drawParagraph(p10, annDesc, MARGIN, 760, W - 2 * MARGIN, reg, 10, 14);

  // Vienna Countries Table
  const annCol1 = [
    'Armenia',
    'Azerbaijan',
    'Bahamas',
    'Bahrain',
    'Belarus',
    'Bosnia and Herzegovina',
    'Brazil',
    'Cabo Verde',
    'Costa Rica',
    'Ethiopia',
    'Germany',
    'Guyana',
    'Honduras',
  ];
  const annCol2 = [
    'Indonesia',
    'Iran (Islamic Repiblic)',
    'Iraq',
    'Kazakhstan',
    'Kenya',
    'Kuwait',
    'Latvia',
    'Liberia',
    'Mexico',
    'Mongolia',
    'Myanmar',
    'North Macedonia',
    'Oman',
  ];
  const annCol3 = [
    'Pakistan',
    'Qatar',
    'Republic of Moldova',
    'Saudi Arabia',
    'Seychelles',
    'State of Palestine',
    'Tajikistan',
    'Turkmenistan',
    'Ukraine',
    'Uruguay',
    'Uzbekistan',
    '',
    '',
  ];

  const annX = MARGIN;
  const annW = 495;
  const annColW = 165;
  const annRowH = 22;
  const numAnnRows = 13;

  p10.drawRectangle({
    x: annX,
    y: 416 - numAnnRows * annRowH,
    width: annW,
    height: numAnnRows * annRowH,
    borderColor: rgb(0, 0, 0),
    borderWidth: 1,
  });
  p10.drawLine({
    start: { x: annX + annColW, y: 416 - numAnnRows * annRowH },
    end: { x: annX + annColW, y: 416 },
    thickness: 1,
    color: rgb(0, 0, 0),
  });
  p10.drawLine({
    start: { x: annX + 2 * annColW, y: 416 - numAnnRows * annRowH },
    end: { x: annX + 2 * annColW, y: 416 },
    thickness: 1,
    color: rgb(0, 0, 0),
  });

  for (let r = 0; r < numAnnRows; r++) {
    const y = 416 - (r + 1) * annRowH;
    if (r < numAnnRows - 1) {
      p10.drawLine({
        start: { x: annX, y },
        end: { x: annX + annW, y },
        thickness: 0.5,
        color: rgb(0.5, 0.5, 0.5),
      });
    }

    const t1 = annCol1[r] || '';
    const t1Lines = wrapText(t1, annColW - 10, reg, 9);
    if (t1Lines.length > 1) {
      p10.drawText(t1Lines[0], { x: annX + 5, y: y + 11, size: 8, font: reg });
      p10.drawText(t1Lines[1], { x: annX + 5, y: y + 2, size: 8, font: reg });
    } else {
      p10.drawText(t1, { x: annX + 5, y: y + 6, size: 9, font: reg });
    }

    const t2 = annCol2[r] || '';
    const t2Lines = wrapText(t2, annColW - 10, reg, 9);
    if (t2Lines.length > 1) {
      p10.drawText(t2Lines[0], {
        x: annX + annColW + 5,
        y: y + 11,
        size: 8,
        font: reg,
      });
      p10.drawText(t2Lines[1], {
        x: annX + annColW + 5,
        y: y + 2,
        size: 8,
        font: reg,
      });
    } else {
      p10.drawText(t2, { x: annX + annColW + 5, y: y + 6, size: 9, font: reg });
    }

    const t3 = annCol3[r] || '';
    const t3Lines = wrapText(t3, annColW - 10, reg, 9);
    if (t3Lines.length > 1) {
      p10.drawText(t3Lines[0], {
        x: annX + 2 * annColW + 5,
        y: y + 11,
        size: 8,
        font: reg,
      });
      p10.drawText(t3Lines[1], {
        x: annX + 2 * annColW + 5,
        y: y + 2,
        size: 8,
        font: reg,
      });
    } else {
      p10.drawText(t3, {
        x: annX + 2 * annColW + 5,
        y: y + 6,
        size: 9,
        font: reg,
      });
    }
  }

  drawBottomNo(p10, reg, application.idpNumber);

  // ----------------------------------------------------
  // PAGE 11: BACK COVER
  // ----------------------------------------------------
  const p11 = pdfDoc.addPage([W, H]);
  drawDashedBorder(p11);
  drawPageNumber(p11, 11, reg);

  // Blue banner
  p11.drawRectangle({
    x: 0,
    y: 350,
    width: W,
    height: 70,
    color: rgb(0.02, 0.42, 0.78),
  });

  p11.drawText('INTERNATIONAL DRIVING PERMIT', {
    x: 20,
    y: 408,
    size: 13,
    font: bold,
    color: rgb(1, 1, 1),
  });
  p11.drawText('PERMISO DE CONDUCIR INTERNACIONAL', {
    x: 20,
    y: 392,
    size: 11,
    font: reg,
    color: rgb(1, 1, 1),
  });
  p11.drawText('PERMIS DE CONDUIRE INTERNATIONAL', {
    x: 20,
    y: 377,
    size: 11,
    font: reg,
    color: rgb(1, 1, 1),
  });
  p11.drawText("Mezhdunarodnoe voditel'skoe udostoverenie", {
    x: 20,
    y: 363,
    size: 9,
    font: reg,
    color: rgb(1, 1, 1),
  });
  p11.drawText(
    'Rukhsa Qiyada Dawliya  |  Kokusai Unten Menkyosho  |  Guoji Jiashi Xukezheng',
    {
      x: 20,
      y: 351,
      size: 8,
      font: reg,
      color: rgb(1, 1, 1),
    }
  );

  if (logoImg) {
    p11.drawImage(logoImg, { x: 510, y: 358, width: 60, height: 55 });
  }

  // Black bar
  p11.drawRectangle({
    x: 0,
    y: 338,
    width: W,
    height: 12,
    color: rgb(0, 0, 0),
  });
  const bookletBarText =
    'T R A N S L A T I O N  O F  F O R E I G N  D R I V E R \' S  L I C E N S E';
  const bookletBarTextW = bold.widthOfTextAtSize(bookletBarText, 8);
  p11.drawText(bookletBarText, {
    x: (W - bookletBarTextW) / 2,
    y: 341,
    size: 8,
    font: bold,
    color: rgb(1, 1, 1),
  });

  // Flag strip
  const bFlagW = W / 25;
  for (let i = 0; i < 25; i++) {
    p11.drawRectangle({
      x: i * bFlagW,
      y: 330,
      width: bFlagW,
      height: 8,
      color: flagColors[i % flagColors.length],
    });
  }

  // Contact info
  p11.drawText('Email: ', { x: MARGIN, y: 305, size: 12, font: bold });
  p11.drawText('info@drivinginternationalassociation.com', {
    x: MARGIN + 45,
    y: 305,
    size: 12,
    font: reg,
  });

  p11.drawText('Website: ', { x: MARGIN, y: 282, size: 12, font: bold });
  p11.drawText('www.drivinginternationalassociation.com', {
    x: MARGIN + 60,
    y: 282,
    size: 12,
    font: reg,
  });

  // QR Code
  if (qrImg) {
    p11.drawImage(qrImg, {
      x: (W - 100) / 2,
      y: 155,
      width: 100,
      height: 100,
    });
  }

  const instText = 'Instant IDP Verification';
  const instW = reg.widthOfTextAtSize(instText, 9);
  p11.drawText(instText, {
    x: (W - instW) / 2,
    y: 140,
    size: 9,
    font: reg,
  });

  drawBottomNo(p11, reg, application.idpNumber);

  return await pdfDoc.save();
}
