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
  const cardPath = path.join(process.cwd(), 'sample-card-filled.pdf');
  const cardBytes = fs.readFileSync(cardPath);
  const pdfDoc = await PDFDocument.load(cardBytes);

  // sample-card-filled.pdf has only the front page.
  // Copy the back page design from test-card.pdf which has the categories/QR layout.
  if (pdfDoc.getPageCount() < 2) {
    const backTemplatePath = path.join(process.cwd(), 'test-card.pdf');
    const backTemplateBytes = fs.readFileSync(backTemplatePath);
    const backTemplateDoc = await PDFDocument.load(backTemplateBytes);
    const [backPage] = await pdfDoc.copyPages(backTemplateDoc, [1]);
    pdfDoc.addPage(backPage);
  }

  const stampBuffer = await loadAsset('dia-stamp.png').catch(() => null);
  const sigBuffer = await loadAsset('signature.png').catch(() => null);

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

  const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const obliqueFont = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

  const pages = pdfDoc.getPages();
  const front = pages[0];
  const back = pages[1];

  if (profileImg) {
    front.drawImage(profileImg, { x: 15, y: 80, width: 190, height: 220 });
  }
  if (stampImg) {
    front.drawImage(stampImg, {
      x: 70,
      y: 125,
      width: 80,
      height: 80,
      opacity: 0.4,
    });
  }

  const valColor = rgb(0, 0, 0);

  // FULL NAME
  front.drawText(application.fullName.toUpperCase(), {
    x: 220,
    y: 279,
    size: 10,
    font: boldFont,
    color: valColor,
  });

  // ADDRESS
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
  front.drawText(application.country.toUpperCase(), {
    x: 220,
    y: 217,
    size: 10,
    font: boldFont,
    color: valColor,
  });

  // DOB
  front.drawText(formatDate(application.dob), {
    x: 220,
    y: 191,
    size: 10,
    font: boldFont,
    color: valColor,
  });

  // SEX
  front.drawText(application.gender.toUpperCase(), {
    x: 220,
    y: 165,
    size: 10,
    font: boldFont,
    color: valColor,
  });

  // CATEGORY
  front.drawText(application.licenseClass || 'B', {
    x: 220,
    y: 139,
    size: 10,
    font: boldFont,
    color: valColor,
  });

  if (sigImg) {
    front.drawImage(sigImg, { x: 580, y: 90, width: 100, height: 40, opacity: 0.9 });
  }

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

  // BACK SIDE (Page 2)
  back.drawText(`NO:  ${application.idpNumber}`, {
    x: 380,
    y: 298,
    size: 10,
    font: boldFont,
    color: rgb(0.7, 0.05, 0.05),
  });

  if (qrImg) {
    back.drawImage(qrImg, { x: 390, y: 155, width: 100, height: 100 });
  }

  return await pdfDoc.save();
}

