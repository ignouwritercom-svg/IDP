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
  // Template "No." footer: label baseline at x=311.7, y=45.06, size=12pt.
  // Place number after "No." with a gap; match baseline y=45.
  page.drawText(idpNumber, { x: 348, y: 45, size: 9, font, color: rgb(0, 0, 0) });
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
    front.drawImage(profileImg, { x: 35, y: 121, width: 257, height: 306 });
  }

  const black = rgb(0, 0, 0);

  // All colons in the template are vertically aligned at x≈530-536.
  // Every value must start at x=550 (after the colon).

  // FULL NAME
  front.drawText(application.fullName.toUpperCase(), {
    x: 550, y: 336, size: 16, font: bold, color: black,
  });

  // ADDRESS — colon at x≈534; value starts at x=550
  const addrLines = wrapText(application.address || '', 380, bold, 14);
  front.drawText(addrLines[0] || '', { x: 550, y: 294, size: 14, font: bold, color: black });
  if (addrLines[1]) {
    front.drawText(addrLines[1], { x: 550, y: 276, size: 14, font: bold, color: black });
  }

  // COUNTRY OF BIRTH
  front.drawText(application.country.toUpperCase(), {
    x: 550, y: 216, size: 16, font: bold, color: black,
  });

  // DOB — colon at x≈532; value starts at x=550
  front.drawText(formatDate(application.dob), {
    x: 550, y: 176, size: 16, font: bold, color: black,
  });

  // SEX — colon at x≈531; value starts at x=550
  front.drawText((application.gender || 'MALE').toUpperCase(), {
    x: 550, y: 138, size: 16, font: bold, color: black,
  });

  // CATEGORY — colon at x≈529; value starts at x=550
  front.drawText(application.licenseClass || 'B', {
    x: 550, y: 100, size: 16, font: bold, color: black,
  });

  // NOTE: Signature is already embedded in card-front-template.jpeg — do NOT draw again.

  // Footer dates — white text after "ISSUED:" (ends x≈141) and "EXPIRES:" (ends x≈799)
  const white = rgb(1, 1, 1);
  front.drawText(formatDate(application.issueDate), {
    x: 149, y: 22, size: 14, font: bold, color: white,
  });
  front.drawText(formatDate(application.expiryDate), {
    x: 807, y: 22, size: 14, font: bold, color: white,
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
  // Template labels are in a custom 15pt font wider than Helvetica, so we
  // use labelSize=15 + a 25pt gap to reliably clear the pre-printed label.
  const val = (page: PDFPage, label: string, value: string, y: number, size = 10, labelSize = 15) => {
    const lw = reg.widthOfTextAtSize(label, labelSize);
    page.drawText(value, { x: MARGIN + lw + 25, y, size, font: bold, color: black });
  };

  // ── PAGE 1 · COVER ──────────────────────────────────────────────────────────
  const p1 = pages[0];

  // IDP number — "NO...." bounding box: y_bottom=636, y_top=662; draw at midpoint y=648
  p1.drawText(application.idpNumber, { x: 175, y: 648, size: 13, font: bold, color: black });

  // Dates — placed in the dotted-line area, after each label ends:
  //   "Valid until"      label ends ~x=109, dots from x=109; value at x=120, y=472
  //   "Date Issued"      label ends ~x=117, dots from x=117; value at x=128, y=438
  //   "Domestic License No"  dots from x=214; value at x=225, y=404
  p1.drawText(formatDate(application.expiryDate), { x: 175, y: 472, size: 12, font: bold, color: black });
  p1.drawText(formatDate(application.issueDate),  { x: 182, y: 438, size: 12, font: bold, color: black });
  p1.drawText(application.licenseNumber || '',    { x: 265, y: 404, size: 12, font: bold, color: black });

  // NOTE: Template already has DIA signature embedded — do NOT draw sigImg again.

  // ── PAGE 4 · PARTICULAR CONCERNING THE DRIVER (English) ─────────────────────
  const p4 = pages[3];

  val(p4, 'Name: ',              application.fullName,         751);
  val(p4, 'Relation Name: ',     application.parentName || '', 727);
  val(p4, 'Place of Birth: ',    application.country,          702);
  val(p4, 'Date of Birth: ',     formatDate(application.dob),  678);

  // Address may wrap — split across two lines
  const addrLabelEn  = 'Permanent place of residence: ';
  const addrLabelEnW = reg.widthOfTextAtSize(addrLabelEn, 15);
  const addrMaxW     = W - MARGIN - addrLabelEnW - 25;
  const addrEn       = wrapText(application.address || '', addrMaxW, bold, 10);
  p4.drawText(addrEn[0] || '', { x: MARGIN + addrLabelEnW + 25, y: 653, size: 10, font: bold, color: black });
  if (addrEn[1]) {
    p4.drawText(addrEn[1],     { x: MARGIN + addrLabelEnW + 25, y: 637, size: 10, font: bold, color: black });
  }

  // ── PAGE 5 · VEHICLE CATEGORIES + PHOTO (English) ───────────────────────────
  // Photo box in template (from form XObject analysis): x=308, y=505, size=179×179 (square)
  const p5 = pages[4];
  if (profileImg) {
    p5.drawImage(profileImg, { x: 308, y: 505, width: 179, height: 179 });
  }
  if (stampImg) {
    p5.drawImage(stampImg, { x: 308, y: 505, width: 85, height: 85, opacity: 0.65 });
  }

  // ── PAGE 6 · INDICATIONS RELATIVES AU CONDUCTEUR (French) ───────────────────
  const p6 = pages[5];

  val(p6, 'Nom: ',               application.fullName,         742);
  val(p6, 'Prenoms: ',           '',                           718);
  val(p6, 'Lieu de naissance: ', application.country,          693);
  val(p6, 'Date de naissance: ', formatDate(application.dob),  669);

  const addrLabelFr  = 'Domicile: ';
  const addrLabelFrW = reg.widthOfTextAtSize(addrLabelFr, 15);
  const addrFr       = wrapText(application.address || '', W - MARGIN - addrLabelFrW - 25, bold, 10);
  p6.drawText(addrFr[0] || '', { x: MARGIN + addrLabelFrW + 25, y: 644, size: 10, font: bold, color: black });
  if (addrFr[1]) {
    p6.drawText(addrFr[1],     { x: MARGIN + addrLabelFrW + 25, y: 628, size: 10, font: bold, color: black });
  }

  // ── PAGE 7 · VEHICLE CATEGORIES + PHOTO (French) ────────────────────────────
  const p7 = pages[6];
  if (profileImg) {
    p7.drawImage(profileImg, { x: 308, y: 505, width: 179, height: 179 });
  }
  if (stampImg) {
    p7.drawImage(stampImg, { x: 308, y: 505, width: 85, height: 85, opacity: 0.65 });
  }

  // ── PAGE 11 · BACK COVER ─────────────────────────────────────────────────────
  const p11 = pages[10];
  if (qrImg) {
    p11.drawImage(qrImg, { x: (W - 110) / 2, y: 65, width: 110, height: 110 });
  }

  // IDP number footer on pages 2-10 (cover has its own prominent field, skip it)
  pages.slice(1, 10).forEach(p => drawBottomNo(p, reg, application.idpNumber));

  // For the back cover (page 11), draw it further to the right to avoid overlapping "Instant IDP Verification"
  p11.drawText(application.idpNumber, { x: 410, y: 45, size: 9, font: reg, color: rgb(0, 0, 0) });

  return await pdfDoc.save();
}

const dummyRazorpay = {} as any;
export default dummyRazorpay;
