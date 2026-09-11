export interface StateChange { path: string[]; value?: unknown; remove?: boolean }
export type StateDocument = Record<string, unknown>;
function isMap(value: unknown): value is StateDocument {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

/** Maps merge per field; arrays are atomic. Deletes are explicit, never resurrected by a merge. */
export function diffState(before: StateDocument, after: StateDocument, prefix: string[] = []): StateChange[] {
  const changes: StateChange[] = [];
  for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
    const path = [...prefix, key];
    if (!(key in after)) changes.push({ path, remove: true });
    else if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) {
      if (isMap(before[key]) && isMap(after[key]) && Object.keys(after[key]).length) changes.push(...diffState(before[key], after[key], path));
      else changes.push({ path, value: after[key] });
    }
  }
  return changes;
}

export function applyStateChanges(source: StateDocument, changes: StateChange[]): StateDocument {
  const result = structuredClone(source);
  for (const change of changes) {
    if (!change.path.length || change.path.some(key => ['__proto__', 'constructor', 'prototype'].includes(key))) continue;
    let target = result;
    for (const key of change.path.slice(0, -1)) {
      const next = target[key];
      if (!isMap(next)) target[key] = {};
      target = target[key] as StateDocument;
    }
    const key = change.path[change.path.length - 1]!;
    if (change.remove) delete target[key];
    else target[key] = structuredClone(change.value);
  }
  return result;
}

function valueAt(source: StateDocument, path: string[]): unknown {
  return path.reduce<unknown>((value, key) => isMap(value) ? value[key] : undefined, source);
}
function identifiedList(value: unknown): value is Array<StateDocument & { id: string }> {
  return Array.isArray(value) && value.every(item => isMap(item) && typeof item.id === 'string') && new Set(value.map(item => item.id)).size === value.length;
}
/** Last acknowledged field edit wins; distinct record IDs and occurrence dates merge. */
export function rebaseStateChanges(source: StateDocument, changes: StateChange[], before: StateDocument): StateDocument {
  const rebased = changes.map(change => {
    const prior = valueAt(before, change.path) ?? [];
    const remote = valueAt(source, change.path) ?? [];
    if (!change.remove && isMap(change.value) && Object.keys(change.value).length) {
      const baseline = isMap(prior) ? prior : {};
      return { ...change, value: rebaseStateChanges(isMap(remote) ? remote : {}, diffState(baseline, change.value), baseline) };
    }
    if (change.remove || !identifiedList(change.value) || !identifiedList(prior) || !identifiedList(remote)) return change;
    const incoming = change.value;
    const priorById = new Map(prior.map(item => [item.id, item]));
    const incomingById = new Map(incoming.map(item => [item.id, item]));
    const removed = new Set(prior.filter(item => !incomingById.has(item.id)).map(item => item.id));
    const result = remote.filter(item => !removed.has(item.id));
    const additions: typeof result = [];
    for (const item of incoming) {
      const baseline = priorById.get(item.id);
      const index = result.findIndex(current => current.id === item.id);
      if (baseline && JSON.stringify(baseline) === JSON.stringify(item)) continue;
      if (index < 0) {
        // A concurrent explicit deletion wins over an edit to that old entity.
        if (!baseline) additions.push(item);
      } else result[index] = rebaseStateChanges(result[index]!, diffState(baseline || {}, item), baseline || {}) as StateDocument & { id: string };
    }
    return { ...change, value: [...additions, ...result] };
  });
  return applyStateChanges(source, rebased);
}
