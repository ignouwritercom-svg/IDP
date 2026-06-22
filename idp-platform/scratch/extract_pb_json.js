const fs = require('fs');
const pbPath = 'C:\\Users\\ASUS\\.gemini\\antigravity\\conversations\\0276919f-d1ac-4ce9-8f50-a0879cb78cf5.pb';
const buf = fs.readFileSync(pbPath);
console.log('Size:', buf.length);
console.log('First 20 bytes (hex):', buf.slice(0, 20).toString('hex'));
console.log('First 20 bytes (latin1):', JSON.stringify(buf.slice(0, 20).toString('latin1')));
