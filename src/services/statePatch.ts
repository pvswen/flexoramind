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
