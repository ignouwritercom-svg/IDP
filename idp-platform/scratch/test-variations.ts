import { PDFDocument, rgb } from 'pdf-lib';
import fs from 'fs';
import path from 'path';

async function loadAsset(filename: string): Promise<Buffer> {
  return fs.readFileSync(path.join(process.cwd(), 'public', 'images', filename));
}

async function main() {
  const bookletBytes = fs.readFileSync(path.join(process.cwd(), 'booklet-template-blank.pdf'));
  const pdfDoc = await PDFDocument.load(bookletBytes);
  const pages = pdfDoc.getPages();
  const p5 = pages[4]; // Page 5
  
  const stampBuffer = await loadAsset('dia-stamp.png');
  const stampImg = await pdfDoc.embedPng(stampBuffer);
  
  // Row A: Center X = 130, Size = 120
  p5.drawImage(stampImg, {
    x: 130 - 60,
    y: 650 - 60,
    width: 120,
    height: 120,
    opacity: 0.75,
  });
  
  // Row B: Center X = 130, Size = 130
  p5.drawImage(stampImg, {
    x: 130 - 65,
    y: 590 - 65,
    width: 130,
    height: 130,
    opacity: 0.75,
  });
  
  // Row C: Center X = 135, Size = 120
  p5.drawImage(stampImg, {
    x: 135 - 60,
    y: 530 - 60,
    width: 120,
    height: 120,
    opacity: 0.75,
  });
  
  // Row D: Center X = 135, Size = 130
  p5.drawImage(stampImg, {
    x: 135 - 65,
    y: 470 - 65,
    width: 130,
    height: 130,
    opacity: 0.75,
  });
  
  // Row E: Center X = 140, Size = 120
  p5.drawImage(stampImg, {
    x: 140 - 60,
    y: 410 - 60,
    width: 120,
    height: 120,
    opacity: 0.75,
  });

  const modifiedBytes = await pdfDoc.save();
  fs.writeFileSync('test-booklet.pdf', modifiedBytes);
  console.log('Variations Booklet written to test-booklet.pdf');
}

main().catch(console.error);
