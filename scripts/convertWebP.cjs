const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const THEMES_DIR = path.join(__dirname, '..', 'public', 'themes');

async function convert() {
  const files = fs.readdirSync(THEMES_DIR).filter(f => f.endsWith('.png'));
  let totalBefore = 0;
  let totalAfter = 0;

  for (const file of files) {
    const srcPath = path.join(THEMES_DIR, file);
    const destPath = srcPath.replace(/\.png$/, '.webp');
    const sizeBefore = fs.statSync(srcPath).size;
    await sharp(srcPath).webp({ quality: 85 }).toFile(destPath);
    const sizeAfter = fs.statSync(destPath).size;
    totalBefore += sizeBefore;
    totalAfter += sizeAfter;
    const pct = (((sizeBefore - sizeAfter) / sizeBefore) * 100).toFixed(1);
    console.log(`${file} → ${file.replace('.png', '.webp')}  ${(sizeBefore/1024).toFixed(0)}KB → ${(sizeAfter/1024).toFixed(0)}KB  (-${pct}%)`);
  }

  console.log(`\nTotal: ${(totalBefore/1024/1024).toFixed(2)}MB → ${(totalAfter/1024/1024).toFixed(2)}MB  (-${(((totalBefore-totalAfter)/totalBefore)*100).toFixed(1)}%)`);
}

convert().catch(console.error);
