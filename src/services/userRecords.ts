import type { StateDocument } from './statePatch';

export const RECORD_MAPS = ['days', 'diary', 'workouts', 'dailyCheckins', 'customMeals', 'hiddenSuggestions', 'supplementLogs'] as const;
export const RECORD_ARRAYS = ['weightHistory', 'healthHistory', 'workoutHistory'] as const;
export const RECORD_KINDS: readonly string[] = [...RECORD_MAPS, ...RECORD_ARRAYS];
export interface UserRecord { kind: string; key: string; value: unknown; order?: number }

export function recordId(kind: string, key: string): string { return `${kind}~${encodeURIComponent(key)}`; }

/** The stable date/id identifies a history item. Duplicate dates retain their ordinal. */
export function splitUserRecords(state: StateDocument): { profile: StateDocument; records: Map<string, UserRecord> } {
  const profile = { ...state };
  const records = new Map<string, UserRecord>();
  for (const kind of RECORD_MAPS) {
    const value = state[kind];
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      for (const [key, item] of Object.entries(value)) records.set(recordId(kind, key), { kind, key, value: item });
    }
    // Keep required legacy maps empty for compatibility with the profile schema.
    profile[kind] = {};
  }
  for (const kind of RECORD_ARRAYS) {
    const items = state[kind];
    const counts = new Map<string, number>();
    if (Array.isArray(items)) items.forEach((item: StateDocument, order) => {
      const base = String(item.id || item.date || order);
      const count = counts.get(base) || 0;
      counts.set(base, count + 1);
      const key = count ? `${base}#${count}` : base;
      records.set(recordId(kind, key), { kind, key, value: item, order });
    });
    profile[kind] = [];
  }
  return { profile, records };
}

export function joinUserRecords(profile: StateDocument, records: UserRecord[]): StateDocument {
  const state = { ...profile };
  for (const kind of RECORD_MAPS) state[kind] = Object.fromEntries(records.filter(r => r.kind === kind).map(r => [r.key, r.value]));
  for (const kind of RECORD_ARRAYS) state[kind] = records.filter(r => r.kind === kind).sort((a, b) => (a.order || 0) - (b.order || 0) || a.key.localeCompare(b.key)).map(r => r.value);
  return state;
}
