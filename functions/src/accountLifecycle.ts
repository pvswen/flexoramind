import { randomUUID } from 'node:crypto';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { HttpsError, onCall, type CallableRequest } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { defineSecret } from 'firebase-functions/params';
import Stripe from 'stripe';
import { db } from './admin.js';
import { hasRecentAuthentication, runAccountDeletion } from './accountDeletionCore.js';
import { APP_CHECK } from './appCheck.js';

const stripeSecretKey = defineSecret('STRIPE_SECRET_KEY');
const JOB_LEASE_MS = 10 * 60_000;

function requireIdentity(request: CallableRequest, recent = false): string {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Faça login para continuar.');
  if (recent && !hasRecentAuthentication(request.auth.token.auth_time)) {
    throw new HttpsError('failed-precondition', 'Faça login novamente antes de continuar.', { reason: 'requires-recent-login' });
  }
  return request.auth.uid;
}

async function enqueueDeletion(uid: string, scheduled = false): Promise<boolean> {
  return db.runTransaction(async tx => {
    const userRef = db.doc(`users/${uid}`);
    const jobRef = db.doc(`accountDeletionJobs/${uid}`);
    const [user, job] = await Promise.all([tx.get(userRef), tx.get(jobRef)]);
    if (job.exists) return job.get('status') !== 'completed';
    if (user.get('dataMigrationLock')) throw new HttpsError('failed-precondition', 'Aguarde a atualização dos dados e tente novamente.');
    if (scheduled) {
      const due = Date.parse(user.get('scheduledDeletionDate'));
      if (!user.exists || !Number.isFinite(due) || due > Date.now()) return false;
    }
    if (user.exists) tx.update(userRef, { deletionStatus: 'pending' });
    tx.create(jobRef, { status: 'pending', requestedAt: FieldValue.serverTimestamp(), attempts: 0 });
    return true;
  });
}

export async function processAccountDeletion(uid: string): Promise<'completed' | 'pending'> {
  const jobRef = db.doc(`accountDeletionJobs/${uid}`);
  const token = randomUUID();
  const claim = await db.runTransaction(async tx => {
    const job = await tx.get(jobRef);
    if (!job.exists || job.get('status') === 'completed') return 'completed';
    if (job.get('leaseUntil') instanceof Timestamp && job.get('leaseUntil').toMillis() > Date.now()) return 'busy';
    tx.update(jobRef, {
      status: 'processing', token, leaseUntil: Timestamp.fromMillis(Date.now() + JOB_LEASE_MS),
      attempts: FieldValue.increment(1), updatedAt: FieldValue.serverTimestamp(),
    });
    return 'claimed';
  });
  if (claim === 'completed') return 'completed';
  if (claim === 'busy') return 'pending';

  try {
    await runAccountDeletion({
      async cancelBilling() {
        if ((await jobRef.get()).get('billingCanceled') === true) return;
        const billing = await db.doc(`users/${uid}/billing/current`).get();
        const customerId = billing.get('customerId') || billing.get('stripeCustomerId');
        if (typeof customerId !== 'string' || !customerId) return;
        const stripe = new Stripe(stripeSecretKey.value());
        // Iterate every subscription; never erase the mapping while recurring billing remains active.
        let customer: Stripe.Customer | Stripe.DeletedCustomer;
        try { customer = await stripe.customers.retrieve(customerId); }
        catch (error) {
          if (!(error instanceof Stripe.errors.StripeInvalidRequestError) || error.code !== 'resource_missing') throw error;
          await jobRef.update({ billingCanceled: true });
          return;
        }
        if (!customer.deleted) {
          for await (const subscription of stripe.subscriptions.list({ customer: customerId, status: 'all', limit: 100 })) {
            if (!['canceled', 'incomplete_expired'].includes(subscription.status)) await stripe.subscriptions.cancel(subscription.id);
          }
          await stripe.customers.del(customerId);
        }
        await jobRef.update({ billingCanceled: true });
      },
      async deleteFiles() {
        const bucket = getStorage().bucket();
        await bucket.deleteFiles({ prefix: `users/${uid}/` });
        // Legacy avatars are named exactly uid.extension. The dot prevents uid-prefix collisions.
        await bucket.deleteFiles({ prefix: `profile-photos/${uid}.` });
      },
      async deleteDocuments() {
        await db.doc(`clientDiagnosticRates/${uid}`).delete();
        const tickets = await db.collection('supportTickets').where('userId', '==', uid).get();
        for (const ticket of tickets.docs) await ticket.ref.delete();
        await db.recursiveDelete(db.doc(`users/${uid}`));
      },
      async deleteIdentity() {
        try { await getAuth().deleteUser(uid); }
        catch (error) {
          if ((error as { code?: string }).code !== 'auth/user-not-found') throw error;
        }
      },
    });
    await jobRef.update({ status: 'completed', token: FieldValue.delete(), leaseUntil: FieldValue.delete(), completedAt: FieldValue.serverTimestamp() });
    return 'completed';
  } catch (error) {
    await jobRef.update({ status: 'pending', token: FieldValue.delete(), leaseUntil: FieldValue.delete(), updatedAt: FieldValue.serverTimestamp() });
    // Do not log identifiers, billing details or user content.
    console.error('[accountDeletion] retry scheduled', { code: (error as { code?: string }).code || 'unknown' });
    return 'pending';
  }
}

