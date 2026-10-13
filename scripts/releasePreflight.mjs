import { readFile } from 'node:fs/promises';
import { loadEnv } from 'vite';
import { parse } from 'dotenv';

const args = process.argv.slice(2);
const project = args[args.indexOf('--project') + 1];
if (!args.includes('--project') || !/^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(project || '') || project.startsWith('demo-')) {
  throw new Error('Usage: node scripts/releasePreflight.mjs --project YOUR_FIREBASE_PROJECT [--ios] [--android]');
}
const issues = [];
const web = loadEnv('production', process.cwd(), 'VITE_');
async function optionalEnv(path) {
  try { return parse(await readFile(path, 'utf8')); }
  catch (error) { if (error.code === 'ENOENT') return {}; throw error; }
}
const backend = { ...await optionalEnv('functions/.env'), ...await optionalEnv(`functions/.env.${project}`), ...process.env };
const required = ['FIREBASE_API_KEY', 'FIREBASE_AUTH_DOMAIN', 'FIREBASE_PROJECT_ID', 'FIREBASE_STORAGE_BUCKET', 'FIREBASE_MESSAGING_SENDER_ID', 'FIREBASE_APP_ID', 'APP_BASE_URL', 'STRIPE_PRICE_PRO_MONTHLY', 'STRIPE_PRICE_PRO_YEARLY'];
for (const key of required) if (!web[`VITE_${key}`]?.trim()) issues.push(`Missing VITE_${key}`);
if (web.VITE_USE_FIREBASE_EMULATORS === 'true') issues.push('Emulators are enabled in the production build environment.');
if (web.VITE_TEMPORARY_FULL_ACCESS === 'true') issues.push('VITE_TEMPORARY_FULL_ACCESS libera tudo sem cobrança; desligue no build de produção.');
if (web.VITE_FIREBASE_PROJECT_ID !== project) issues.push('Web Firebase project does not match --project.');
if (web.VITE_FIREBASE_DATABASE_ID && web.VITE_FIREBASE_DATABASE_ID !== '(default)') issues.push('Backend and rules require Firestore database (default).');
if (Object.keys(web).some(key => /SECRET|PRIVATE_KEY|SERVICE_ACCOUNT/i.test(key) && web[key])) issues.push('A server secret is exposed through a VITE_ variable.');
for (const suffix of ['MONTHLY', 'YEARLY']) {
  const key = `STRIPE_PRICE_PRO_${suffix}`;
  if (!/^price_[a-zA-Z0-9]+$/.test(web[`VITE_${key}`] || '')) issues.push(`Invalid VITE_${key}`);
  if (backend[key] !== web[`VITE_${key}`]) issues.push(`Frontend/backend ${key} mismatch or missing backend parameter.`);
}
try {
  const publicUrl = new URL(web.VITE_APP_BASE_URL);
  const backendUrl = new URL(backend.APP_BASE_URL);
  if (publicUrl.protocol !== 'https:' || publicUrl.username || publicUrl.password || ['localhost', '127.0.0.1'].includes(publicUrl.hostname)) throw new Error();
  if (publicUrl.origin !== backendUrl.origin || backendUrl.protocol !== 'https:') throw new Error();
} catch { issues.push('APP_BASE_URL must be a public HTTPS URL with the same origin in frontend and Functions.'); }
if (args.includes('--ios')) {
  try {
    const plist = await readFile('ios/App/App/GoogleService-Info.plist', 'utf8');
    const value = key => plist.match(new RegExp(`<key>${key}</key>\\s*<string>([^<]+)</string>`))?.[1];
    if (value('PROJECT_ID') !== project || value('BUNDLE_ID') !== 'com.flexoramind.life' || !value('REVERSED_CLIENT_ID')) issues.push('iOS Firebase project, bundle or Google client configuration is invalid.');
  } catch { issues.push('Missing or unreadable ios/App/App/GoogleService-Info.plist.'); }
}
if (args.includes('--android')) {
  try {
    const native = JSON.parse(await readFile('android/app/google-services.json', 'utf8'));
    if (native.project_info?.project_id !== project || !native.client?.some(client => client.client_info?.android_client_info?.package_name === 'com.flexoramind.life')) issues.push('Android Firebase project/package does not match this release.');
  } catch { issues.push('Missing or invalid android/app/google-services.json.'); }
  try { await readFile('android/keystore.properties'); }
  catch { if (!['KEYSTORE_FILE', 'STORE_PASSWORD', 'KEY_ALIAS', 'KEY_PASSWORD'].every(key => process.env[key])) issues.push('Android release signing is not configured.'); }
}
console.log(JSON.stringify({ project, localConfigurationReady: issues.length === 0, issues, scope: 'Local configuration only. Remote secrets, Stripe price availability, deploy permissions, backup and signed/device acceptance must also be verified.' }, null, 2));
if (issues.length) process.exitCode = 1;
