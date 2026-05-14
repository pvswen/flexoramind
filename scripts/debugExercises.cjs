const fs = require('fs');
const s = fs.readFileSync('src/data/exercises.ts', 'utf-8');

// Count occurrences of '];'
let count = 0;
let pos = 0;
while (true) {
  const idx = s.indexOf('];', pos);
  if (idx === -1) break;
  console.log(`Found ]; at position ${idx}: ...${JSON.stringify(s.slice(idx-10, idx+5))}...`);
  count++;
  pos = idx + 1;
  if (count > 5) { console.log('stopping at 5'); break; }
}

// Also show first 200 chars
console.log('\nFirst 200 chars:');
console.log(JSON.stringify(s.slice(0, 200)));
