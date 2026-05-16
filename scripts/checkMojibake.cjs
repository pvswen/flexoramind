const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const TARGETS = ['src', 'functions/src', 'docs', 'README.md', 'CHANGELOG.md'];
const TEXT_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx', '.cjs', '.mjs', '.css', '.md', '.json', '.html']);
const MARKERS = /(Ã[\u0080-\u00bfA-Za-z]|Â[\s\u00a0·]|�|â[€œ€™“”•…–—†])/;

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

const failures = [];
for (const file of TARGETS.flatMap(walk)) {
  if (!TEXT_EXTENSIONS.has(path.extname(file))) continue;
  const text = fs.readFileSync(file, 'utf8');
  const lines = text.split(/\r?\n/);
  lines.forEach((line, index) => {
    if (MARKERS.test(line)) {
      failures.push(`${path.relative(ROOT, file)}:${index + 1}: ${line.trim().slice(0, 160)}`);
    }
  });
}

if (failures.length) {
  console.error(`Mojibake encontrado em ${failures.length} linha(s):`);
  console.error(failures.slice(0, 80).join('\n'));
  process.exit(1);
}

console.log('Nenhum mojibake encontrado.');
