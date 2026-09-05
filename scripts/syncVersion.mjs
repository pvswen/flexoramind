import { readFile, writeFile } from 'node:fs/promises';
const check = process.argv.includes('--check');
const pkg = JSON.parse(await readFile('package.json', 'utf8'));
if (!/^\d+\.\d+\.\d+$/.test(pkg.version) || !Number.isInteger(pkg.buildNumber) || pkg.buildNumber < 59) throw new Error('Invalid release version');
const changes = [
  ['public/sw.js', source => source.replace(/const CACHE_NAME = '[^']+';/, `const CACHE_NAME = 'flexoramind-pwa-${pkg.version}-${pkg.buildNumber}';`)],
  ['ios/App/App.xcodeproj/project.pbxproj', source => source.replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${pkg.version};`).replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${pkg.buildNumber};`)],
  ['ios/App/CapApp-SPM/Package.swift', source => source.replaceAll('\\', '/')],
  ['package-lock.json', source => {
    const lock = JSON.parse(source);
    if (lock.name === pkg.name && lock.version === pkg.version && lock.packages[''].name === pkg.name && lock.packages[''].version === pkg.version) return source;
    lock.name = pkg.name; lock.version = pkg.version;
    lock.packages[''].name = pkg.name; lock.packages[''].version = pkg.version;
    return JSON.stringify(lock, null, 2) + '\n';
  }],
];
let mismatch = false;
for (const [file, transform] of changes) {
  const source = await readFile(file, 'utf8');
  const next = transform(source);
  if (source === next) continue;
  if (check) { console.error(`Out of sync: ${file}`); mismatch = true; }
  else await writeFile(file, next);
}
if (mismatch) process.exitCode = 1;
