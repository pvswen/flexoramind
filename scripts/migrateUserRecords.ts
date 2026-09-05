/** Explicit, one-user migration. Dry-run is the default; no production data is touched at startup. */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { splitUserRecords, joinUserRecords, type UserRecord } from '../src/services/userRecords';

const args = process.argv.slice(2);
const arg = (name: string) => args[args.indexOf(name) + 1];
const projectId = args.includes('--project') ? arg('--project') : '';
const uid = args.includes('--uid') ? arg('--uid') : '';
if (!projectId || !uid || uid.includes('/')) throw new Error('Uso: npm run migrate:user -- --project PROJECT --uid UID [--apply] [--rollback]');
initializeApp({ projectId });
const db = getFirestore();
const ref = db.doc(`users/${uid}`);
const snapshot = await ref.get();
if (!snapshot.exists) throw new Error('Perfil não encontrado.');
if (args.includes('--unlock') && args.includes('--apply')) {
  await ref.update({ dataMigrationLock: FieldValue.delete() });
  console.log('Bloqueio de migração removido. Nenhum registro foi apagado.');
  process.exit(0);
}
const rollback = args.includes('--rollback');
const desiredVersion = rollback ? 1 : 2;
if (snapshot.get('dataSchemaVersion') === desiredVersion || (rollback && snapshot.get('dataSchemaVersion') !== 2)) throw new Error('Versão de origem incompatível.');
let source = snapshot.data()!;
let existingRecords = await ref.collection('records').get();
let target = rollback
  ? joinUserRecords(source, existingRecords.docs.map(record => record.data() as UserRecord))
  : splitUserRecords(source).profile;
let { records } = splitUserRecords(source);
const bytes = Buffer.byteLength(JSON.stringify(target));
if (bytes > 900_000) throw new Error('Documento resultante excede a margem de segurança (900 kB).');
console.log(JSON.stringify({ mode: args.includes('--apply') ? 'apply' : 'dry-run', targetVersion: desiredVersion, records: rollback ? existingRecords.size : records.size, profileBytes: bytes }));
if (!args.includes('--apply')) process.exit(0);

await db.runTransaction(async tx => {
  const current = await tx.get(ref);
  if (!current.updateTime?.isEqual(snapshot.updateTime!) || current.get('dataMigrationLock')) throw new Error('Perfil mudou. Execute um novo dry-run.');
  if (current.get('deletionStatus')) throw new Error('Conta em exclusão.');
  tx.update(ref, { dataMigrationLock: true });
});
try {
  source = (await ref.get()).data()!;
  delete source.dataMigrationLock;
  existingRecords = await ref.collection('records').get();
  target = rollback ? joinUserRecords(source, existingRecords.docs.map(record => record.data() as UserRecord)) : splitUserRecords(source).profile;
  records = splitUserRecords(source).records;
  if (Buffer.byteLength(JSON.stringify(target)) > 900_000) throw new Error('Documento resultante excede 900 kB.');
  const backupDir = path.resolve('.runtime/migration-backups');
  await mkdir(backupDir, { recursive: true });
  const backupPath = path.join(backupDir, `${Date.now()}-${encodeURIComponent(uid)}.json`);
  await writeFile(backupPath, JSON.stringify({ projectId, uid, profile: source, records: existingRecords.docs.map(record => ({ id: record.id, data: record.data() })) }), { flag: 'wx' });
  console.log(`Backup local: ${backupPath}`);
  if (!rollback) {
    const writes = [...records.entries()];
    for (let offset = 0; offset < writes.length; offset += 400) {
      const batch = db.batch();
      for (const [id, record] of writes.slice(offset, offset + 400)) batch.set(ref.collection('records').doc(id), record);
      await batch.commit();
    }
    // Only previously staged records from an interrupted v1 migration are removed.
    for (const record of existingRecords.docs) if (!records.has(record.id)) await record.ref.delete();
  }
  await ref.set({ ...target, dataSchemaVersion: desiredVersion });
  console.log('Migração concluída. O backup permanece disponível.');
} finally {
  await ref.update({ dataMigrationLock: FieldValue.delete() });
}
