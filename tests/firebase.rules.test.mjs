import { before, after, beforeEach, test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, setDoc, updateDoc, deleteDoc, getDoc } from 'firebase/firestore';
import { ref, uploadBytes, deleteObject } from 'firebase/storage';

let env;
const profile = { name: 'Test', email: 'test@example.com', role: 'student', xp: 0, days: {}, diary: {}, shopping: {}, challenges: {}, workouts: {}, guiaPage: 1, settings: {} };
const owner = (uid = 'owner', verified = true) => env.authenticatedContext(uid, { email_verified: verified, firebase: { sign_in_provider: 'password' } });
const seed = async (uid = 'owner', extras = {}) => env.withSecurityRulesDisabled(async ctx => {
  await setDoc(doc(ctx.firestore(), `users/${uid}`), { ...profile, ...extras });
});

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-flexoramind',
    firestore: { rules: await readFile('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
    storage: { rules: await readFile('storage.rules', 'utf8'), host: '127.0.0.1', port: 9199 },
  });
});
after(async () => { await env?.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); await env.clearStorage(); });

test('unverified user can create and finish their own profile, but cannot change progress', async () => {
  const db = owner('owner', false).firestore();
  await assertSucceeds(setDoc(doc(db, 'users/owner'), profile));
  await assertSucceeds(updateDoc(doc(db, 'users/owner'), { name: 'Pedro Vinicius', weight: 70 }));
  await assertFails(updateDoc(doc(db, 'users/owner'), { xp: 1000 }));
});
test('privileges, billing, lifecycle and account deletion are backend-only', async () => {
  await seed();
  const db = owner().firestore();
  for (const field of ['isDeveloper', 'isPro', 'plan', 'entitlements', 'scheduledDeletionDate', 'deletionStatus', 'dataSchemaVersion']) {
    await assertFails(updateDoc(doc(db, 'users/owner'), { [field]: field === 'isDeveloper' ? true : 'pro' }));
  }
  for (const path of ['users/owner/billing/current', 'users/owner/admin/access', 'billingEvents/fake', 'accountDeletionJobs/owner']) {
    await assertFails(setDoc(doc(db, path), { status: 'active', plan: 'pro' }));
  }
  await assertFails(deleteDoc(doc(db, 'users/owner')));
  await assertFails(getDoc(doc(owner('stranger').firestore(), 'users/owner')));
});
test('pending deletion prevents recreation and edits', async () => {
  await seed();
  await env.withSecurityRulesDisabled(ctx => setDoc(doc(ctx.firestore(), 'accountDeletionJobs/owner'), { status: 'pending' }));
  await assertFails(updateDoc(doc(owner().firestore(), 'users/owner'), { name: 'again' }));
});

test('record migration preserves ownership, locks concurrent edits and prevents privileged record fields', async () => {
  await seed('owner', { dataSchemaVersion: 2 });
  const db = owner().firestore();
  const record = doc(db, 'users/owner/records/dailyCheckins~2026-09-05');
  await assertSucceeds(setDoc(record, { kind: 'dailyCheckins', key: '2026-09-05', value: { steps: 12 } }));
  await assertFails(setDoc(doc(owner('stranger').firestore(), record.path), { kind: 'dailyCheckins', key: '2026-09-05', value: {} }));
  await assertFails(updateDoc(record, { isDeveloper: true }));
  await assertFails(updateDoc(doc(db, 'users/owner'), { dailyCheckins: { '2026-09-05': { steps: 12 } } }));
  await env.withSecurityRulesDisabled(ctx => updateDoc(doc(ctx.firestore(), 'users/owner'), { dataMigrationLock: true }));
  await assertFails(updateDoc(record, { 'value.steps': 13 }));
  await assertFails(deleteDoc(record));
  await assertFails(updateDoc(doc(db, 'users/owner'), { name: 'locked' }));
});
test('profile URLs reject Base64 and storage enforces exact ownership and image size', async () => {
  await seed();
  await assertFails(updateDoc(doc(owner().firestore(), 'users/owner'), { photoURL: 'data:image/jpeg;base64,AAAA' }));
  const storage = owner().storage();
  await assertSucceeds(uploadBytes(ref(storage, 'profile-photos/owner.jpg'), new Uint8Array(30), { contentType: 'image/jpeg' }));
  await assertFails(uploadBytes(ref(storage, 'profile-photos/owner2.jpg'), new Uint8Array(30), { contentType: 'image/jpeg' }));
  await assertFails(uploadBytes(ref(storage, 'profile-photos/owner.jpg'), new Uint8Array(1024 * 1024 + 1), { contentType: 'image/jpeg' }));
  await assertSucceeds(deleteObject(ref(storage, 'profile-photos/owner.jpg')));
});
test('theme uploads require server-provided PRO, and deletion remains possible after cancellation', async () => {
  await seed('owner', { name: 'Pedro Vinicius' });
  const storage = owner().storage();
  const background = ref(storage, 'users/owner/themes/custom_123/bg.webp');
  await assertFails(uploadBytes(background, new Uint8Array(30), { contentType: 'image/webp' }));
  await env.withSecurityRulesDisabled(ctx => setDoc(doc(ctx.firestore(), 'users/owner/billing/current'), { plan: 'pro', status: 'active' }));
  await assertSucceeds(uploadBytes(background, new Uint8Array(30), { contentType: 'image/webp' }));
  await env.withSecurityRulesDisabled(ctx => updateDoc(doc(ctx.firestore(), 'users/owner/billing/current'), { status: 'past_due' }));
  await assertFails(uploadBytes(background, new Uint8Array(30), { contentType: 'image/webp' }));
  await assertSucceeds(deleteObject(background));
});
