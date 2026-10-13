import { collection, deleteField, doc, FieldPath, getDocFromServer, onSnapshot, setDoc, writeBatch, type DocumentSnapshot, type FirestoreError } from 'firebase/firestore';
import { db } from '../firebase';
import { applyStateChanges, diffState, type StateChange, type StateDocument } from './statePatch';
import { joinUserRecords, splitUserRecords, type UserRecord } from './userRecords';
import { keepNewest, type HistoryField } from './historyLimits';

const MERGED_LISTS: readonly HistoryField[] = ['workoutHistory', 'weightHistory', 'healthHistory'];

function itemKey(item: unknown): string {
  if (item && typeof item === 'object') {
    const record = item as Record<string, unknown>;
    if (typeof record.id === 'string' && record.id) return `id:${record.id}`;
    if (typeof record.date === 'string' && record.date) return `date:${record.date}`;
  }
  return `json:${JSON.stringify(item)}`;
}

/**
 * No esquema v1 as listas de histórico eram gravadas inteiras: dois aparelhos adicionando um treino ou
 * um peso faziam o último apagar o do outro (B19). Aqui a alteração local é reaplicada sobre a lista
 * atual do servidor: só entram os itens adicionados, editados ou removidos neste aparelho.
 */
export function mergeHistoryList(field: HistoryField, server: unknown[], before: unknown[], after: unknown[]): unknown[] | null {
  const keysOf = (list: unknown[]) => list.map(itemKey);
  const unique = (keys: string[]) => new Set(keys).size === keys.length;
  const beforeKeys = keysOf(before), afterKeys = keysOf(after), serverKeys = keysOf(server);
  if (!unique(beforeKeys) || !unique(afterKeys) || !unique(serverKeys)) return null;
  const beforeMap = new Map(beforeKeys.map((key, i) => [key, before[i]]));
  const afterMap = new Map(afterKeys.map((key, i) => [key, after[i]]));
  const sameValue = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  const merged: unknown[] = [];
  serverKeys.forEach((key, i) => {
    if (beforeMap.has(key) && !afterMap.has(key)) return; // removido aqui
    const local = afterMap.get(key);
    const editedHere = local !== undefined && beforeMap.has(key) && !sameValue(beforeMap.get(key), local);
    merged.push(editedHere ? local : server[i]);
  });
  const serverSet = new Set(serverKeys);
  const added = afterKeys.filter(key => !beforeMap.has(key) && !serverSet.has(key)).map(key => afterMap.get(key));
  const newestFirst = field === 'workoutHistory';
  return keepNewest(newestFirst ? [...added, ...merged] : [...merged, ...added], field, newestFirst);
}

export interface CloudSnapshot {
  exists(): boolean;
  data(): StateDocument;
  metadata: { fromCache: boolean; hasPendingWrites: boolean };
}

export function watchUserState(uid: string, next: (snapshot: CloudSnapshot) => void, error: (error: FirestoreError) => void): () => void {
  let profile: DocumentSnapshot | null = null;
  let records: UserRecord[] | null = null;
  let recordsMetadata = { fromCache: true, hasPendingWrites: false };
  let stopRecords: (() => void) | undefined;
  const emit = () => {
    if (!profile) return;
    const data = profile.data() || {};
    if (data.dataSchemaVersion === 2 && !records) return;
    next({
      exists: () => profile!.exists(),
      data: () => data.dataSchemaVersion === 2 ? joinUserRecords(data, records || []) : data,
      metadata: {
        fromCache: profile.metadata.fromCache || (data.dataSchemaVersion === 2 && recordsMetadata.fromCache),
        hasPendingWrites: profile.metadata.hasPendingWrites || (data.dataSchemaVersion === 2 && recordsMetadata.hasPendingWrites),
      },
    });
  };
  const stopProfile = onSnapshot(doc(db, 'users', uid), { includeMetadataChanges: true }, snapshot => {
    profile = snapshot;
    if (snapshot.data()?.dataSchemaVersion === 2 && !stopRecords) {
      stopRecords = onSnapshot(collection(db, 'users', uid, 'records'), { includeMetadataChanges: true }, result => {
        records = result.docs.map(record => record.data() as UserRecord);
        recordsMetadata = result.metadata;
        emit();
      }, error);
    }
    emit();
  }, error);
  return () => { stopProfile(); stopRecords?.(); };
}

