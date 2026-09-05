import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hasRecentAuthentication, runAccountDeletion } from '../lib/accountDeletionCore.js';
import { providerPlan, billingEventDisposition, billingReturnUrl } from '../lib/billingPolicy.js';

test('recent authentication rejects expired, absent and future tokens', () => {
  const now = 1_000_000;
  assert.equal(hasRecentAuthentication(1000, now), true);
  for (const value of [undefined, 100, 2000, '1000', NaN]) assert.equal(hasRecentAuthentication(value, now), false);
});
test('deletion cancels billing before data and removes identity last', async () => {
  const calls = [];
  const steps = Object.fromEntries(['cancelBilling', 'deleteFiles', 'deleteDocuments', 'deleteIdentity'].map(name => [name, async () => { calls.push(name); }]));
  await runAccountDeletion(steps);
  assert.deepEqual(calls, ['cancelBilling', 'deleteFiles', 'deleteDocuments', 'deleteIdentity']);
  calls.length = 0;
  await assert.rejects(runAccountDeletion({ ...steps, cancelBilling: async () => { throw new Error('retry'); } }));
  assert.deepEqual(calls, []);
});
test('an interrupted cleanup can be retried', async () => {
  const calls = [];
  let fail = true;
  const steps = {
    cancelBilling: async () => calls.push('billing'),
    deleteFiles: async () => { if (fail) throw new Error('network'); calls.push('files'); },
    deleteDocuments: async () => calls.push('documents'),
    deleteIdentity: async () => calls.push('identity'),
  };
  await assert.rejects(runAccountDeletion(steps));
  fail = false;
  await runAccountDeletion(steps);
  assert.deepEqual(calls, ['billing', 'billing', 'files', 'documents', 'identity']);
});
test('billing leases retry abandoned work and distinguish busy from completed', () => {
  assert.equal(billingEventDisposition('processed', 0, 1000), 'processed');
  assert.equal(billingEventDisposition('processing', 2000, 1000), 'busy');
  assert.equal(billingEventDisposition('processing', 999, 1000), 'claim');
  assert.equal(billingEventDisposition('failed', 0, 1000), 'claim');
  for (const status of ['past_due', 'incomplete', 'canceled', 'unpaid']) assert.equal(providerPlan(status), 'free');
  assert.equal(providerPlan('active'), 'pro');
  assert.equal(providerPlan('trialing'), 'pro');
});

test('billing redirects accept only the configured public origin', () => {
  const base = 'https://example.com/app';
  assert.equal(billingReturnUrl('https://example.com/app?billing=success', base), 'https://example.com/app?billing=success');
  assert.equal(billingReturnUrl(undefined, base), base);
  for (const url of ['https://attacker.test', 'javascript:alert(1)', 'capacitor://localhost', 'https://example.com.attacker.test', 'https://user:pass@example.com']) {
    assert.throws(() => billingReturnUrl(url, base));
  }
});
