import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { initializeApp, deleteApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import { getStorage } from 'firebase-admin/storage';
import { randomUUID } from 'node:crypto';

process.env.GCLOUD_PROJECT = 'demo-flexoramind';
process.env.FIREBASE_CONFIG = JSON.stringify({ projectId: 'demo-flexoramind', storageBucket: 'demo-flexoramind.appspot.com' });
if (!process.env.FIRESTORE_EMULATOR_HOST || !process.env.FIREBASE_AUTH_EMULATOR_HOST || !process.env.STORAGE_EMULATOR_HOST) throw new Error('Only run with emulators');
// Admin Storage reads a different variable than Firebase client Storage.
process.env.FIREBASE_STORAGE_EMULATOR_HOST ||= process.env.STORAGE_EMULATOR_HOST;
let app, db, lifecycle;
before(async () => {
  app = initializeApp(JSON.parse(process.env.FIREBASE_CONFIG), 'lifecycle-test');
  db = getFirestore(app);
  lifecycle = await import('../functions/lib/accountLifecycle.js');
});
after(async () => {
  await db.terminate();
  const backend = await import('../functions/lib/admin.js');
  await backend.db.terminate();
  await deleteApp(app);
});
const request = (uid, fresh = true) => ({ data: {}, auth: { uid, token: { auth_time: Math.floor(Date.now() / 1000) - (fresh ? 0 : 3600) } } });

test('expired authentication preserves profile, files and identity', async () => {
  const uid = randomUUID();
  await getAuth(app).createUser({ uid });
  await db.doc(`users/${uid}`).set({ name: 'Preserve' });
  await assert.rejects(lifecycle.deleteAccount.run(request(uid, false)), /login novamente/);
  assert.equal((await db.doc(`users/${uid}`).get()).exists, true);
  assert.equal((await db.doc(`accountDeletionJobs/${uid}`).get()).exists, false);
  assert.equal((await getAuth(app).getUser(uid)).uid, uid);
  await getAuth(app).deleteUser(uid);
  await db.recursiveDelete(db.doc(`users/${uid}`));
});
test('deletion removes nested documents and files, preserves neighboring uid and is idempotent', async () => {
  const uid = randomUUID();
  await getAuth(app).createUser({ uid });
  await db.doc(`users/${uid}`).set({ name: 'Remove' });
  await db.doc(`users/${uid}/billing/current`).set({ plan: 'free' });
  await db.doc(`users/${uid}/admin/access`).set({ internal: true });
  await db.doc(`users/${uid}/records/diary~1`).set({ value: 'private' });
  await db.doc(`supportTickets/${uid}`).set({ userId: uid });
  const bucket = getStorage(app).bucket();
  await bucket.file(`profile-photos/${uid}.jpg`).save('avatar');
  await bucket.file(`profile-photos/${uid}2.jpg`).save('other avatar');
  await bucket.file(`users/${uid}/themes/test/bg.webp`).save('background');
  assert.deepEqual(await lifecycle.deleteAccount.run(request(uid)), { status: 'completed' });
  assert.equal((await db.doc(`users/${uid}`).get()).exists, false);
  assert.equal((await db.doc(`users/${uid}/billing/current`).get()).exists, false);
  assert.equal((await db.doc(`supportTickets/${uid}`).get()).exists, false);
  assert.equal((await bucket.file(`profile-photos/${uid}.jpg`).exists())[0], false);
  assert.equal((await bucket.file(`profile-photos/${uid}2.jpg`).exists())[0], true);
  await assert.rejects(getAuth(app).getUser(uid), error => error.code === 'auth/user-not-found');
  assert.deepEqual(await lifecycle.deleteAccount.run(request(uid)), { status: 'completed' });
  await bucket.file(`profile-photos/${uid}2.jpg`).delete();
});
test('reactivation only occurs on a new login before the deletion deadline', async () => {
  const uid = randomUUID();
  await db.doc(`users/${uid}`).set({ name: 'Return' });
  await lifecycle.deactivateAccount.run({ ...request(uid), data: { days: 30 } });
  await lifecycle.reactivateAccount.run(request(uid));
  assert.ok((await db.doc(`users/${uid}`).get()).get('scheduledDeletionDate'));
  await db.doc(`users/${uid}`).update({ deactivatedAt: new Date(Date.now() - 10_000).toISOString() });
  await lifecycle.reactivateAccount.run(request(uid));
  assert.equal((await db.doc(`users/${uid}`).get()).get('scheduledDeletionDate'), undefined);
  await db.doc(`users/${uid}`).delete();
});

test('scheduled deletion cleans due accounts and preserves a future deadline', async () => {
  const due = randomUUID(), future = randomUUID();
  await getAuth(app).createUser({ uid: due });
  await db.doc(`users/${due}`).set({ scheduledDeletionDate: new Date(Date.now() - 60_000).toISOString() });
  await db.doc(`users/${future}`).set({ scheduledDeletionDate: new Date(Date.now() + 86400_000).toISOString() });
  await lifecycle.processScheduledAccountDeletions.run({});
  assert.equal((await db.doc(`users/${due}`).get()).exists, false);
  assert.equal((await db.doc(`accountDeletionJobs/${due}`).get()).get('status'), 'completed');
  assert.equal((await db.doc(`users/${future}`).get()).exists, true);
  await db.doc(`users/${future}`).delete();
});