interface PendingPatch { id: string; changes: StateChange[]; before: StateDocument; schemaVersion: number; t?: number; attempts?: number }

/** Erros que não se resolvem tentando de novo: o item sai da fila para não travar o resto (B5). */
const PERMANENT_CODES = new Set(['permission-denied', 'invalid-argument', 'failed-precondition', 'out-of-range', 'not-found', 'already-exists', 'unauthenticated']);
function isPermanentError(error: unknown, attempts: number): boolean {
  const code = error && typeof error === 'object' && 'code' in error ? String((error as { code: unknown }).code).replace(/^firestore\//, '') : '';
  if (PERMANENT_CODES.has(code)) return true;
  // Perfil apagado em outro aparelho: só desiste depois de algumas tentativas.
  return error instanceof Error && error.message === 'Profile missing' && attempts >= 3;
}
const DONE_LIMIT = 500;
export type SyncStatus = 'saved' | 'pending' | 'offline' | 'error';

/** Durable, per-user FIFO. Firestore's IndexedDB queue also survives connectivity loss. */
export class CloudStateQueue {
  private patches: PendingPatch[] = [];
  private running = false;
  private disposed = false;
  private durable = true;
  private timer?: ReturnType<typeof setTimeout>;
  private readonly storageKey: string;
  private readonly doneKey: string;
  private readonly failedKey: string;
  constructor(private uid: string, private report: (status: SyncStatus) => void) {
    this.storageKey = `flexoramind:sync:${uid}`;
    this.doneKey = `flexoramind:sync-done:${uid}`;
    this.failedKey = `flexoramind:sync-failed:${uid}`;
    const done = this.readDone();
    this.patches = this.readStored().filter(p => !done.has(p.id));
    window.addEventListener('online', this.retry);
    this.retry();
  }
  get pendingCount(): number { return this.patches.length; }
  /** Tenta enviar o que falta antes de sair da conta. */
  async drain(timeoutMs: number): Promise<boolean> {
    const deadline = Date.now() + timeoutMs;
    while (this.patches.length && Date.now() < deadline && !this.disposed) {
      await this.flush();
      if (this.patches.length) await new Promise(resolve => setTimeout(resolve, 250));
    }
    return this.patches.length === 0;
  }
  private readStored(): PendingPatch[] {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(this.storageKey) || '[]');
      return Array.isArray(stored) ? stored.filter(p => p && typeof p.id === 'string' && Array.isArray(p.changes)) : [];
    } catch { return []; /* corrupted local queue must not prevent cloud reads */ }
  }
  private readDone(): Set<string> {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(this.doneKey) || '[]');
      return new Set(Array.isArray(stored) ? stored.filter((id): id is string => typeof id === 'string') : []);
    } catch { return new Set(); }
  }
  private markDone(id: string) {
    try {
      const done = [...this.readDone(), id].slice(-DONE_LIMIT);
      localStorage.setItem(this.doneKey, JSON.stringify(done));
    } catch { /* best effort */ }
  }
  private quarantine(patch: PendingPatch, error: unknown) {
    try {
      const failed: unknown = JSON.parse(localStorage.getItem(this.failedKey) || '[]');
      const list = Array.isArray(failed) ? failed.slice(-20) : [];
      list.push({ ...patch, error: error instanceof Error ? error.message : String((error as { code?: unknown })?.code || error) });
      localStorage.setItem(this.failedKey, JSON.stringify(list));
    } catch { /* best effort */ }
    window.dispatchEvent(new CustomEvent('app-error', { detail: 'Uma alteração não pôde ser salva na nuvem e foi separada. O restante continua sincronizando.' }));
  }
  mergePending(remote: StateDocument): StateDocument {
    return this.patches.reduce((current, patch) => applyStateChanges(current, patch.changes), remote);
  }
  enqueue(before: StateDocument, after: StateDocument, schemaVersion: number): void {
    const changes = diffState(before, after);
    if (!changes.length) return;
    const changedFields = new Set(changes.map(change => change.path[0]));
    const relevantBefore = Object.fromEntries(Object.entries(before).filter(([key]) => changedFields.has(key)));
    this.patches.push({ id: crypto.randomUUID(), changes, before: relevantBefore, schemaVersion, t: Date.now() });
    this.persist();
    this.report(this.durable ? navigator.onLine ? 'pending' : 'offline' : 'error');
    this.retry();
  }
  private persist() {
    try {
      // Outras abas usam a mesma chave: mantém os itens delas que ainda não foram enviados (B18).
      const mine = new Set(this.patches.map(p => p.id));
      const done = this.readDone();
      const others = this.readStored().filter(p => !mine.has(p.id) && !done.has(p.id));
      const merged = [...others, ...this.patches].sort((a, b) => (a.t || 0) - (b.t || 0));
      localStorage.setItem(this.storageKey, JSON.stringify(merged));
      this.durable = true;
    } catch { this.durable = false; this.report('error'); }
  }
  private retry = () => { void this.flush(); };
  private async flush(): Promise<void> {
    if (this.running || this.disposed || !this.patches.length) return;
    this.running = true;
    try {
      while (this.patches.length && !this.disposed) {
        const patch = this.patches[0]!;
        try {
          await this.write(patch);
        } catch (error) {
          patch.attempts = (patch.attempts || 0) + 1;
          if (!isPermanentError(error, patch.attempts)) throw error;
          this.quarantine(patch, error);
        }
        this.patches.shift();
        this.markDone(patch.id);
        this.persist();
      }
      if (!this.disposed) this.report('saved');
    } catch {
      if (!this.disposed) {
        this.persist();
        this.report(navigator.onLine || !this.durable ? 'error' : 'offline');
        this.timer = setTimeout(this.retry, 15_000);
      }
    } finally { this.running = false; }
  }
  private async write(patch: PendingPatch): Promise<void> {
    const userRef = doc(db, 'users', this.uid);
    // Re-check the schema before replaying an offline patch after a server migration.
    const current = await getDocFromServer(userRef);
    if (!current.exists()) throw new Error('Profile missing');
    let changes = patch.changes;
    if (current.get('dataSchemaVersion') === 2) {
      const before = splitUserRecords(patch.before);
      const after = splitUserRecords(applyStateChanges(patch.before, patch.changes));
      const recordChanges = diffState(Object.fromEntries(before.records), Object.fromEntries(after.records));
      const ids = [...new Set(recordChanges.map(change => change.path[0]!))];
      for (let offset = 0; offset < ids.length; offset += 400) {
        const batch = writeBatch(db);
        for (const id of ids.slice(offset, offset + 400)) {
          const ref = doc(db, 'users', this.uid, 'records', id);
          const record = after.records.get(id);
          if (record && before.records.has(id)) {
            const delta = diffState(before.records.get(id) as unknown as StateDocument, record as unknown as StateDocument);
            if (delta.length) batch.set(ref, patchBody(delta), { mergeFields: delta.map(change => new FieldPath(...change.path)) });
          } else if (record) batch.set(ref, record);
          else batch.delete(ref);
        }
        await batch.commit();
      }
      changes = diffState(before.profile, after.profile);
    }
    else {
      changes = changes.map(change => {
        const field = change.path[0] as HistoryField;
        if (change.path.length !== 1 || change.remove || !MERGED_LISTS.includes(field) || !Array.isArray(change.value)) return change;
        const server = current.get(field);
        const before = patch.before[field];
        if (!Array.isArray(server) || !Array.isArray(before)) return change;
        const merged = mergeHistoryList(field, server, before, change.value as unknown[]);
        return merged ? { ...change, value: merged } : change;
      });
    }
    if (!changes.length) return;
    await setDoc(userRef, patchBody(changes), { mergeFields: changes.map(change => new FieldPath(...change.path)) });
  }
  dispose(): void {
    this.disposed = true;
    clearTimeout(this.timer);
    window.removeEventListener('online', this.retry);
  }
}

function patchBody(changes: StateChange[]): StateDocument {
  const body: StateDocument = {};
  for (const change of changes) {
    let target = body;
    for (const key of change.path.slice(0, -1)) target = (target[key] ||= {}) as StateDocument;
    target[change.path[change.path.length - 1]!] = change.remove ? deleteField() : change.value;
  }
  return body;
}
