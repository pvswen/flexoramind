import { collection, deleteField, doc, FieldPath, getDocFromServer, onSnapshot, runTransaction, type DocumentSnapshot, type FirestoreError } from 'firebase/firestore';
import { db } from '../firebase';
import { applyStateChanges, rebaseStateChanges, diffState, type StateChange, type StateDocument } from './statePatch';
import { joinUserRecords, splitUserRecords, type UserRecord } from './userRecords';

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

interface PendingPatch { id: string; changes: StateChange[]; before: StateDocument; schemaVersion: number }
export type SyncStatus = 'saved' | 'pending' | 'offline' | 'error';

/** Durable, per-user FIFO. Firestore's IndexedDB queue also survives connectivity loss. */
export class CloudStateQueue {
  private patches: PendingPatch[] = [];
  private running = false;
  private disposed = false;
  private durable = true;
  private timer?: ReturnType<typeof setTimeout>;
  private readonly storageKey: string;
  constructor(private uid: string, private report: (status: SyncStatus) => void) {
    this.storageKey = `flexoramind:sync:${uid}`;
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(this.storageKey) || '[]');
      if (Array.isArray(stored)) this.patches = stored.filter(p => p && typeof p.id === 'string' && Array.isArray(p.changes));
    } catch { /* corrupted local queue must not prevent cloud reads */ }
    window.addEventListener('online', this.retry);
    this.retry();
  }
  mergePending(remote: StateDocument): StateDocument {
    return this.patches.reduce((current, patch) => rebaseStateChanges(current, patch.changes, patch.before), remote);
  }
  enqueue(before: StateDocument, after: StateDocument, schemaVersion: number): void {
    const changes = diffState(before, after);
    if (!changes.length) return;
    const changedFields = new Set(changes.map(change => change.path[0]));
    const relevantBefore = Object.fromEntries(Object.entries(before).filter(([key]) => changedFields.has(key)));
    this.patches.push({ id: crypto.randomUUID(), changes, before: relevantBefore, schemaVersion });
    this.persist();
    this.report(this.durable ? navigator.onLine ? 'pending' : 'offline' : 'error');
    this.retry();
  }
  private persist() {
    try { localStorage.setItem(this.storageKey, JSON.stringify(this.patches)); this.durable = true; }
    catch { this.durable = false; this.report('error'); }
  }
  private retry = () => { void this.flush(); };
  private async flush(): Promise<void> {
    if (this.running || this.disposed || !this.patches.length) return;
    this.running = true;
    try {
      while (this.patches.length && !this.disposed) {
        const patch = this.patches[0]!;
        await this.write(patch);
        this.patches.shift();
        this.persist();
      }
      if (!this.disposed) this.report('saved');
    } catch {
      if (!this.disposed) {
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
        const group = ids.slice(offset, offset + 400);
        await runTransaction(db, async transaction => {
          const snapshots = await Promise.all(group.map(id => transaction.get(doc(db, 'users', this.uid, 'records', id))));
          snapshots.forEach((snapshot, index) => {
            const id = group[index]!;
            const record = after.records.get(id);
            const baseline = before.records.get(id);
            if (!record) { transaction.delete(snapshot.ref); return; }
            if (!snapshot.exists() && baseline) return;
            const remote = snapshot.data() || {};
            const delta = diffState((baseline || {}) as unknown as StateDocument, record as unknown as StateDocument);
            const next = rebaseStateChanges(remote, delta, (baseline || {}) as unknown as StateDocument);
            if (JSON.stringify(remote) !== JSON.stringify(next)) transaction.set(snapshot.ref, next);
          });
        });
      }
      changes = diffState(before.profile, after.profile);
    }
    if (!changes.length) return;
    await runTransaction(db, async transaction => {
      const latest = await transaction.get(userRef);
      if (!latest.exists() || latest.get('dataSchemaVersion') !== current.get('dataSchemaVersion')) throw new Error('Profile changed during synchronization');
      const remote = latest.data();
      const baseline = current.get('dataSchemaVersion') === 2 ? splitUserRecords(patch.before).profile : patch.before;
      const next = rebaseStateChanges(remote, changes, baseline);
      const delta = diffState(remote, next);
      if (delta.length) transaction.set(userRef, patchBody(delta), { mergeFields: delta.map(change => new FieldPath(...change.path)) });
    });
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
