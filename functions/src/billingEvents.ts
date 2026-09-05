import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { randomUUID } from 'node:crypto';
import { db } from './admin.js';
import { billingEventDisposition } from './billingPolicy.js';
type BillingProviderName = 'stripe';
function billingEventRef(provider: BillingProviderName, eventId: string) { return db.doc(`billingEvents/${provider}_${eventId}`); }

export async function claimBillingEvent(provider: BillingProviderName, eventId: string, type: string) {
  const ref = billingEventRef(provider, eventId);
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const lease = snap.get('leaseUntil');
    const disposition = billingEventDisposition(snap.get('status'), lease instanceof Timestamp ? lease.toMillis() : 0, Date.now());
    if (disposition !== 'claim') return { disposition, token: '' };
    const token = randomUUID();

    tx.set(ref, {
      provider,
      providerEventId: eventId,
      type,
      status: 'processing',
      token,
      leaseUntil: Timestamp.fromMillis(Date.now() + 3 * 60_000),
      attempts: (Number(snap.get('attempts')) || 0) + 1,
      processingStartedAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    }, { merge: true });

    return { disposition, token };
  });
}

export async function finishBillingEvent(provider: BillingProviderName, eventId: string, token: string, data: Record<string, unknown>) {
  const ref = billingEventRef(provider, eventId);
  await db.runTransaction(async tx => {
    const snapshot = await tx.get(ref);
    if (snapshot.get('token') !== token) throw new Error('Billing lease lost');
    tx.update(ref, { ...data, token: FieldValue.delete(), leaseUntil: FieldValue.delete() });
  });
}

export async function markBillingEventProcessed(provider: BillingProviderName, eventId: string, token: string) {
  await finishBillingEvent(provider, eventId, token, {
    status: 'processed',
    processedAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
    lastError: FieldValue.delete(),
  });
}

export async function markBillingEventFailed(provider: BillingProviderName, eventId: string, token: string) {
  await finishBillingEvent(provider, eventId, token, {
    status: 'failed',
    lastError: 'processing-failed',
    failedAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });
}
