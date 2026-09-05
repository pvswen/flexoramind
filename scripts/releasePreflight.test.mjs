import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

test('release preflight accepts aligned config and rejects unsafe release inputs without exposing values', async () => {
  const cwd = await mkdtemp(join(tmpdir(), 'flexoramind-preflight-'));
  const script = fileURLToPath(new URL('./releasePreflight.mjs', import.meta.url));
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^(VITE_|STRIPE_|APP_BASE_URL)/.test(name)));
  const valid = { ...env, VITE_FIREBASE_API_KEY: 'test-fixture', VITE_FIREBASE_AUTH_DOMAIN: 'release-check.firebaseapp.com', VITE_FIREBASE_PROJECT_ID: 'release-check', VITE_FIREBASE_STORAGE_BUCKET: 'release-check.firebasestorage.app', VITE_FIREBASE_MESSAGING_SENDER_ID: '123456789', VITE_FIREBASE_APP_ID: '1:123456789:web:demo', VITE_APP_BASE_URL: 'https://release-check.web.app', APP_BASE_URL: 'https://release-check.web.app', VITE_STRIPE_PRICE_PRO_MONTHLY: 'price_month', STRIPE_PRICE_PRO_MONTHLY: 'price_month', VITE_STRIPE_PRICE_PRO_YEARLY: 'price_year', STRIPE_PRICE_PRO_YEARLY: 'price_year', VITE_USE_FIREBASE_EMULATORS: 'false' };
  const cases = [
    [{}, 0],
    [{ VITE_USE_FIREBASE_EMULATORS: 'true' }, 1],
    [{ VITE_FIREBASE_PROJECT_ID: 'other-project' }, 1],
    [{ VITE_STRIPE_SECRET_KEY: 'do-not-print-this-value' }, 1],
    [{ STRIPE_PRICE_PRO_MONTHLY: 'price_other' }, 1],
    [{ APP_BASE_URL: 'https://another-host.invalid' }, 1],
    [{ VITE_FIREBASE_API_KEY: '' }, 1],
  ];
  try {
    for (const [overrides, status] of cases) {
      const result = spawnSync(process.execPath, [script, '--project', 'release-check'], { env: { ...valid, ...overrides }, cwd, encoding: 'utf8', timeout: 10000 });
      assert.equal(result.status, status, result.stdout + result.stderr);
      assert.equal(JSON.parse(result.stdout).localConfigurationReady, status === 0);
      assert.ok(!(result.stdout + result.stderr).includes('do-not-print-this-value'));
    }
  } finally { await rm(cwd, { recursive: true, force: true }); }
});
