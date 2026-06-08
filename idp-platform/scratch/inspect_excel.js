const XLSX = require('xlsx');
const path = require('path');

const filePath = path.join(__dirname, '..', 'reference', 'content', 'DIA Master AllPages 575.xlsx');
console.log('Loading workbook:', filePath);
const workbook = XLSX.readFile(filePath);

console.log('Sheet names:', workbook.SheetNames);
const firstSheetName = workbook.SheetNames[0];
const sheet = workbook.Sheets[firstSheetName];
const rows = XLSX.utils.sheet_to_json(sheet);

console.log('Total rows:', rows.length);
if (rows.length > 0) {
  console.log('First row keys/headers:');
  console.log(Object.keys(rows[0]));
  console.log('Sample row data:');
  console.log(rows[0]);
}