export const deleteAccount = onCall({ ...APP_CHECK, secrets: [stripeSecretKey], timeoutSeconds: 540 }, async request => {
  const uid = requireIdentity(request, true);
  await enqueueDeletion(uid);
  return { status: await processAccountDeletion(uid) };
});

export const deactivateAccount = onCall({ ...APP_CHECK }, async request => {
  const uid = requireIdentity(request, true);
  if (request.data?.days !== 30) throw new HttpsError('invalid-argument', 'O prazo de desativação é de 30 dias.');
  await db.runTransaction(async tx => {
    const ref = db.doc(`users/${uid}`);
    const [user, job] = await Promise.all([tx.get(ref), tx.get(db.doc(`accountDeletionJobs/${uid}`))]);
    if (!user.exists || job.exists || user.get('dataMigrationLock')) throw new HttpsError('failed-precondition', 'Conta indisponível.');
    const until = new Date(Date.now() + 30 * 86_400_000).toISOString();
    tx.update(ref, { deactivatedAt: new Date().toISOString(), deactivatedUntil: until, scheduledDeletionDate: until });
  });
  return { scheduled: true };
});

export const reactivateAccount = onCall({ ...APP_CHECK }, async request => {
  const uid = requireIdentity(request);
  await db.runTransaction(async tx => {
    const ref = db.doc(`users/${uid}`);
    const [user, job] = await Promise.all([tx.get(ref), tx.get(db.doc(`accountDeletionJobs/${uid}`))]);
    if (job.exists) throw new HttpsError('failed-precondition', 'A exclusão da conta já começou.');
    if (user.get('dataMigrationLock')) return;
    if (!user.get('deactivatedUntil')) return;
    // The same session that scheduled deactivation must not immediately undo it.
    if (Number(request.auth?.token.auth_time) * 1000 <= Date.parse(user.get('deactivatedAt') || '1970-01-01')) return;
    if (Date.parse(user.get('scheduledDeletionDate')) <= Date.now()) return;
    tx.update(ref, { deactivatedAt: FieldValue.delete(), deactivatedUntil: FieldValue.delete(), scheduledDeletionDate: FieldValue.delete() });
  });
  return { reactivated: true };
});

export const processScheduledAccountDeletions = onSchedule({ schedule: 'every 60 minutes', secrets: [stripeSecretKey], timeoutSeconds: 540 }, async () => {
  const due = await db.collection('users').where('scheduledDeletionDate', '<=', new Date().toISOString()).limit(20).get();
  for (const user of due.docs) await enqueueDeletion(user.id, true);
  const jobs = await db.collection('accountDeletionJobs').where('status', 'in', ['pending', 'processing']).limit(20).get();
  for (const job of jobs.docs) await processAccountDeletion(job.id);
});
