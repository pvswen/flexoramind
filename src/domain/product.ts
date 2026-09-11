import type { AppReminder, AppState, CustomizationState } from '../context/appState';
import { calendarDayDifference, dateKeyFromTimestamp, parseDateKey } from '../utils/dateKey';

export type DailyCheckinPatch = { date: string } & Partial<NonNullable<AppState['dailyCheckins']>[string]>;
export type AppearancePreferences = Pick<CustomizationState, 'glassBlur' | 'showThemeBackground' | 'bgOpacity'>;
export type RoutineItem = AppReminder & { routine: NonNullable<AppReminder['routine']> };
export type RoutineLink = { itemId: string; origin: string; day: string; destination: string };
export type ActivityReference = { kind: 'workout' | 'meal' | 'pause' | 'diary' | 'checkin' | 'sleep'; id: string; date: string };
const rating = (value: number | undefined) => value !== undefined && Number.isInteger(value) && value >= 1 && value <= 5 ? value : undefined;
const measured = (value: number | undefined) => value !== undefined && Number.isFinite(value) && value >= 0 ? value : undefined;

/** Read projection: legacy sources are never rewritten or added together. */
export function dailyOverview(state: AppState, day: string) {
  let legacyKey = '';
  try { const offset = calendarDayDifference(day, state.startDate) + 1; if (offset > 0) legacyKey = String(offset); } catch { /* Missing legacy start date. */ }
  const checkin = state.dailyCheckins?.[day];
  const diary = state.diary?.[day] || state.diary?.[legacyKey];
  const legacy = state.days?.[day] || state.days?.[legacyKey];
  const workouts = (state.workoutHistory || []).filter(session => { try { return dateKeyFromTimestamp(session.date) === day; } catch { return false; } });
  const meals = Object.entries(state.customMeals || {}).flatMap(([storageDay, entries]) => entries.filter(meal => storageDay === day || meal.loggedOn === day).map(meal => ({ meal, storageDay })));
  return { day, checkin, diary, legacyKey, workouts, meals, mood: rating(checkin?.mood) ?? rating(diary?.mood) ?? rating(legacy?.mood), energy: rating(checkin?.energy) ?? rating(diary?.energy) ?? rating(legacy?.energy), sleepHours: measured(checkin?.sleepHours), sleepQuality: rating(checkin?.sleepQuality), steps: measured(checkin?.steps) };
}
export type DailyOverview = ReturnType<typeof dailyOverview>;

export function applyDailyCheckin(state: AppState, patch: DailyCheckinPatch): AppState {
  try { parseDateKey(patch.date); } catch { return state; }
  const clean = Object.fromEntries(Object.entries(patch).filter(([, value]) => value !== undefined));
  for (const key of ['mood', 'energy', 'sleepQuality'] as const) if (patch[key] !== undefined && rating(patch[key]) === undefined) return state;
  if (patch.sleepHours !== undefined && (measured(patch.sleepHours) === undefined || patch.sleepHours > 24)) return state;
  for (const key of ['steps', 'hydrationMl'] as const) if (patch[key] !== undefined && measured(patch[key]) === undefined) return state;
  return { ...state, dailyCheckins: { ...state.dailyCheckins, [patch.date]: { ...state.dailyCheckins?.[patch.date], ...clean, date: patch.date } } };
}

export function completeLinkedOccurrence(state: AppState, link: RoutineLink | null, activity: ActivityReference): AppState {
  if (!link || link.day !== activity.date) return state;
  const destinations: Record<ActivityReference['kind'], string> = { workout: 'treinos', meal: 'refeicoes', pause: 'meditacao', diary: 'diario', checkin: 'mental', sleep: 'sono' };
  if (link.destination !== destinations[activity.kind]) return state;
  return { ...state, reminders: (state.reminders || []).map(item => {
    if (item.id !== link.itemId || !item.routine || !item.active) return item;
    const existing = item.routine.occurrences?.[link.origin];
    if ((existing?.movedTo || link.origin) !== activity.date || (existing && existing.status !== 'rescheduled')) return item;
    return { ...item, routine: { ...item.routine, occurrences: { ...item.routine.occurrences, [link.origin]: { ...existing, status: 'done', at: new Date().toISOString(), activity } } } };
  }) };
}

/** Retry-safe insert; editing a session preserves all other IDs. */
export function upsertById<T extends { id: string }>(items: T[], item: T): T[] {
  return items.some(entry => entry.id === item.id) ? items.map(entry => entry.id === item.id ? item : entry) : [item, ...items];
}
