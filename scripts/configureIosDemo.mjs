import { copyFile, access } from 'node:fs/promises';

// Never substitute a real Firebase registration with demo values.
if (process.env.VITE_USE_FIREBASE_EMULATORS !== 'true') {
  throw new Error('Demo iOS configuration requires VITE_USE_FIREBASE_EMULATORS=true.');
}
const destination = 'ios/App/App/GoogleService-Info.plist';
let exists = false;
try { await access(destination); exists = true; } catch (error) { if (error.code !== 'ENOENT') throw error; }
if (exists) throw new Error('An iOS Firebase configuration already exists; refusing to overwrite it.');
await copyFile('tests/fixtures/demo-GoogleService-Info.plist', destination);
console.log('Installed demo-only iOS Firebase configuration. Not valid for Google login or production.');
