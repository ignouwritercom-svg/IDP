const XLSX = require('xlsx');
const path = require('path');

const filePath = path.join(__dirname, '..', 'reference', 'content', 'DIA Master AllPages 575.xlsx');
const workbook = XLSX.readFile(filePath);
const sheet = workbook.Sheets[workbook.SheetNames[0]];
const rows = XLSX.utils.sheet_to_json(sheet);

const statuses = {};
rows.forEach(r => {
  const status = r['Status'] || 'missing';
  statuses[status] = (statuses[status] || 0) + 1;
});
console.log('Unique status values and counts:');
console.log(statuses);

const validRowsCount = rows.filter(r => r['Page URL Slug'] && String(r['Page URL Slug']).startsWith('/')).length;
console.log('Total rows with a page URL slug starting with /:', validRowsCount);
