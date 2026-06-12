import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import fs from 'fs';
import path from 'path';

async function main() {
  const bookletBytes = fs.readFileSync(path.join(process.cwd(), 'booklet-template-blank.pdf'));
  const pdfDoc = await PDFDocument.load(bookletBytes);
  const pages = pdfDoc.getPages();
  const p5 = pages[4]; // Page 5
  
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  
  // Draw vertical grid lines from x=20 to x=300
  for (let x = 20; x <= 300; x += 10) {
    const isMajor = x % 50 === 0;
    p5.drawLine({
      start: { x, y: 400 },
      end: { x, y: 750 },
      thickness: isMajor ? 1 : 0.5,
      color: isMajor ? rgb(1, 0, 0) : rgb(0.7, 0.7, 0.7),
    });
    
    if (x % 20 === 0) {
      p5.drawText(x.toString(), {
        x: x - 5,
        y: 390,
        size: 6,
        font,
        color: rgb(1, 0, 0),
      });
    }
  }
  
  // Draw horizontal grid lines from y=400 to y=750
  for (let y = 400; y <= 750; y += 10) {
    const isMajor = y % 50 === 0;
    p5.drawLine({
      start: { x: 20, y },
      end: { x: 300, y },
      thickness: isMajor ? 1 : 0.5,
      color: isMajor ? rgb(0, 0, 1) : rgb(0.7, 0.7, 0.7),
    });
    
    if (y % 20 === 0) {
      p5.drawText(y.toString(), {
        x: 5,
        y: y - 2,
        size: 6,
        font,
        color: rgb(0, 0, 1),
      });
    }
  }
  
  const modifiedBytes = await pdfDoc.save();
  fs.writeFileSync('test-booklet.pdf', modifiedBytes);
  console.log('Grid Booklet written to test-booklet.pdf');
}

main().catch(console.error);
