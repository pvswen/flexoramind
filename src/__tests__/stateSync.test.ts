// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { applyStateChanges, diffState } from '../services/statePatch';
import { splitUserRecords, joinUserRecords } from '../services/userRecords';

describe('cross-device patches and versioned records', () => {
  it('preserves unrelated remote fields while applying pending local edits', () => {
    const baseline = { settings: { theme: 'light', notifications: true }, dailyCheckins: { '2026-09-04': { steps: 10, mood: 2 } } };
    const local = { ...baseline, dailyCheckins: { '2026-09-04': { steps: 20, mood: 2 } } };
    const remote = { settings: { theme: 'dark', notifications: true }, dailyCheckins: { '2026-09-04': { steps: 10, mood: 4 } } };
    expect(applyStateChanges(remote, diffState(baseline, local))).toEqual({
      settings: remote.settings, dailyCheckins: { '2026-09-04': { steps: 20, mood: 4 } },
    });
  });
  it('deletes a diary entry without resurrecting it or removing other entries', () => {
    const baseline = { diary: { a: { text: 'a' }, b: { text: 'b' } } };
    const local = { diary: { b: { text: 'b' } } };
    const remote = { diary: { ...baseline.diary, c: { text: 'c' } } };
    expect(applyStateChanges(remote, diffState(baseline, local))).toEqual({ diary: { b: { text: 'b' }, c: { text: 'c' } } });
  });
  it('rejects prototype-pollution paths from a corrupted local queue', () => {
    expect(applyStateChanges({}, [{ path: ['__proto__', 'admin'], value: true }])).toEqual({});
    expect('admin' in {}).toBe(false);
  });
  it('round-trips map records and histories, including duplicate dates', () => {
    const source = {
      name: 'test', days: {}, diary: { a: { text: 'hello' } }, workouts: {}, dailyCheckins: {}, customMeals: {}, hiddenSuggestions: {}, supplementLogs: {},
      weightHistory: [{ date: '2026-09-04', weight: 70 }, { date: '2026-09-04', weight: 71 }], healthHistory: [], workoutHistory: [{ id: 'session.1', date: '2026-09-04' }],
    };
    const { profile, records } = splitUserRecords(source);
    expect(profile.diary).toEqual({});
    expect(records.size).toBe(4);
    expect(joinUserRecords(profile, [...records.values()])).toEqual(source);
  });
});