// ─── IDP BOOKLET (A4, 11 Pages) ────────────────────────────────────────────
export async function generateIDPBooklet(
  application: ApplicationForPDF,
  qrBytes: Buffer,
  profilePhotoBytes: Buffer | null
): Promise<Uint8Array> {
  const bookletPath = path.join(process.cwd(), 'sample-booklet-filled.pdf');
  const bookletBytes = fs.readFileSync(bookletPath);
  const pdfDoc = await PDFDocument.load(bookletBytes);

  const stampBuffer = await loadAsset('dia-stamp.png').catch(() => null);
  const sigBuffer = await loadAsset('signature.png').catch(() => null);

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

  const reg = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const pages = pdfDoc.getPages();
  const W = 595.28;
  const H = 841.89;
  const MARGIN = 50;

  const drawOverlayInput = (page: PDFPage, label: string, val: string, y: number) => {
    const labelW = reg.widthOfTextAtSize(label, 12);
    page.drawText(val, { x: MARGIN + labelW + 5, y, size: 12, font: bold, color: rgb(0, 0, 0) });
  };

  const drawOverlayField = (page: PDFPage, label: string, value: string, y: number) => {
    const labelW = reg.widthOfTextAtSize(label, 10);
    page.drawText(value, { x: MARGIN + labelW + 5, y, size: 10, font: bold, color: rgb(0, 0, 0) });
  };

  // ----------------------------------------------------
  // PAGE 1: COVER
  // ----------------------------------------------------
  const p1 = pages[0];

  const noLabel = 'NO. ';
  const idpVal = application.idpNumber;
  const noW = reg.widthOfTextAtSize(noLabel, 13);
  const valW = bold.widthOfTextAtSize(idpVal, 13);
  const startX = (W - (noW + valW)) / 2;
  p1.drawText(noLabel, { x: startX, y: 655, size: 13, font: reg, color: rgb(0, 0, 0) });
  p1.drawText(idpVal, { x: startX + noW, y: 655, size: 13, font: bold, color: rgb(0, 0, 0) });

  drawOverlayInput(p1, 'Valid until ', formatDate(application.expiryDate), 500);
  drawOverlayInput(p1, 'Date Issued ', formatDate(application.issueDate), 472);
  drawOverlayInput(p1, 'Domestic License No ', application.licenseNumber || '', 444);

  if (sigImg) {
    p1.drawImage(sigImg, { x: 310, y: 105, width: 130, height: 55 });
  }

  // ----------------------------------------------------
  // PAGE 4: PARTICULAR CONCERNING THE DRIVER (English)
  // ----------------------------------------------------
  const p4 = pages[3];
  drawOverlayField(p4, 'Name: ', application.fullName, 775);
  drawOverlayField(p4, 'Relation Name: ', application.parentName || '', 750);
  drawOverlayField(p4, 'Place of Birth: ', application.country, 725);
  drawOverlayField(p4, 'Date of Birth: ', formatDate(application.dob), 700);

  const addrLabel = 'Permanent place of residence: ';
  const addrLabelW = reg.widthOfTextAtSize(addrLabel, 10);
  const addrMaxW = W - 2 * MARGIN - addrLabelW - 30;
  const addrLinesBooklet = wrapText(application.address || '', addrMaxW, bold, 10);
  if (addrLinesBooklet.length > 1) {
    p4.drawText(addrLinesBooklet[0], { x: MARGIN + addrLabelW + 5, y: 672, size: 10, font: bold, color: rgb(0, 0, 0) });
    p4.drawText(addrLinesBooklet[1], { x: MARGIN + addrLabelW + 5, y: 657, size: 10, font: bold, color: rgb(0, 0, 0) });
  } else {
    p4.drawText(addrLinesBooklet[0] || '', { x: MARGIN + addrLabelW + 5, y: 672, size: 10, font: bold, color: rgb(0, 0, 0) });
  }

  // ----------------------------------------------------
  // PAGE 5: VEHICLE CATEGORIES + PHOTO (English)
  // ----------------------------------------------------
  const p5 = pages[4];
  if (profileImg) {
    p5.drawImage(profileImg, { x: 310, y: 385, width: 220, height: 270 });
  }
  if (stampImg) {
    p5.drawImage(stampImg, { x: 310, y: 385, width: 90, height: 90, opacity: 0.7 });
  }

  // ----------------------------------------------------
  // PAGE 6: DRIVER PARTICULARS (French)
  // ----------------------------------------------------
  const p6 = pages[5];
  drawOverlayField(p6, 'Nom: ', application.fullName, 775);
  drawOverlayField(p6, 'Prenoms: ', '', 750);
  drawOverlayField(p6, 'Lieu de naissance: ', application.country, 725);
  drawOverlayField(p6, 'Date de naissance: ', formatDate(application.dob), 700);

  const domicileLabel = 'Domicile: ';
  const domicileLabelW = reg.widthOfTextAtSize(domicileLabel, 10);
  const domMaxW = W - 2 * MARGIN - domicileLabelW - 30;
  const domLinesBooklet = wrapText(application.address || '', domMaxW, bold, 10);
  if (domLinesBooklet.length > 1) {
    p6.drawText(domLinesBooklet[0], { x: MARGIN + domicileLabelW + 5, y: 672, size: 10, font: bold, color: rgb(0, 0, 0) });
    p6.drawText(domLinesBooklet[1], { x: MARGIN + domicileLabelW + 5, y: 657, size: 10, font: bold, color: rgb(0, 0, 0) });
  } else {
    p6.drawText(domLinesBooklet[0] || '', { x: MARGIN + domicileLabelW + 5, y: 672, size: 10, font: bold, color: rgb(0, 0, 0) });
  }

  // ----------------------------------------------------
  // PAGE 7: VEHICLE CATEGORIES + PHOTO (French)
  // ----------------------------------------------------
  const p7 = pages[6];
  if (profileImg) {
    p7.drawImage(profileImg, { x: 310, y: 385, width: 220, height: 270 });
  }
  if (stampImg) {
    p7.drawImage(stampImg, { x: 310, y: 385, width: 90, height: 90, opacity: 0.7 });
  }

  // ----------------------------------------------------
  // PAGE 11: BACK COVER
  // ----------------------------------------------------
  const p11 = pages[10];
  if (qrImg) {
    p11.drawImage(qrImg, {
      x: (W - 100) / 2,
      y: 155,
      width: 100,
      height: 100,
    });
  }

  pages.forEach((page) => {
    drawBottomNo(page, reg, application.idpNumber);
  });

  return await pdfDoc.save();
}
