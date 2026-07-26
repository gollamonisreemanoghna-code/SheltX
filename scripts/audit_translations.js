const fs = require('fs');
const path = require('path');

// Dynamically import or parse translations.ts
const tsContent = fs.readFileSync(path.join(__dirname, '../src/data/translations.ts'), 'utf8');

// Match keys in TRANSLATIONS object
const langRegex = /^\s*([a-z]{2}):\s*\{/gm;
let match;
const languagesFound = [];
while ((match = langRegex.exec(tsContent)) !== null) {
  languagesFound.push(match[1]);
}

console.log('Languages found in translations.ts:', languagesFound);
