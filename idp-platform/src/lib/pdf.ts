import { PDFDocument, rgb, StandardFonts, PDFPage, PDFFont } from 'pdf-lib';
import { format } from 'date-fns';
import fs from 'fs';
import path from 'path';
import { ApplicationForPDF } from '../types';

const formatDate = (date?: Date | null) =>
  date ? format(new Date(date), 'MM/dd/yyyy') : '';

async function loadAsset(filename: string): Promise<Buffer> {
  return fs.readFileSync(path.join(process.cwd(), 'public', 'images', filename));
}

function wrapText(text: string, maxWidth: number, font: PDFFont, size: number): string[] {
  const lines: string[] = [];
  for (const para of text.split(/\r?\n/)) {
    const words = para.split(' ');
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (font.widthOfTextAtSize(test, size) > maxWidth) {
        if (current) lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function drawBottomNo(page: PDFPage, font: PDFFont, idpNumber: string) {
  const { width } = page.getSize();
  const text = `No. ${idpNumber}`;
  const textWidth = font.widthOfTextAtSize(text, 9);
  page.drawText(text, { x: (width - textWidth) / 2, y: 35, size: 9, font, color: rgb(0.2, 0.2, 0.2) });
}

// ─── IDP CARD ─────────────────────────────────────────────────────────────────
// Uses card-front-template.jpeg and card-back-template.jpeg as full-page backgrounds.
// Only the dynamic values (name, dates, photo, QR) are drawn on top.
export async function generateIDPCard(
  application: ApplicationForPDF,
  qrBytes: Buffer,
  profilePhotoBytes: Buffer | null
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();

  // Load JPEG template backgrounds
  const frontJpeg = await loadAsset('card-front-template.jpeg');
  const backJpeg  = await loadAsset('card-back-template.jpeg');
  const frontBg   = await pdfDoc.embedJpg(frontJpeg);
  const backBg    = await pdfDoc.embedJpg(backJpeg);

  // Load overlay assets
  const sigBuffer = await loadAsset('signature.png').catch(() => null);
  const sigImg    = sigBuffer ? await pdfDoc.embedPng(sigBuffer) : null;
  const qrImg     = qrBytes   ? await pdfDoc.embedPng(qrBytes)   : null;

  let profileImg = null;
  if (profilePhotoBytes) {
    try       { profileImg = await pdfDoc.embedJpg(profilePhotoBytes); }
    catch (_) { try { profileImg = await pdfDoc.embedPng(profilePhotoBytes); } catch { /* skip */ } }
  }

  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // Page dimensions match the JPEG templates exactly (1016 × 638 px → pt)
  const CW = 1016;
  const CH = 638;

  // ── FRONT PAGE ──────────────────────────────────────────────────────────────
  const front = pdfDoc.addPage([CW, CH]);

  // Full-page template background
  front.drawImage(frontBg, { x: 0, y: 0, width: CW, height: CH });

  // Profile photo — fits inside the white rectangle placeholder (pixel x=35-292, y=211-517)
  if (profileImg) {
    front.drawImage(profileImg, { x: 35, y: 119, width: 257, height: 308 });
  }

  const black = rgb(0, 0, 0);

  // FULL NAME — value starts after "FULL NAME   :" colon (colon ends at x≈441)
  front.drawText(application.fullName.toUpperCase(), {
    x: 456, y: 336, size: 16, font: bold, color: black,
  });

  // ADDRESS — wraps if long (max 2 lines); colon ends at x≈421
  const addrLines = wrapText(application.address || '', 250, bold, 12);
  front.drawText(addrLines[0] || '', { x: 436, y: 294, size: 12, font: bold, color: black });
  if (addrLines[1]) {
    front.drawText(addrLines[1], { x: 436, y: 278, size: 12, font: bold, color: black });
  }

  // COUNTRY OF BIRTH — colon ends at x≈499
  front.drawText(application.country.toUpperCase(), {
    x: 514, y: 216, size: 16, font: bold, color: black,
  });

  // DOB — colon ends at x≈365
  front.drawText(formatDate(application.dob), {
    x: 380, y: 176, size: 16, font: bold, color: black,
  });

  // SEX — colon ends at x≈357
  front.drawText((application.gender || 'MALE').toUpperCase(), {
    x: 372, y: 138, size: 16, font: bold, color: black,
  });

  // CATEGORY — colon ends at x≈441
  front.drawText(application.licenseClass || 'B', {
    x: 456, y: 100, size: 16, font: bold, color: black,
  });

  // Signature image — over the "Signature" placeholder, bottom-right of content area
  if (sigImg) {
    front.drawImage(sigImg, { x: 762, y: 90, width: 128, height: 58 });
  }

  // Footer dates — white text, template already has "ISSUED:" and "EXPIRES:" labels
  const white = rgb(1, 1, 1);
  front.drawText(formatDate(application.issueDate), {
    x: 120, y: 22, size: 14, font: bold, color: white,
  });
  front.drawText(formatDate(application.expiryDate), {
    x: 748, y: 22, size: 14, font: bold, color: white,
  });

  // ── BACK PAGE ───────────────────────────────────────────────────────────────
  const back = pdfDoc.addPage([CW, CH]);

  // Full-page template background
  back.drawImage(backBg, { x: 0, y: 0, width: CW, height: CH });

  // IDP Number — after "NO:" label (pixel_y≈210, "NO:" colon ends at x≈628)
  back.drawText(application.idpNumber, {
    x: 640, y: 419, size: 14, font: bold, color: rgb(0.75, 0.05, 0.05),
  });

  // QR code — inside the white rectangle placeholder (template x=568-771, pixel_y=374-565)
  if (qrImg) {
    back.drawImage(qrImg, { x: 572, y: 76, width: 195, height: 183 });
  }

  return await pdfDoc.save();
}

// ─── IDP BOOKLET (11 A4 pages, blank template) ────────────────────────────────
// Loads booklet-template-blank.pdf and overlays user data at field positions.
export async function generateIDPBooklet(
  application: ApplicationForPDF,
  qrBytes: Buffer,
  profilePhotoBytes: Buffer | null
): Promise<Uint8Array> {
  const bookletBytes = fs.readFileSync(path.join(process.cwd(), 'booklet-template-blank.pdf'));
  const pdfDoc = await PDFDocument.load(bookletBytes);

  const stampBuffer = await loadAsset('dia-stamp.png').catch(() => null);
  const sigBuffer   = await loadAsset('signature.png').catch(() => null);
  const stampImg    = stampBuffer ? await pdfDoc.embedPng(stampBuffer) : null;
  const sigImg      = sigBuffer   ? await pdfDoc.embedPng(sigBuffer)   : null;
  const qrImg       = qrBytes     ? await pdfDoc.embedPng(qrBytes)     : null;

  let profileImg = null;
  if (profilePhotoBytes) {
    try       { profileImg = await pdfDoc.embedJpg(profilePhotoBytes); }
    catch (_) { try { profileImg = await pdfDoc.embedPng(profilePhotoBytes); } catch { /* skip */ } }
  }

  const reg  = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const pages  = pdfDoc.getPages();
  const W      = 595.28;
  const MARGIN = 50;
  const black  = rgb(0, 0, 0);

  // Place a value directly after its pre-printed label on the blank template.
  // `label` must match the template text exactly (including trailing space) so
  // the calculated width lands the value right after the colon.
  const val = (page: PDFPage, label: string, value: string, y: number, size = 10) => {
    const lw = reg.widthOfTextAtSize(label, size);
    page.drawText(value, { x: MARGIN + lw + 4, y, size, font: bold, color: black });
  };

  // ── PAGE 1 · COVER ──────────────────────────────────────────────────────────
  const p1 = pages[0];

  // IDP number — centered in the permit number band
  const noLabel = 'NO. ';
  const noLW    = reg.widthOfTextAtSize(noLabel, 13);
  const noVW    = bold.widthOfTextAtSize(application.idpNumber, 13);
  const noX     = (W - noLW - noVW) / 2;
  p1.drawText(noLabel,              { x: noX,       y: 655, size: 13, font: reg,  color: black });
  p1.drawText(application.idpNumber, { x: noX + noLW, y: 655, size: 13, font: bold, color: black });

  val(p1, 'Valid until ',         formatDate(application.expiryDate),    500, 12);
  val(p1, 'Date Issued ',         formatDate(application.issueDate),     472, 12);
  val(p1, 'Domestic License No ', application.licenseNumber || '',       444, 12);

  if (sigImg) {
    p1.drawImage(sigImg, { x: 310, y: 105, width: 130, height: 55 });
  }

  // ── PAGE 4 · PARTICULAR CONCERNING THE DRIVER (English) ─────────────────────
  const p4 = pages[3];

  val(p4, 'Name: ',                      application.fullName,      775);
  val(p4, 'Relation Name: ',             application.parentName || '', 750);
  val(p4, 'Place of Birth: ',            application.country,       725);
  val(p4, 'Date of Birth: ',             formatDate(application.dob), 700);

  // Address may wrap — split across two lines
  const addrLabelEn  = 'Permanent place of residence: ';
  const addrLabelEnW = reg.widthOfTextAtSize(addrLabelEn, 10);
  const addrMaxW     = W - MARGIN - addrLabelEnW - 40;
  const addrEn       = wrapText(application.address || '', addrMaxW, bold, 10);
  p4.drawText(addrEn[0] || '', { x: MARGIN + addrLabelEnW + 4, y: 672, size: 10, font: bold, color: black });
  if (addrEn[1]) {
    p4.drawText(addrEn[1],     { x: MARGIN + addrLabelEnW + 4, y: 657, size: 10, font: bold, color: black });
  }

  // ── PAGE 5 · VEHICLE CATEGORIES + PHOTO (English) ───────────────────────────
  const p5 = pages[4];
  if (profileImg) {
    p5.drawImage(profileImg, { x: 310, y: 385, width: 220, height: 270 });
  }
  if (stampImg) {
    // DIA stamp watermark over the photo
    p5.drawImage(stampImg, { x: 310, y: 385, width: 90, height: 90, opacity: 0.65 });
  }

  // ── PAGE 6 · INDICATIONS RELATIVES AU CONDUCTEUR (French) ───────────────────
  const p6 = pages[5];

  val(p6, 'Nom: ',              application.fullName,        775);
  val(p6, 'Prenoms: ',          '',                          750);
  val(p6, 'Lieu de naissance: ', application.country,        725);
  val(p6, 'Date de naissance: ', formatDate(application.dob), 700);

  const addrLabelFr  = 'Domicile: ';
  const addrLabelFrW = reg.widthOfTextAtSize(addrLabelFr, 10);
  const addrFr       = wrapText(application.address || '', W - MARGIN - addrLabelFrW - 40, bold, 10);
  p6.drawText(addrFr[0] || '', { x: MARGIN + addrLabelFrW + 4, y: 672, size: 10, font: bold, color: black });
  if (addrFr[1]) {
    p6.drawText(addrFr[1],     { x: MARGIN + addrLabelFrW + 4, y: 657, size: 10, font: bold, color: black });
  }

  // ── PAGE 7 · VEHICLE CATEGORIES + PHOTO (French) ────────────────────────────
  const p7 = pages[6];
  if (profileImg) {
    p7.drawImage(profileImg, { x: 310, y: 385, width: 220, height: 270 });
  }
  if (stampImg) {
    p7.drawImage(stampImg, { x: 310, y: 385, width: 90, height: 90, opacity: 0.65 });
  }

  // ── PAGE 11 · BACK COVER ─────────────────────────────────────────────────────
  const p11 = pages[10];
  if (qrImg) {
    p11.drawImage(qrImg, { x: (W - 110) / 2, y: 150, width: 110, height: 110 });
  }

  // IDP number footer on every page
  pages.forEach(p => drawBottomNo(p, reg, application.idpNumber));

  return await pdfDoc.save();
}

const dummyRazorpay = {} as any;
export default dummyRazorpay;
