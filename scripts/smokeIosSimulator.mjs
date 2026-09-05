import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { setTimeout } from 'node:timers/promises';

if (process.platform !== 'darwin' || process.env.VITE_USE_FIREBASE_EMULATORS !== 'true') {
  throw new Error('This smoke test requires macOS and the demo QA build.');
}
const run = args => execFileSync('xcrun', args, { encoding: 'utf8', timeout: 180_000, maxBuffer: 10 * 1024 * 1024 });
const devices = JSON.parse(run(['simctl', 'list', 'devices', 'available', '--json'])).devices;
const device = Object.values(devices).flat().find(item => item.name.startsWith('iPhone'));
if (!device) throw new Error('No available iPhone simulator. Install an iOS simulator runtime in Xcode.');
await mkdir('.runtime/ios-smoke', { recursive: true });
try {
  if (device.state !== 'Booted') run(['simctl', 'boot', device.udid]);
  run(['simctl', 'bootstatus', device.udid, '-b']);
  run(['simctl', 'install', device.udid, '.runtime/ios-debug/Build/Products/Debug-iphonesimulator/App.app']);
  const launch = run(['simctl', 'launch', '--terminate-running-process', device.udid, 'com.flexoramind.life']);
  let recognized = '';
  let screenReady = false;
  for (let attempt = 0; attempt < 6; attempt++) {
    await setTimeout(5_000);
    run(['simctl', 'io', device.udid, 'screenshot', '.runtime/ios-smoke/startup.png']);
    recognized = execFileSync('swift', ['scripts/recognizeScreenshot.swift', '.runtime/ios-smoke/startup.png'], { encoding: 'utf8', timeout: 60000 });
    if (/entrar|criar conta/i.test(recognized) && !/carregando/i.test(recognized)) { screenReady = true; break; }
  }
  const processes = run(['simctl', 'spawn', device.udid, 'launchctl', 'list']);
  const alive = processes.split('\n').some(line => /^\d+\s/.test(line) && line.includes('com.flexoramind.life'));
  await writeFile('.runtime/ios-smoke/result.json', JSON.stringify({ device: device.name, launch: launch.trim(), alive, screenReady, recognized, scope: 'signed-out startup; demo Firebase; no Google login or real payments' }, null, 2));
  if (!alive) throw new Error('The iOS app exited during startup; inspect simulator diagnostics.');
  if (!screenReady) throw new Error('The sign-in screen did not render. A live process/loading screen is not sufficient.');
  console.log('iOS simulator sign-in screen rendered; screenshot and scope are recorded in artifacts.');
} finally {
  try { run(['simctl', 'shutdown', device.udid]); } catch { /* Preserve the original test failure. */ }
}
