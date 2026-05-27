const { PDFDocument } = require('pdf-lib');
const fs = require('fs');
const path = require('path');

async function main() {
  const filePath = path.join('e:', 'IDP', 'reference', 'pdfs', 'sample-card-filled.pdf');
  const buffer = fs.readFileSync(filePath);
  const pdfDoc = await PDFDocument.load(buffer);
  console.log('Pages count:', pdfDoc.getPageCount());
  
  for (let i = 0; i < pdfDoc.getPageCount(); i++) {
    const page = pdfDoc.getPage(i);
    const { width, height } = page.getSize();
    console.log(`Page ${i + 1} size: ${width}x${height}`);
  }
}

main().catch(console.error);
