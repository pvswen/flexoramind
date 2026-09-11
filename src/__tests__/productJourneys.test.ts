import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { defaultState, type AppState, type AppReminder } from '../context/appState';
import { applyDailyCheckin, completeLinkedOccurrence, dailyOverview, upsertById } from '../domain/product';
import { routineOccurrencesForDay } from '../lib/routineOccurrences';
import { rebaseStateChanges, diffState } from '../services/statePatch';
import { splitUserRecords, joinUserRecords } from '../services/userRecords';
import { useCheckinActions } from '../context/checkinActions';
import { collectDueDailyReminderNotifications } from '../services/notifications/dailyReminderEngine';

const day = '2026-09-11';
const reminder = (): AppReminder => ({ id: 'walk', type: 'Caminhar', time: '08:00', frequency: ['Sex', 'Sáb'], active: true, routine: { destination: 'treinos', notify: true, startsOn: day } });
describe('Integrated daily records', () => {
  it('reads check-in, diary and old day in order without summing or rewriting', () => {
    const state: AppState = { ...defaultState, startDate: day, days: { '1': { tasks: [], completed: false, mood: 1, energy: 5 } }, diary: { '1': { text: 'Privado', mood: 3, energy: 0, wc: 1, tags: [], ts: 0 } }, dailyCheckins: { [day]: { date: day, mood: 4, sleepHours: 0, steps: 0 } } };
    const original = structuredClone(state);
    expect(dailyOverview(state, day)).toMatchObject({ mood: 4, energy: 5, sleepHours: 0, steps: 0 });
    expect(dailyOverview(state, '2026-09-12').sleepHours).toBeUndefined();
    expect(state).toEqual(original);
  });
  it('patches touched fields only and rejects invalid measurements', () => {
    const state: AppState = { ...defaultState, dailyCheckins: { [day]: { date: day, mood: 2, sleepHours: 7, steps: 18 } } };
    expect(applyDailyCheckin(state, { date: day, mood: 4, sleepHours: undefined }).dailyCheckins?.[day]).toEqual({ date: day, mood: 4, sleepHours: 7, steps: 18 });
    expect(applyDailyCheckin(state, { date: day, mood: 9 })).toBe(state);
    expect(applyDailyCheckin(state, { date: '2026-02-31', sleepHours: 5 })).toBe(state);
  });
  it('keeps ambiguous historical hydration separate from new millilitre writes', () => {
    let state: AppState = { ...defaultState, dailyCheckins: { [day]: { date: day, hydration: .5 } } };
    const hook = renderHook(() => useCheckinActions(update => { state = typeof update === 'function' ? update(state) : update; }));
    act(() => hook.result.current.updateHydration(day, 250));
    act(() => hook.result.current.updateHydration(day, 200));
    expect(state.dailyCheckins?.[day]).toMatchObject({ hydration: .5, hydrationMl: 450 });
  });
  it('retains meals from both old dated metadata and ISO buckets', () => {
    const meal = { id: 'a', type: 'Refeição', name: 'Almoço', kcal: 0, caloriesProvided: false, ings: [] };
    const state: AppState = { ...defaultState, customMeals: { Sexta: [{ ...meal, loggedOn: day }], [day]: [{ ...meal, id: 'b' }], Sábado: [{ ...meal, id: 'undated' }] } };
    expect(dailyOverview(state, day).meals.map(record => record.meal.id)).toEqual(['a', 'b']);
  });
});

describe('Routine occurrences and retry-safe history', () => {
  it('does not notify completed or non-notifying routines', () => {
    const item = reminder();
    item.routine!.occurrences = { [day]: { status: 'done', at: day } };
    const quiet = reminder(); quiet.id = 'quiet'; quiet.routine!.notify = false;
    expect(collectDueDailyReminderNotifications({ now: new Date(2026, 8, 11, 8, 0), notificationsEnabled: true, hydrationRemindersEnabled: false, reminders: [item, quiet], supplementLogs: [] })).toEqual([]);
  });
  it('keeps moved and normal occurrences separate on the target date', () => {
    const item = reminder();
    item.routine!.occurrences = { [day]: { status: 'rescheduled', movedTo: '2026-09-12', at: day } };
    expect(routineOccurrencesForDay([item], '2026-09-12').map(entry => [entry.origin, entry.status])).toEqual([[day, 'pending'], ['2026-09-12', 'pending']]);
  });
  it('links exactly one matching occurrence and ignores repeat completion', () => {
    const state = { ...defaultState, reminders: [reminder()] };
    const link = { itemId: 'walk', origin: day, day, destination: 'treinos' };
    const activity = { kind: 'workout' as const, id: 'session', date: day };
    const completed = completeLinkedOccurrence(state, link, activity);
    expect(completed.reminders?.[0].routine?.occurrences?.[day].activity).toEqual(activity);
    expect(completeLinkedOccurrence(completed, link, { ...activity, id: 'other' })).toEqual(completed);
    expect(completeLinkedOccurrence(state, link, { ...activity, kind: 'meal' })).toBe(state);
  });
  it('upserts without duplicate IDs or a 50-session truncation', () => {
    const history = Array.from({ length: 80 }, (_, index) => ({ id: String(index), duration: 10 }));
    expect(upsertById(history, { id: 'new', duration: 30 })).toHaveLength(81);
    expect(upsertById(upsertById(history, { id: 'new', duration: 30 }), { id: 'new', duration: 30 })).toHaveLength(81);
    const data = { ...defaultState, workoutHistory: history };
    const split = splitUserRecords(data);
    expect(joinUserRecords(split.profile, [...split.records.values()]).workoutHistory).toEqual(history);
  });
});

describe('Offline multi-device merge policy', () => {
  it('merges independent IDs and keeps a remote edit to an unchanged entity', () => {
    const before = { workoutHistory: [{ id: 'a', duration: 10 }] };
    const local = { workoutHistory: [{ id: 'new', duration: 20 }, ...before.workoutHistory] };
    const remote = { workoutHistory: [{ id: 'other', duration: 15 }, { id: 'a', duration: 30 }] };
    const result = rebaseStateChanges(remote, diffState(before, local), before);
    expect(result.workoutHistory).toEqual([{ id: 'new', duration: 20 }, ...remote.workoutHistory]);
    expect(rebaseStateChanges(result, diffState(before, local), before)).toEqual(result);
  });
  it('merges occurrence maps instead of replacing a remote routine completion', () => {
    const item = reminder();
    const before = { reminders: [item] };
    const local = { reminders: [{ ...item, routine: { ...item.routine, occurrences: { [day]: { status: 'done' } } } }] };
    const remote = { reminders: [{ ...item, routine: { ...item.routine, occurrences: { '2026-09-12': { status: 'skipped' } } } }] };
    expect(rebaseStateChanges(remote, diffState(before, local), before)).toMatchObject({ reminders: [{ routine: { occurrences: { [day]: { status: 'done' }, '2026-09-12': { status: 'skipped' } } } }] });
  });
  it('does not erase a different device record when deleting a known ID', () => {
    const before = { customMeals: { [day]: [{ id: 'a' }] } };
    const local = { customMeals: { [day]: [] } };
    const remote = { customMeals: { [day]: [{ id: 'a' }, { id: 'b' }] } };
    expect(rebaseStateChanges(remote, diffState(before, local), before)).toEqual({ customMeals: { [day]: [{ id: 'b' }] } });
  });
});
