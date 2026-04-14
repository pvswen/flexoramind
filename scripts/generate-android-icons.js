/**
 * Generates Android launcher icons from public/logo.svg using sharp.
 * Run: node scripts/generate-android-icons.js
 */

const sharp = require('sharp');
const path  = require('path');
const fs    = require('fs');

const SRC   = path.resolve(__dirname, '../public/logo.svg');
const RES   = path.resolve(__dirname, '../android/app/src/main/res');

// Android mipmap densities + sizes (px)
const DENSITIES = [
  { dir: 'mipmap-mdpi',    size: 48  },
  { dir: 'mipmap-hdpi',    size: 72  },
  { dir: 'mipmap-xhdpi',   size: 96  },
  { dir: 'mipmap-xxhdpi',  size: 144 },
  { dir: 'mipmap-xxxhdpi', size: 192 },
];

async function generate() {
  const svgBuffer = fs.readFileSync(SRC);

  for (const { dir, size } of DENSITIES) {
    const outDir = path.join(RES, dir);
    fs.mkdirSync(outDir, { recursive: true });

    // Square icon
    await sharp(svgBuffer)
      .resize(size, size)
      .png()
      .toFile(path.join(outDir, 'ic_launcher.png'));

    // Round icon — same image (no adaptive clipping)
    await sharp(svgBuffer)
      .resize(size, size)
      .png()
      .toFile(path.join(outDir, 'ic_launcher_round.png'));

    console.log(`✓ ${dir} (${size}x${size})`);
  }

  // Remove adaptive icon XMLs from mipmap-anydpi-v26 if present
  const anydpiDir = path.join(RES, 'mipmap-anydpi-v26');
  if (fs.existsSync(anydpiDir)) {
    fs.rmSync(anydpiDir, { recursive: true, force: true });
    console.log('✓ mipmap-anydpi-v26 removido (sem ícones adaptativos)');
  }

  console.log('\nÍcones gerados. Rebuilde o APK.');
}

generate().catch(err => { console.error(err); process.exit(1); });
