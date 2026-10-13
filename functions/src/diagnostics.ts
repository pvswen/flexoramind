import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { db } from './admin.js';
import { APP_CHECK } from './appCheck.js';

export const reportClientError = onCall({ ...APP_CHECK }, async request => {
  if (!request.auth) throw new HttpsError('unauthenticated', 'Autenticação necessária.');
  const data = request.data;
  if (!data || !['unexpected', 'permission-denied', 'unavailable', 'network', 'chunk-load'].includes(data.code) ||
      !['web', 'android', 'ios'].includes(data.platform) || !/^[a-f0-9]{8}$/.test(data.fingerprint) ||
      !/^\d+\.\d+\.\d+$/.test(data.version)) throw new HttpsError('invalid-argument', 'Diagnóstico inválido.');
  const rate = db.doc(`clientDiagnosticRates/${request.auth.uid}`);
  await db.runTransaction(async tx => {
    const snapshot = await tx.get(rate);
    const last = snapshot.get('lastReportedAt');
    if (last instanceof Timestamp && Date.now() - last.toMillis() < 60_000) return;
    tx.set(rate, { lastReportedAt: FieldValue.serverTimestamp() });
    tx.set(db.doc(`clientDiagnostics/${data.version}_${data.platform}_${data.fingerprint}`), {
      code: data.code, version: data.version, platform: data.platform, fingerprint: data.fingerprint,
      count: FieldValue.increment(1), lastSeenAt: FieldValue.serverTimestamp(),
    }, { merge: true });
  });
  return { recorded: true };
});
