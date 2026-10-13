import { defaultState, type AppState, type AppSettings, type CustomizationState, type CustomWorkout, type AppReminder } from './appState';
import { normalizeRemindersCollection } from './reminders';

const BOOTSTRAP_CACHE_PREFIX = 'flexoramind_bootstrap_v1';
const BOOTSTRAP_CACHE_TTL_MS = 1000 * 60 * 60 * 24 * 14;

type BootstrapCachePayload = {
  uid: string;
  ts: number;
  state: Partial<AppState>;
};

function normalizeAnimationProfile(profile: AppSettings['animationProfile'] | undefined): AppSettings['animationProfile'] {
  if (profile === 'auto' || profile === 'full' || profile === 'lite' || profile === 'off') return profile;
  return 'auto';
}

export function buildHydratedState(data: Partial<AppState>): AppState {
  const mergedSettings: AppSettings = {
    ...defaultState.settings,
    ...(data.settings || {}),
    animationProfile: normalizeAnimationProfile(data.settings?.animationProfile),
  };

  return {
    ...defaultState,
    ...data,
    settings: mergedSettings,
    customization: { ...defaultState.customization, ...(data.customization || {}) } as CustomizationState,
    days: data.days || {},
    diary: data.diary || {},
    shopping: data.shopping || {},
    challenges: data.challenges || {},
    workouts: data.workouts || {},
    customMeals: data.customMeals || {},
    hiddenSuggestions: data.hiddenSuggestions || {},
    customWorkouts: { ...defaultState.customWorkouts, ...(data.customWorkouts || {}) } as Record<'casa' | 'academia', CustomWorkout[]>,
    dailyCheckins: data.dailyCheckins || {},
    supplementLogs: data.supplementLogs || {},
    reminders: normalizeRemindersCollection(data.reminders as AppReminder[] | undefined),
    weightHistory: data.weightHistory || [],
    healthHistory: data.healthHistory || [],
    workoutHistory: data.workoutHistory || [],
    streakShields: data.streakShields ?? 0,
    dailyMissions: data.dailyMissions ?? { date: '', completedIds: [] },
    lastWeeklyReviewDate: data.lastWeeklyReviewDate ?? '',
  };
}

function buildBootstrapState(source: AppState): Partial<AppState> {
  return {
    name: source.name,
    email: source.email,
    photoURL: source.photoURL,
    gender: source.gender,
    dob: source.dob,
    height: source.height,
    weight: source.weight,
    weightGoal: source.weightGoal,
    experienceLevel: source.experienceLevel,
    xp: source.xp,
    xpPhysical: source.xpPhysical,
    xpMental: source.xpMental,
    settings: source.settings,
    customization: source.customization,
    lastLoginDate: source.lastLoginDate,
  };
}

export function readBootstrapState(uid: string): Partial<AppState> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(`${BOOTSTRAP_CACHE_PREFIX}:${uid}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BootstrapCachePayload;
    if (!parsed || parsed.uid !== uid) return null;
    if (Date.now() - parsed.ts > BOOTSTRAP_CACHE_TTL_MS) return null;
    return parsed.state || null;
  } catch {
    return null;
  }
}

/** Remove do aparelho o perfil em cache e as filas desta conta (B25). */
export function clearLocalAccountData(uid: string | null | undefined, keepPendingQueue: boolean) {
  if (typeof window === 'undefined') return;
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key) keys.push(key);
    }
    for (const key of keys) {
      const forUser = !!uid && key.endsWith(`:${uid}`);
      const isQueue = key.startsWith('flexoramind:sync:');
      if (key === 'flexoramind:last_auth_email' || (forUser && !(keepPendingQueue && isQueue))) localStorage.removeItem(key);
    }
    sessionStorage.clear();
  } catch {
    // Storage indisponível (modo privado): nada a limpar.
  }
}

export function writeBootstrapState(uid: string, state: AppState) {
  if (typeof window === 'undefined') return;
  try {
    const payload: BootstrapCachePayload = {
      uid,
      ts: Date.now(),
      state: buildBootstrapState(state),
    };
    localStorage.setItem(`${BOOTSTRAP_CACHE_PREFIX}:${uid}`, JSON.stringify(payload));
  } catch {
    // Ignore storage quota/private mode failures.
  }
}
