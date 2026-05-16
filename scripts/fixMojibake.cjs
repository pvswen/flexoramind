const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const TARGETS = [
  'src',
  'functions/src',
  'docs',
  'README.md',
  'CHANGELOG.md',
  'firestore.rules',
  'storage.rules',
  'vite.config.ts',
];
const TEXT_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx', '.cjs', '.mjs', '.css', '.md', '.json', '.html', '.rules']);
const MOJIBAKE_MARKERS = /(Ã|Â|â|Æ|ƒ|�)/;
const BAD_CHARS = /(Ã|Â|â|Æ|ƒ|�)/g;

function score(value) {
  return (value.match(BAD_CHARS) || []).length;
}

function latin1ToUtf8(value) {
  return Buffer.from(value, 'latin1').toString('utf8');
}

function normalizeResidual(value) {
  return value
    .replace(/â€™/g, "'")
    .replace(/â€˜/g, "'")
    .replace(/â€œ/g, '"')
    .replace(/â€\x9d/g, '"')
    .replace(/â€\u009d/g, '"')
    .replace(/â€"/g, '"')
    .replace(/â€“/g, '-')
    .replace(/â€”/g, '-')
    .replace(/â€¦/g, '...')
    .replace(/â€¢/g, '-')
    .replace(/â†’/g, '->')
    .replace(/âœ¨/g, '✦')
    .replace(/âœ¦/g, '✦')
    .replace(/âœ“/g, '✓')
    .replace(/â”€/g, '-')
    .replace(/Â /g, ' ')
    .replace(/Â /g, ' ');
}

function fixMojibake(value) {
  if (!value || !MOJIBAKE_MARKERS.test(value)) return value;

  let best = value;
  let bestScore = score(value);
  let candidate = value;

  for (let i = 0; i < 3; i += 1) {
    candidate = normalizeResidual(latin1ToUtf8(candidate));
    const nextScore = score(candidate);
    if (nextScore < bestScore) {
      best = candidate;
      bestScore = nextScore;
    }
    if (nextScore === 0) break;
  }

  return normalizeResidual(best);
}

function walk(target) {
  const absolute = path.join(ROOT, target);
  if (!fs.existsSync(absolute)) return [];
  const stat = fs.statSync(absolute);
  if (stat.isFile()) return [absolute];
  return fs.readdirSync(absolute, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === 'build') return [];
    const child = path.join(absolute, entry.name);
    if (entry.isDirectory()) return walk(path.relative(ROOT, child));
    return [child];
  });
}

let changed = 0;
for (const file of TARGETS.flatMap(walk)) {
  const ext = path.extname(file);
  if (!TEXT_EXTENSIONS.has(ext)) continue;
  const before = fs.readFileSync(file, 'utf8');
  const after = fixMojibake(before);
  if (after !== before) {
    fs.writeFileSync(file, after, 'utf8');
    changed += 1;
  }
}

console.log(`Mojibake corrigido em ${changed} arquivo(s).`);
