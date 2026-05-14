/**
 * Script de migração: copia os dados de users/{uid}/private/data
 * para o documento raiz users/{uid}, e depois apaga a subcoleção.
 *
 * COMO RODAR:
 *   1. npm install firebase-admin  (se ainda não tiver)
 *   2. Baixe a chave de serviço do projeto em:
 *      console.firebase.google.com > Configurações > Contas de Serviço > Gerar nova chave privada
 *      Salve como "serviceAccountKey.json" na raiz do projeto.
 *   3. node scripts/migratePrivateData.mjs
 *
 * O script é seguro para rodar múltiplas vezes (idempotente):
 *   - Só escreve no documento raiz se private/data existir E tiver dados.
 *   - Não sobrescreve campos que já existam no documento raiz.
 */

import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { createRequire } from 'module';
import { existsSync } from 'fs';

const KEY_PATH = new URL('../flexoramind-firebase-adminsdk-fbsvc-eba26e032a.json', import.meta.url);
if (!existsSync(KEY_PATH)) {
  console.error(`
❌  Arquivo de chave de serviço não encontrado na raiz do projeto.

   Acesse: console.firebase.google.com
   > Configurações do projeto > Contas de serviço
   > "Gerar nova chave privada"
   Salve como "serviceAccountKey.json" na raiz do projeto.
  `);
  process.exit(1);
}

import { readFileSync } from 'fs';

const serviceAccount = JSON.parse(readFileSync(KEY_PATH, 'utf-8'));
initializeApp({ credential: cert(serviceAccount) });
const db = getFirestore();

const PRIVATE_FIELDS = [
  'dob', 'height', 'weight', 'gender', 'startDate',
  'weightHistory', 'healthHistory', 'weightGoal', 'hydrationGoal',
];

async function migrateUser(userId) {
  const userRef = db.collection('users').doc(userId);
  const privateRef = userRef.collection('private').doc('data');

  const privateSnap = await privateRef.get();
  if (!privateSnap.exists) return 'skip'; // Nada a migrar

  const privateData = privateSnap.data() || {};
  const hasData = PRIVATE_FIELDS.some(f => f in privateData);
  if (!hasData) return 'skip';

  // Lê o documento raiz atual para não sobrescrever campos existentes
  const rootSnap = await userRef.get();
  const rootData = rootSnap.exists ? (rootSnap.data() || {}) : {};

  // Monta o patch: apenas campos que não existem no documento raiz
  const patch = {};
  for (const field of PRIVATE_FIELDS) {
    if (field in privateData && !(field in rootData)) {
      patch[field] = privateData[field];
    }
  }

  if (Object.keys(patch).length === 0) {
    // Já migrado — só deleta a subcoleção
    await privateRef.delete();
    return 'already-migrated';
  }

  // Escreve no documento raiz e deleta a subcoleção
  await userRef.set(patch, { merge: true });
  await privateRef.delete();
  return 'migrated';
}

async function run() {
  console.log('🔍  Buscando usuários...\n');
  const usersSnap = await db.collection('users').get();
  const total = usersSnap.size;
  console.log(`   Encontrados: ${total} usuários\n`);

  let migrated = 0;
  let skipped = 0;
  let alreadyDone = 0;
  let errors = 0;

  for (const userDoc of usersSnap.docs) {
    const uid = userDoc.id;
    try {
      const result = await migrateUser(uid);
      if (result === 'migrated') {
        migrated++;
        console.log(`✅  ${uid}  → migrado`);
      } else if (result === 'already-migrated') {
        alreadyDone++;
        console.log(`⏭️   ${uid}  → já migrado (subcoleção removida)`);
      } else {
        skipped++;
      }
    } catch (err) {
      errors++;
      console.error(`❌  ${uid}  → erro: ${err.message}`);
    }
  }

  console.log(`
📊  Resultado:
   ✅ Migrados agora:     ${migrated}
   ⏭️  Já migrados:        ${alreadyDone}
   ⬜ Sem dados privados: ${skipped}
   ❌ Erros:             ${errors}
  `);

  if (errors > 0) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error('Erro fatal:', err);
  process.exit(1);
});
