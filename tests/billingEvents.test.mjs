import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
if (!process.env.FIRESTORE_EMULATOR_HOST) throw new Error('Emulator required');
process.env.GCLOUD_PROJECT = 'demo-flexoramind';
const { db } = await import('../functions/lib/admin.js');
const { claimBillingEvent, markBillingEventProcessed, markBillingEventFailed } = await import('../functions/lib/billingEvents.js');
after(async () => { await db.terminate(); });

test('concurrent webhook delivery has one owner and completed events are idempotent', async () => {
  const id = randomUUID();
  const claims = await Promise.all([claimBillingEvent('stripe', id, 'invoice.paid'), claimBillingEvent('stripe', id, 'invoice.paid')]);
  assert.deepEqual(claims.map(claim => claim.disposition).sort(), ['busy', 'claim']);
  const owner = claims.find(claim => claim.disposition === 'claim');
  await markBillingEventProcessed('stripe', id, owner.token);
  assert.equal((await claimBillingEvent('stripe', id, 'invoice.paid')).disposition, 'processed');
});

test('failed and expired leases are retryable; a stale worker cannot complete the new lease', async () => {
  const id = randomUUID();
  const first = await claimBillingEvent('stripe', id, 'customer.subscription.deleted');
  await markBillingEventFailed('stripe', id, first.token);
  const second = await claimBillingEvent('stripe', id, 'customer.subscription.deleted');
  assert.equal(second.disposition, 'claim');
  await db.doc(`billingEvents/stripe_${id}`).update({ leaseUntil: new Date(Date.now() - 1) });
  const third = await claimBillingEvent('stripe', id, 'customer.subscription.deleted');
  assert.equal(third.disposition, 'claim');
  await assert.rejects(markBillingEventProcessed('stripe', id, second.token), /lease lost/);
  await markBillingEventProcessed('stripe', id, third.token);
  assert.equal((await db.doc(`billingEvents/stripe_${id}`).get()).get('attempts'), 3);
});
