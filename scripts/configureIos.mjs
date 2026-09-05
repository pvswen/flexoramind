import { readFile, writeFile } from 'node:fs/promises';
const file = 'ios/App/App/GoogleService-Info.plist';
let source;
try { source = await readFile(file, 'utf8'); }
catch {
  if (process.argv.includes('--require-firebase')) throw new Error(`Missing ${file}: obtain it for com.flexoramind.life from Firebase.`);
  console.log('iOS generated. Google Sign-In requires the Firebase iOS configuration before running on a device.');
  process.exit(0);
}
const value = key => source.match(new RegExp(`<key>${key}</key>\\s*<string>([^<]+)</string>`))?.[1];
const reversed = value('REVERSED_CLIENT_ID');
if (!reversed || !/^[a-zA-Z0-9.-]+$/.test(reversed) || value('BUNDLE_ID') !== 'com.flexoramind.life') throw new Error('Invalid Firebase iOS bundle/client configuration');
const filePath = 'ios/App/App.xcodeproj/project.pbxproj';
let project = await readFile(filePath, 'utf8');
project = project.replace(/\s*GOOGLE_REVERSED_CLIENT_ID = [^;]+;/g, '');
project = project.replace(/PRODUCT_BUNDLE_IDENTIFIER = com.flexoramind.life;/g, `PRODUCT_BUNDLE_IDENTIFIER = com.flexoramind.life;\n\t\t\t\tGOOGLE_REVERSED_CLIENT_ID = ${reversed};`);
await writeFile(filePath, project);
console.log('Firebase iOS URL scheme configured.');
