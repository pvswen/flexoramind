const fs = require('fs');
const data = fs.readFileSync('src/data/exercises.ts', 'utf8');
const ids = data.match(/"id":\s*"([^"]+)"/g).map(m => m.match(/"id":\s*"([^"]+)"/)[1]);
fs.writeFileSync('scratch/catalog_ids.txt', ids.join('\n'));
console.log(`Saved ${ids.length} IDs to scratch/catalog_ids.txt`);
