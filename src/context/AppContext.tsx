import React, { createContext, useContext, useState, useEffect } from 'react';
import { TOTAL_TASKS } from '../data/core/tasks';
import { resolveVibrationPreference, setVibrationLevel } from '../utils/haptic';

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  notifications: boolean;
  hydrationReminders?: boolean;
  notificationSound?: boolean;
  notificationVibration?: 'off' | 'light' | 'strong';
  hapticsEnabled?: boolean;
  allAnimations: boolean;
  animationProfile: 'auto' | 'full' | 'lite' | 'off';
  stepTrackingBackgroundMode: 'pause' | 'continue';
  quickAccess: string[];
  bottomNav: string[];
}

export type ThemeId =
  | 'default'
  | 'zen'
  | 'vidro'
  | 'frutiger-aero'
  | 'y2k'
  | 'moderno'
  | 'minimalist'
  | 'forest'
  | 'dreamcore'
  | 'gotico'
  | 'cartoon'
  | 'retro'
  | 'cyber-samurai'
  | 'solarpunk'
  | 'deep-sea';

/** A theme fully created by the user. Colors sync via Firestore; bgImageUrl points to Firebase Storage. */
export interface CustomTheme {
  /** Unique ID, e.g. `custom_1713900000000` */
  id: string;
  name: string;
  /** Light-mode colors */
  primaryLight: string;
  secondaryLight: string;
  accentLight: string;
  bgLight: string;
  cardLight: string;
  textLight: string;
  /** Dark-mode colors */
  primaryDark: string;
  secondaryDark: string;
  accentDark: string;
  bgDark: string;
  cardDark: string;
  textDark: string;
  /** Firebase Storage download URL for the optional background image (BETA) */
  bgImageUrl?: string;
  createdAt: string;
}

export interface CustomizationState {
  themeId: ThemeId | string;   // string allows custom theme IDs
  activeBadge: string;
  unlockedThemes: ThemeId[];
  unlockedBadges: string[];
  useThemeSounds: boolean;
  showThemeBackground: boolean;
  themeModes?: Record<string, 'light' | 'dark'>;
  bgOpacity?: number;
  glassBlur?: 'none' | 'soft' | 'strong';
  /** User-created custom themes, synced via Firestore + Firebase Storage */
  customThemes?: CustomTheme[];
  /** ID of the active custom theme when a custom theme is selected */
  activeCustomThemeId?: string | null;
}

export interface PomodoroState {
  running: boolean;
  time: number;
  phase: 'focus' | 'break';
  taskName: string;
}

export interface SelfCareTimerState {
  running: boolean;
  time: number;
}

export interface WorkoutTimerState {
  running: boolean;
  time: number;
}

export interface CustomMeal {
  id: string;
  type: string;
  name: string;
  kcal: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  ings: string[];
}

export interface AppState {
  name: string;
  email: string;
  role: 'student';
  dob: string;
  height: number;
  weight: number;
  gender: 'male' | 'female' | 'other';
  startDate: string;
  xp: number;
  xpPhysical: number;
  xpMental: number;
  days: Record<string, DayData>;
  diary: Record<string, DiaryEntry>;
  shopping: Record<string, boolean>;
  customShoppingItems?: string[];
  challenges: Record<string, boolean>;
  workouts: Record<string, string[]>;
  customMeals?: Record<string, CustomMeal[]>;
  hiddenSuggestions?: Record<string, string[]>;
  guiaPage: number;
  settings: AppSettings;
  photoURL: string;
  tutorialCompleted?: boolean;
  lastLoginDate?: string;
  deactivatedUntil?: string;
  scheduledDeletionDate?: string;
  weightGoal?: number;
  hydrationGoal?: number;
  weightHistory?: { date: string; weight: number }[];
  reminders?: AppReminder[];
  evolutionPhase?: number;
  experienceLevel?: 'beginner' | 'intermediate' | 'advanced';
  customWorkouts?: Record<'casa' | 'academia', CustomWorkout[]>;
  workoutHistory?: WorkoutSession[];
  dailyCheckins?: Record<string, { 
    date: string; 
    workoutDone?: boolean; 
    dietFollowed?: boolean; 
    weight?: number; 
    notes?: string; 
    sleepHours?: number; 
    sleepQuality?: number; 
    sleepNotes?: string; 
    mood?: number; 
    hydration?: number; 
    energy?: number; 
    gratitude?: string;
    steps?: number;
  }>;
  healthHistory?: HealthMetrics[];
  supplementLogs?: Record<string, SupplementLog[]>;
  calendarMigrationDone?: boolean;
  customization?: CustomizationState;
  isDeveloper?: boolean;
  favoriteExercises?: string[];
  streakShields?: number;
  dailyMissions?: { date: string; completedIds: string[] };
  lastWeeklyReviewDate?: string;
  trainingDays?: number[];
}

export interface HealthMetrics {
  date: string;
  weight: number;
  height: number;
  bmi: number;
  bodyFat?: number;
  leanMass?: number;
  bmr: number;
  tdee: number;
  activityLevel: number;
}

export interface SupplementLog {
  id: string;
  name: string;
  dosage: string;
  time: string;
  taken: boolean;
  frequency?: string;
  type?: string;
  notes?: string;
}

export interface AppReminder {
  id: string;
  time: string;
  frequency: string[];
  type: string;
  active: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CustomWorkout {
  id: string;
  title: string;
  days?: number[];
  exercises: { id: string; name: string; reps: string; desc: string; icon: React.ReactNode; image?: string; restTime?: number }[];
}

export interface WorkoutSet {
  id: string;
  type: 'W' | 'N';
  weight: number;
  reps: number;
  rpe?: number;
  completed: boolean;
}

export interface WorkoutSession {
  id: string;
  date: string;
  workoutTitle: string;
  duration: number;
  totalVolume: number;
  totalSets: number;
  exercises: {
    exerciseId: string;
    name: string;
    image?: string;
    notes?: string;
    sets: WorkoutSet[];
  }[];
}

export interface DayData {
  tasks: boolean[];
  completed: boolean;
  mood: number;
  energy: number;
}

export interface DiaryEntry {
  text: string;
  mood: number;
  energy: number;
  tags: string[];
  wc: number;
  ts: number;
}

const defaultState: AppState = {
  name: '',
  email: '',
  role: 'student',
  dob: '',
  height: 0,
  weight: 0,
  gender: 'other',
  startDate: new Date().toISOString().split('T')[0],
  xp: 0,
  xpPhysical: 0,
  xpMental: 0,
  days: {},
  diary: {},
  shopping: {},
  challenges: {},
  workouts: {},
  customMeals: {},
  hiddenSuggestions: {},
  guiaPage: 1,
  settings: {
    theme: 'system',
    notifications: true,
    hydrationReminders: true,
    notificationSound: false,
    notificationVibration: 'light',
    hapticsEnabled: false,
    allAnimations: true,
    animationProfile: 'full',
    stepTrackingBackgroundMode: 'pause',
    quickAccess: ['treinos', 'refeicoes', 'mental'],
    bottomNav: ['saude', 'treinos'],
  },
  photoURL: '',
  tutorialCompleted: false,
  lastLoginDate: new Date().toISOString(),
  weightGoal: 0,
  weightHistory: [],
  reminders: [],
  evolutionPhase: 1,
  experienceLevel: 'beginner',
  customWorkouts: { casa: [], academia: [] },
  workoutHistory: [],
  dailyCheckins: {},
  streakShields: 0,
  dailyMissions: { date: '', completedIds: [] },
  lastWeeklyReviewDate: '',
  trainingDays: [1, 3, 5],
  healthHistory: [],
  supplementLogs: {},
  customization: {
    themeId: 'default',
    activeBadge: '',
    unlockedThemes: ['default', 'zen', 'vidro', 'frutiger-aero', 'y2k', 'moderno', 'minimalist', 'forest'],
    unlockedBadges: [],
    useThemeSounds: false,
    showThemeBackground: false,
    themeModes: {},
    bgOpacity: 0.18,
    glassBlur: 'soft'
  }
};

const BOOTSTRAP_CACHE_PREFIX = 'flexoramind_bootstrap_v1';
const LEGACY_BOOTSTRAP_CACHE_PREFIX = 'zenfit_bootstrap_v1';
const BOOTSTRAP_CACHE_TTL_MS = 1000 * 60 * 60 * 24 * 14;

type BootstrapCachePayload = {
  uid: string;
  ts: number;
  state: Partial<AppState>;
};

function normalizeAnimationProfile(profile: AppSettings['animationProfile'] | undefined): AppSettings['animationProfile'] {
  if (profile === 'lite' || profile === 'off') return profile;
  return 'full';
}

function buildHydratedState(data: Partial<AppState>): AppState {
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
    isDeveloper: source.isDeveloper,
    lastLoginDate: source.lastLoginDate,
  };
}

function readBootstrapState(uid: string): Partial<AppState> | null {
  if (typeof window === 'undefined') return null;
  const storageKeys = [`${BOOTSTRAP_CACHE_PREFIX}:${uid}`, `${LEGACY_BOOTSTRAP_CACHE_PREFIX}:${uid}`];
  for (const cacheKey of storageKeys) {
    try {
      const raw = localStorage.getItem(cacheKey);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as BootstrapCachePayload;
      if (!parsed || parsed.uid !== uid) continue;
      if (Date.now() - parsed.ts > BOOTSTRAP_CACHE_TTL_MS) continue;

      if (cacheKey.startsWith(`${LEGACY_BOOTSTRAP_CACHE_PREFIX}:`)) {
        localStorage.setItem(`${BOOTSTRAP_CACHE_PREFIX}:${uid}`, raw);
      }
      return parsed.state || null;
    } catch {
      // Try next key.
    }
  }
  return null;
}

function writeBootstrapState(uid: string, state: AppState) {
  if (typeof window === 'undefined') return;
  try {
    const payload: BootstrapCachePayload = {
      uid,
      ts: Date.now(),
      state: buildBootstrapState(state),
    };
    const serialized = JSON.stringify(payload);
    localStorage.setItem(`${BOOTSTRAP_CACHE_PREFIX}:${uid}`, serialized);
    // Keep legacy key mirrored during migration to avoid regressions on rollback builds.
    localStorage.setItem(`${LEGACY_BOOTSTRAP_CACHE_PREFIX}:${uid}`, serialized);
  } catch {
    // Ignore storage quota/private mode failures.
  }
}

const SENSITIVE_FIELDS: Array<keyof AppState> = [
  'dob',
  'height',
  'weight',
  'gender',
  'startDate',
  'weightHistory',
  'healthHistory',
  'weightGoal',
  'hydrationGoal',
];
const SENSITIVE_FIELD_SET = new Set<string>(SENSITIVE_FIELDS as string[]);
const OMITTED_FIRESTORE_KEYS = new Set(['icon']);

function sanitizeForFirestore(value: unknown): unknown {
  if (value === undefined || typeof value === 'function' || typeof value === 'symbol') return undefined;
  if (value === null || typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => sanitizeForFirestore(item))
      .filter((item) => item !== undefined);
  }

  if (typeof value === 'object') {
    if (value && '$$typeof' in (value as Record<string, unknown>)) {
      return undefined;
    }

    const next: Record<string, unknown> = {};
    for (const [key, nestedValue] of Object.entries(value as Record<string, unknown>)) {
      if (OMITTED_FIRESTORE_KEYS.has(key)) continue;
      const sanitized = sanitizeForFirestore(nestedValue);
      if (sanitized !== undefined) {
        next[key] = sanitized;
      }
    }
    return next;
  }

  return undefined;
}

function splitPersistencePayload(state: AppState) {
  const publicRaw: Record<string, unknown> = {};
  const privateRaw: Record<string, unknown> = {};

  for (const [field, value] of Object.entries(state as unknown as Record<string, unknown>)) {
    if (SENSITIVE_FIELD_SET.has(field)) {
      privateRaw[field] = value;
      continue;
    }
    publicRaw[field] = value;
  }

  const publicSnapshot = JSON.stringify(sanitizeForFirestore(publicRaw) ?? {});
  const privateSnapshot = JSON.stringify(sanitizeForFirestore(privateRaw) ?? {});

  return {
    publicSnapshot,
    privateSnapshot,
    publicData: JSON.parse(publicSnapshot) as Record<string, unknown>,
    privateData: JSON.parse(privateSnapshot) as Record<string, unknown>,
  };
}

type PublicStatePatch = Partial<Omit<AppState, 'settings' | 'customization'>> & {
  settings?: Partial<AppSettings>;
  customization?: Partial<CustomizationState>;
};

function mergePublicStatePatch(baseState: AppState, patch: PublicStatePatch): AppState {
  const { settings, customization, ...rest } = patch;
  return {
    ...baseState,
    ...rest,
    settings: settings ? { ...baseState.settings, ...settings } : baseState.settings,
    customization: customization
      ? { ...(baseState.customization || defaultState.customization), ...customization } as CustomizationState
      : baseState.customization,
  };
}

function canWriteCloudState(currentUser: {
  emailVerified?: boolean;
  providerData?: Array<{ providerId?: string | null }>;
} | null | undefined) {
  if (!currentUser) return false;
  if (currentUser.emailVerified === true) return true;
  return currentUser.providerData?.some((provider) => provider.providerId === 'google.com') === true;
}

function isSyncMessage(message: string) {
  return /sincroniza|sess[aã]o|sessao|nuvem|permiss/i.test(message);
}

const REMINDER_WEEKDAY_CANONICAL = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] as const;
const REMINDER_WEEKDAY_MAP: Record<string, typeof REMINDER_WEEKDAY_CANONICAL[number]> = {
  dom: 'Dom',
  domingo: 'Dom',
  seg: 'Seg',
  segunda: 'Seg',
  ter: 'Ter',
  terca: 'Ter',
  terça: 'Ter',
  qua: 'Qua',
  quarta: 'Qua',
  qui: 'Qui',
  quinta: 'Qui',
  sex: 'Sex',
  sexta: 'Sex',
  sab: 'Sáb',
  sábado: 'Sáb',
  sabado: 'Sáb',
};

function stripDiacritics(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function normalizeReminderToken(value: string) {
  return stripDiacritics(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function normalizeReminderTime(time: string) {
  const match = /^(\d{1,2}):(\d{2})$/.exec((time || '').trim());
  if (!match) return '08:00';
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return '08:00';
  const safeHours = Math.min(23, Math.max(0, hours));
  const safeMinutes = Math.min(59, Math.max(0, minutes));
  return `${String(safeHours).padStart(2, '0')}:${String(safeMinutes).padStart(2, '0')}`;
}

function normalizeReminderFrequency(frequency: string[]) {
  const normalized = (frequency || [])
    .map((day) => REMINDER_WEEKDAY_MAP[normalizeReminderToken(day)])
    .filter(Boolean);

  const unique = Array.from(new Set(normalized));
  const withFallback = unique.length ? unique : ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'];

  return REMINDER_WEEKDAY_CANONICAL.filter((day) => withFallback.includes(day));
}

function normalizeReminderType(type: string) {
  const trimmed = (type || '').trim();
  return trimmed || 'Treino Geral';
}

function reminderSortScore(reminder: Pick<AppReminder, 'time' | 'type'>) {
  const [hours, minutes] = reminder.time.split(':').map(Number);
  const safeHours = Number.isFinite(hours) ? hours : 0;
  const safeMinutes = Number.isFinite(minutes) ? minutes : 0;
  return safeHours * 60 + safeMinutes;
}

function buildReminderFingerprint(reminder: Pick<AppReminder, 'time' | 'frequency' | 'type'>) {
  const sortedFrequency = [...reminder.frequency].sort().join('|');
  return `${reminder.time}::${reminder.type.toLowerCase()}::${sortedFrequency}`;
}

function createReminderId() {
  return `rem_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeReminderEntry(reminder: Partial<AppReminder> | null | undefined): AppReminder | null {
  if (!reminder) return null;

  const normalized: AppReminder = {
    id: (reminder.id || createReminderId()).trim(),
    time: normalizeReminderTime(reminder.time || ''),
    frequency: normalizeReminderFrequency(reminder.frequency || []),
    type: normalizeReminderType(reminder.type || ''),
    active: reminder.active !== false,
    createdAt: reminder.createdAt || undefined,
    updatedAt: reminder.updatedAt || undefined,
  };

  if (!normalized.id) {
    normalized.id = createReminderId();
  }

  return normalized;
}

function normalizeRemindersCollection(reminders: AppReminder[] | undefined) {
  const fingerprintMap = new Map<string, AppReminder>();

  for (const item of reminders || []) {
    const normalized = normalizeReminderEntry(item);
    if (!normalized) continue;
    fingerprintMap.set(buildReminderFingerprint(normalized), normalized);
  }

  return Array.from(fingerprintMap.values()).sort(
    (a, b) => reminderSortScore(a) - reminderSortScore(b) || a.type.localeCompare(b.type)
  );
}

function pickThemeCloudState(source: AppState) {
  const customization = source.customization || defaultState.customization;
  return {
    settings: {
      theme: source.settings.theme,
    },
    customization: {
      themeId: customization.themeId,
      showThemeBackground: customization.showThemeBackground,
      themeModes: customization.themeModes || {},
      bgOpacity: customization.bgOpacity,
      glassBlur: customization.glassBlur,
    },
  };
}

interface AppContextType {
  state: AppState;
  updateState: (updates: Partial<AppState>) => void;
  updateProfile: (updates: { name: string; dob: string; height: number; weight: number; gender: 'male' | 'female' | 'other'; photoURL: string }) => void;
  updateSettings: (updates: Partial<AppSettings>) => void;
  persistPublicState: (patch: PublicStatePatch) => Promise<void>;
  updateDailyCheckin: (date: string, data: Partial<NonNullable<AppState['dailyCheckins']>[string]>) => void;
  updateCustomization: (updates: Partial<CustomizationState>) => void;
  toggleTask: (day: number, taskIdx: number) => void;
  toggleChallenge: (challengeId: string) => void;
  saveDiary: (day: string | number, entry: DiaryEntry) => void;
  deleteDiary: (dayKey: string) => void;
  toggleWorkout: (day: number, exerciseId: string) => void;
  toggleShopping: (item: string) => void;
  addShoppingItem: (item: string) => void;
  clearShopping: () => void;
  clearHistory: () => void;
  awardXP: (amt: number, reason: string, type?: 'physical' | 'mental') => void;
  setGuiaPage: (page: number) => void;
  updateWeight: (weight: number) => void;
  setWeightGoal: (goal: number) => void;
  setHydrationGoal: (goal: number) => void;
  resetHydration: (date: string) => void;
  addReminder: (reminder: { time: string; frequency: string[]; type: string }) => void;
  toggleReminder: (id: string) => void;
  deleteReminder: (id: string) => void;
  saveCheckin: (checkin: { date: string; mood?: number; energy?: number; sleepHours?: number; sleepQuality?: number; sleepNotes?: string; gratitude?: string; workoutDone?: boolean; dietFollowed?: boolean; weight?: number; notes?: string; hydration?: number; steps?: number }) => void;
  updateSleep: (date: string, hours: number, quality: number, notes?: string) => void;
  updateHydration: (date: string, amount: number) => void;
  addHealthMetrics: (metrics: HealthMetrics) => void;
  editHealthMetric: (date: string, updatedMetrics: HealthMetrics) => void;
  logSupplement: (date: string, log: SupplementLog) => void;
  toggleSupplement: (date: string, logId: string) => void;
  deleteSupplement: (date: string, logId: string) => void;
  editSupplement: (date: string, log: SupplementLog) => void;
  setExperienceLevel: (level: 'beginner' | 'intermediate' | 'advanced') => void;
  setEvolutionPhase: (phase: number) => void;
  addCustomWorkout: (type: 'casa' | 'academia', workout: CustomWorkout) => void;
  deleteCustomWorkout: (type: 'casa' | 'academia', id: string) => void;
  addCustomMeal: (day: string, meal: Omit<CustomMeal, 'id'>) => void;
  updateCustomMeal: (day: string, meal: CustomMeal) => void;
  deleteCustomMeal: (day: string, mealId: string) => void;
  hideSuggestion: (day: string, suggestionId: string) => void;
  saveWorkoutSession: (session: WorkoutSession) => void;
  // updatePomodoro: (pomodoro: Partial<PomodoroState>) => void;
  // updateSelfCareTimer: (timer: Partial<SelfCareTimerState>) => void;
  // updateWorkoutTimer: (timer: Partial<WorkoutTimerState>) => void;
  unlockBadge: (badgeId: string) => void;
  toggleFavoriteExercise: (exerciseId: string) => void;
  user: User | null;
  isAuthReady: boolean;
  isDataLoaded: boolean;
  isDeveloper: boolean;
  error: string | null;
  setError: (error: string | null) => void;
  logout: () => void;
  deleteAccount: () => Promise<void>;
  deactivateAccount: (days: number) => Promise<void>;
  completeTutorial: () => void;
  completeDailyMission: (missionId: string) => void;
  awardStreakShield: () => void;
  dismissWeeklyReview: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

import { auth, db, signOut, doc, setDoc, updateDoc, deleteDoc, onSnapshot, handleFirestoreError, getFriendlyFirestoreErrorMessage, OperationType, deleteField } from '../firebase';
import { onAuthStateChanged, type User } from 'firebase/auth';

const _pendingBadgeDispatch = new Set<string>();

const LAST_AUTH_PROVIDER_KEY = 'flexoramind:last_auth_provider';
const LAST_AUTH_PROVIDER_KEY_LEGACY = 'zenfit:last_auth_provider';
const LAST_AUTH_EMAIL_KEY = 'flexoramind:last_auth_email';
const LAST_AUTH_EMAIL_KEY_LEGACY = 'zenfit:last_auth_email';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isDeletingAccount = React.useRef(false);
  const lastShownErrorRef = React.useRef<{ message: string; ts: number }>({ message: '', ts: 0 });

  const showUserError = React.useCallback((message: string | null) => {
    if (!message) {
      setError(null);
      return;
    }

    const normalized = message.trim();
    const now = Date.now();
    const cooldownMs = isSyncMessage(normalized) ? 30000 : 5000;

    if (
      
      lastShownErrorRef.current.message === normalized &&
      now - lastShownErrorRef.current.ts < cooldownMs
    ) {
      return;
    }

    lastShownErrorRef.current = { message: normalized, ts: now };
    setError(normalized);
  }, []);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  useEffect(() => {
    const handleAppError = (e: any) => {
      showUserError(e.detail || 'Ocorreu um erro inesperado');
    };
    window.addEventListener('app-error', handleAppError);
    return () => window.removeEventListener('app-error', handleAppError);
  }, [showUserError]);

  const [state, setState] = useState<AppState>(defaultState);
  const loadedUid = React.useRef<string | null>(null);
  const didHydrateOnceRef = React.useRef(false);
  const lastSavedPublicSnapshotRef = React.useRef('');
  const lastSavedPrivateSnapshotRef = React.useRef('');
  const lastSavedThemeSnapshotRef = React.useRef('');
  const [isDataLoadedPrivate, setIsDataLoadedPrivate] = useState(false);
  const isDeveloper = !!state.isDeveloper;

  // Keep haptic module in sync with user's vibration setting
  useEffect(() => {
    setVibrationLevel(resolveVibrationPreference(
      state.settings.hapticsEnabled,
      state.settings.notificationVibration,
    ));
  }, [state.settings.hapticsEnabled, state.settings.notificationVibration]);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (typeof window !== 'undefined' && currentUser) {
        const bestProvider =
          currentUser.providerData?.find((provider) => provider.providerId && provider.providerId !== 'firebase')
            ?.providerId ||
          currentUser.providerData?.[0]?.providerId ||
          '';
        if (bestProvider) {
          window.localStorage.setItem(LAST_AUTH_PROVIDER_KEY, bestProvider);
          window.localStorage.setItem(LAST_AUTH_PROVIDER_KEY_LEGACY, bestProvider);
        }
        if (currentUser.email) {
          const normalizedEmail = currentUser.email.toLowerCase();
          window.localStorage.setItem(LAST_AUTH_EMAIL_KEY, normalizedEmail);
          window.localStorage.setItem(LAST_AUTH_EMAIL_KEY_LEGACY, normalizedEmail);
        }
      }
      setUser(currentUser);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Firestore Sync
  useEffect(() => {
    if (!isAuthReady) return;

    setIsDataLoaded(false);
    setIsDataLoadedPrivate(false);
    didHydrateOnceRef.current = false;
    lastSavedPublicSnapshotRef.current = '';
    lastSavedPrivateSnapshotRef.current = '';
    lastSavedThemeSnapshotRef.current = '';

    if (user) {
      const docRef = doc(db, 'users', user.uid);
      const privateDocRef = doc(db, 'users', user.uid, 'private', 'data');
      let didResolvePublicSnapshot = false;
      let publicFallbackTimer: ReturnType<typeof setTimeout> | null = null;

      const clearPublicFallback = () => {
        if (publicFallbackTimer) {
          clearTimeout(publicFallbackTimer);
          publicFallbackTimer = null;
        }
      };

      // Fast bootstrap: unlock UI quickly with a tiny cached profile snapshot.
      const cachedBootstrap = readBootstrapState(user.uid);
      if (cachedBootstrap) {
        setState((prev) => ({
          ...prev,
          ...cachedBootstrap,
          settings: { ...prev.settings, ...(cachedBootstrap.settings || {}) },
          customization: { ...prev.customization, ...(cachedBootstrap.customization || {}) } as CustomizationState,
        }));
        setIsDataLoaded(true);
      }

      // Safety timeout: avoid long blocking spinner when network/cache is slow.
      publicFallbackTimer = setTimeout(() => {
        if (didResolvePublicSnapshot) return;
        const currentUser = auth.currentUser;
        setState((prev) => ({
          ...prev,
          name: prev.name || currentUser?.displayName || '',
          email: prev.email || currentUser?.email || '',
          photoURL: prev.photoURL || currentUser?.photoURL || '',
        }));
        setIsDataLoaded(true);
      }, 2500);

      // Listen to Public Data
      const unsubscribePublic = onSnapshot(docRef, (docSnap) => {
        didResolvePublicSnapshot = true;
        clearPublicFallback();

        if (docSnap.exists()) {
          const data = docSnap.data() as AppState;
          
          // Check for deactivation - Logging in reactivates the account
          if (data.deactivatedUntil) {
            const deactivationDate = new Date(data.deactivatedUntil);
            if (deactivationDate > new Date()) {
              setTimeout(() => {
                updateDoc(docRef, { 
                  deactivatedUntil: deleteField(), 
                  scheduledDeletionDate: deleteField() 
                }).catch(err => console.error("Error reactivating:", err));
                setError('Bem-vindo de volta! Sua conta foi reativada.');
              }, 1000);
              delete data.deactivatedUntil;
              delete data.scheduledDeletionDate;
            }
          }

          const today = new Date().toISOString();
          const syncUser = auth.currentUser || user;
          if (
            canWriteCloudState(syncUser) &&
            (!data.lastLoginDate || data.lastLoginDate.split('T')[0] !== today.split('T')[0])
          ) {
            setDoc(docRef, { lastLoginDate: today }, { merge: true }).catch(err =>
              handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`, { suppressUserEvent: true })
            );
            data.lastLoginDate = today;
          }
          
          // First hydrate for this uid can be merged from defaults directly
          // to avoid expensive deep copies from previous in-memory state.
          if (loadedUid.current !== user.uid) {
            const hydrated = buildHydratedState(data);
            setState(hydrated);
            writeBootstrapState(user.uid, hydrated);
          } else {
            setState((prev) => ({
              ...prev,
              ...data,
              settings: { ...prev.settings, ...(data.settings || {}) },
              customization: { ...prev.customization, ...(data.customization || {}) } as CustomizationState,
              days: { ...prev.days, ...(data.days || {}) },
              diary: { ...prev.diary, ...(data.diary || {}) },
              shopping: { ...prev.shopping, ...(data.shopping || {}) },
              challenges: { ...prev.challenges, ...(data.challenges || {}) },
              workouts: { ...prev.workouts, ...(data.workouts || {}) },
              customMeals: { ...prev.customMeals, ...(data.customMeals || {}) },
              hiddenSuggestions: { ...prev.hiddenSuggestions, ...(data.hiddenSuggestions || {}) },
              customWorkouts: { ...prev.customWorkouts, ...(data.customWorkouts || {}) } as Record<'casa' | 'academia', CustomWorkout[]>,
              dailyCheckins: { ...prev.dailyCheckins, ...(data.dailyCheckins || {}) },
              supplementLogs: { ...prev.supplementLogs, ...(data.supplementLogs || {}) },
            }));
            writeBootstrapState(user.uid, buildHydratedState(data));
          }
          loadedUid.current = user.uid;
          setIsDataLoaded(true);
        } else {
          if (isDeletingAccount.current) return;
          // Filter sensitivity out for new root doc
          const publicOnly: Record<string, unknown> = { ...defaultState };
          SENSITIVE_FIELDS.forEach(f => delete publicOnly[f]);

          // Seed profile from Firebase Auth (important for Google login: name, email, photo)
          const currentUser = auth.currentUser;
          if (currentUser) {
            if (currentUser.displayName) publicOnly.name = currentUser.displayName;
            if (currentUser.email) publicOnly.email = currentUser.email;
            if (currentUser.photoURL) publicOnly.photoURL = currentUser.photoURL;
          }
          
          const sanitizedSeed = (sanitizeForFirestore(publicOnly) as Partial<AppState>) || {};
          setDoc(docRef, sanitizedSeed).catch(err =>
            handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}`, { suppressUserEvent: true })
          );
          const next = buildHydratedState(sanitizedSeed);
          setState(next);
          loadedUid.current = user.uid;
          writeBootstrapState(user.uid, next);
          setIsDataLoaded(true);
        }
      }, (error) => {
        didResolvePublicSnapshot = true;
        clearPublicFallback();

        handleFirestoreError(error, OperationType.GET, `users/${user.uid}`, { suppressUserEvent: true });

        if (cachedBootstrap) {
          setState((prev) => ({
            ...prev,
            ...cachedBootstrap,
            settings: { ...prev.settings, ...(cachedBootstrap.settings || {}) },
            customization: { ...prev.customization, ...(cachedBootstrap.customization || {}) } as CustomizationState,
          }));
          showUserError('Não foi possível sincronizar com a nuvem agora. Exibindo os últimos dados salvos neste dispositivo.');
        } else {
          showUserError(getFriendlyFirestoreErrorMessage(error, OperationType.GET, `users/${user.uid}`));
        }
        setIsDataLoaded(true);
      });

      // Listen to Private Data
      const unsubscribePrivate = onSnapshot(privateDocRef, (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          setState(prev => ({ ...prev, ...data }));
        }
        setIsDataLoadedPrivate(true);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, `users/${user.uid}/private/data`, { suppressUserEvent: true });
        console.warn('Private data access restricted or not found', error);
        setIsDataLoadedPrivate(true);
      });

      return () => {
        clearPublicFallback();
        unsubscribePublic();
        unsubscribePrivate();
      };
    } else {
      setState(defaultState);
      loadedUid.current = null;
      setIsDataLoaded(true);
      setIsDataLoadedPrivate(true);
    }
  }, [user, isAuthReady]);

  // Combined Loading State
  const isFullyLoaded = isDataLoaded && isDataLoadedPrivate;

  // Save to Firestore with debounce
  useEffect(() => {
    if (!isFullyLoaded) return; 

    if (!user || loadedUid.current !== user.uid || !canWriteCloudState(user)) {
      return;
    }

    const timeoutId = setTimeout(() => {
      const docRef = doc(db, 'users', user.uid);
      const privateDocRef = doc(db, 'users', user.uid, 'private', 'data');
      const {
        publicSnapshot,
        privateSnapshot,
        publicData,
        privateData,
      } = splitPersistencePayload(state);

      // First fully-loaded render comes from Firestore hydration.
      // Skip an immediate write-back and just cache the payload.
      if (!didHydrateOnceRef.current) {
        didHydrateOnceRef.current = true;
        lastSavedPublicSnapshotRef.current = publicSnapshot;
        lastSavedPrivateSnapshotRef.current = privateSnapshot;
        return;
      }

      // Avoid redundant writes when the payload did not change.
      if (
        publicSnapshot === lastSavedPublicSnapshotRef.current &&
        privateSnapshot === lastSavedPrivateSnapshotRef.current
      ) {
        return;
      }

      Promise.all([
        setDoc(docRef, publicData, { merge: true }),
        setDoc(privateDocRef, privateData, { merge: true }),
      ])
        .then(() => {
          lastSavedPublicSnapshotRef.current = publicSnapshot;
          lastSavedPrivateSnapshotRef.current = privateSnapshot;
          writeBootstrapState(user.uid, state);
        })
        .catch((err) => {
          handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`, { suppressUserEvent: true });
        });
    }, 900);

    return () => clearTimeout(timeoutId);
  }, [state, user, isFullyLoaded]);

  // Theme state is synced independently with a shorter debounce to improve cross-device consistency.
  useEffect(() => {
    if (!isFullyLoaded) return;
    if (!user || loadedUid.current !== user.uid || !canWriteCloudState(user)) return;

    const themePatch = pickThemeCloudState(state);
    const sanitizedThemePatch = sanitizeForFirestore(themePatch) as Record<string, unknown> | undefined;
    if (!sanitizedThemePatch) return;

    const themeSnapshot = JSON.stringify(sanitizedThemePatch);
    if (!didHydrateOnceRef.current && !lastSavedThemeSnapshotRef.current) {
      lastSavedThemeSnapshotRef.current = themeSnapshot;
      return;
    }

    if (themeSnapshot === lastSavedThemeSnapshotRef.current) return;

    const timeoutId = setTimeout(() => {
      setDoc(doc(db, 'users', user.uid), sanitizedThemePatch, { merge: true })
        .then(() => {
          lastSavedThemeSnapshotRef.current = themeSnapshot;
        })
        .catch((err) => {
          handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`, { suppressUserEvent: true });
        });
    }, 280);

    return () => clearTimeout(timeoutId);
  }, [
    isFullyLoaded,
    state.customization?.bgOpacity,
    state.customization?.glassBlur,
    state.customization?.showThemeBackground,
    state.customization?.themeId,
    state.customization?.themeModes,
    state.settings.theme,
    user,
  ]);

  // No theme transition necessary anymore

  const updateState = React.useCallback((updates: Partial<AppState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  const updateProfile = React.useCallback((updates: { name: string; dob: string; height: number; weight: number; gender: 'male' | 'female' | 'other'; photoURL: string }) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  const updateSettings = React.useCallback((updates: Partial<AppSettings>) => {
    setState((prev) => {
      const newSettings = { ...prev.settings, ...updates };
      
      
      return {
        ...prev,
        settings: newSettings,
      };
    });
  }, []);

  const persistPublicState = React.useCallback(async (patch: PublicStatePatch) => {
    setState((prev) => mergePublicStatePatch(prev, patch));

    if (!user || loadedUid.current !== user.uid) {
      return;
    }

    const nextState = mergePublicStatePatch(state, patch);
    if (!canWriteCloudState(user)) {
      writeBootstrapState(user.uid, nextState);
      return;
    }

    const { settings, customization, ...rest } = patch;
    const publicPatch: Record<string, unknown> = {};

    for (const [field, value] of Object.entries(rest as Record<string, unknown>)) {
      if (SENSITIVE_FIELD_SET.has(field)) continue;
      publicPatch[field] = value;
    }

    if (settings) publicPatch.settings = nextState.settings;
    if (customization) publicPatch.customization = nextState.customization;

    const sanitizedPublicPatch = sanitizeForFirestore(publicPatch) as Record<string, unknown> | undefined;
    if (!sanitizedPublicPatch || Object.keys(sanitizedPublicPatch).length === 0) {
      return;
    }

    try {
      await setDoc(doc(db, 'users', user.uid), sanitizedPublicPatch, { merge: true });
      const { publicSnapshot } = splitPersistencePayload(nextState);
      lastSavedPublicSnapshotRef.current = publicSnapshot;
      writeBootstrapState(user.uid, nextState);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      throw err;
    }
  }, [state, user]);

  const updateDailyCheckin = React.useCallback((date: string, data: Partial<NonNullable<AppState['dailyCheckins']>[string]>) => {
    setState((prev) => ({
      ...prev,
      dailyCheckins: {
        ...prev.dailyCheckins,
        [date]: {
          ...(prev.dailyCheckins?.[date] || { date }),
          ...data
        }
      }
    }));
  }, []);

  const updateCustomization = React.useCallback((updates: Partial<CustomizationState>) => {
    setState((prev) => ({
      ...prev,
      customization: {
        ...(prev.customization || {
          themeId: 'default',
          activeBadge: '',
          unlockedThemes: ['default', 'zen', 'vidro', 'frutiger-aero', 'y2k'],
          unlockedBadges: [],
          useThemeSounds: false,
          showThemeBackground: false,
          themeModes: {},
          bgOpacity: 0.18,
          glassBlur: 'soft'
        }),
        ...updates
      }
    }));
  }, []);

  const awardXP = React.useCallback((amt: number, _reason: string, type: 'physical' | 'mental' = 'physical') => {
    setState((prev) => ({ 
      ...prev, 
      xp: prev.xp + amt,
      xpPhysical: type === 'physical' ? (prev.xpPhysical || 0) + amt : (prev.xpPhysical || 0),
      xpMental: type === 'mental' ? (prev.xpMental || 0) + amt : (prev.xpMental || 0)
    }));
  }, []);


  const toggleTask = React.useCallback((day: number, taskIdx: number) => {
    setState((prev) => {
      const dayKey = String(day);
      const dayData = prev.days[dayKey] || { tasks: new Array(TOTAL_TASKS).fill(false), completed: false, mood: 0, energy: 0 };
      const newTasks = [...dayData.tasks];
      newTasks[taskIdx] = !newTasks[taskIdx];
      
      const doneCount = newTasks.filter(Boolean).length;
      const completed = doneCount === TOTAL_TASKS;

      return {
        ...prev,
        days: {
          ...prev.days,
          [dayKey]: { ...dayData, tasks: newTasks, completed },
        },
      };
    });
  }, []);

  const toggleChallenge = React.useCallback((challengeId: string) => {
    setState((prev) => ({
      ...prev,
      challenges: { ...prev.challenges, [challengeId]: !prev.challenges[challengeId] },
    }));
  }, []);

  const saveDiary = React.useCallback((day: string | number, entry: DiaryEntry) => {
    const dayKey = String(day);
    setState((prev) => ({
      ...prev,
      diary: { ...prev.diary, [dayKey]: entry },
      days: {
        ...prev.days,
        [dayKey]: { ...(prev.days[dayKey] || { tasks: new Array(TOTAL_TASKS).fill(false), completed: false }), mood: entry.mood, energy: entry.energy },
      },
    }));
  }, []);

  const deleteDiary = React.useCallback((dayKey: string) => {
    setState((prev) => {
      const newDiary = { ...prev.diary };
      delete newDiary[dayKey];
      return { ...prev, diary: newDiary };
    });
  }, []);

  const toggleWorkout = React.useCallback((day: number, exerciseId: string) => {
    setState((prev) => {
      const dayKey = String(day);
      const currentWorkouts = prev.workouts[dayKey] || [];
      const isAdding = !currentWorkouts.includes(exerciseId);
      const newWorkouts = isAdding
        ? [...currentWorkouts, exerciseId]
        : currentWorkouts.filter(id => id !== exerciseId);
      
      const amt = isAdding ? 15 : -15;

      return {
        ...prev,
        xp: prev.xp + amt,
        xpPhysical: (prev.xpPhysical || 0) + amt,
        workouts: {
          ...prev.workouts,
          [dayKey]: newWorkouts,
        },
      };
    });
  }, []);

  const toggleShopping = React.useCallback((item: string) => {
    setState((prev) => ({
      ...prev,
      shopping: { ...prev.shopping, [item]: !prev.shopping[item] },
    }));
  }, []);

  const addShoppingItem = React.useCallback((item: string) => {
    setState((prev) => ({
      ...prev,
      customShoppingItems: [...(prev.customShoppingItems || []), item],
    }));
  }, []);

  const clearShopping = React.useCallback(() => {
    setState((prev) => ({ ...prev, shopping: {}, customShoppingItems: [] }));
  }, []);
  
  const clearHistory = React.useCallback(async () => {

    setState((prev) => ({
      ...prev,
      days: {},
      diary: {},
      workouts: {},
      dailyCheckins: {},
      healthHistory: [],
      weightHistory: [],
      supplementLogs: {},
      shopping: {},
      challenges: {},
      customWorkouts: { casa: [], academia: [] },
      workoutHistory: [],
      weight: 0,
      height: prev.height,
      weightGoal: 0,
      hydrationGoal: 2000,
      xp: prev.xp,
      xpPhysical: prev.xpPhysical,
      xpMental: prev.xpMental,
    }));

    if (user) {
      const publicDocRef = doc(db, 'users', user.uid);
      const privateDocRef = doc(db, 'users', user.uid, 'private', 'data');
      
      await updateDoc(publicDocRef, {
        days: {},
        diary: {},
        workouts: {},
        dailyCheckins: {},
        supplementLogs: {},
        shopping: {},
        challenges: {},
        customWorkouts: { casa: [], academia: [] },
        workoutHistory: [],
      }).catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`));

      await updateDoc(privateDocRef, {
        weight: 0,
        weightGoal: 0,
        hydrationGoal: 2000,
        weightHistory: [],
        healthHistory: [],
      }).catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/private/data`));
    }
  }, [user]);

  const setGuiaPage = React.useCallback((page: number) => {
    setState((prev) => ({ ...prev, guiaPage: page }));
  }, []);

  const updateWeight = React.useCallback((weight: number) => {
    setState((prev) => {
      const newHistory = [...(prev.weightHistory || []), { date: new Date().toISOString(), weight }];
      
      // Calculate new health metrics
      const h = prev.height > 3 ? prev.height / 100 : prev.height;
      const bmi = weight / Math.pow(h, 2);
      
      const birthDate = new Date(prev.dob);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
      
      const bmr = prev.gender === 'male' 
        ? (10 * weight) + (6.25 * (h * 100)) - (5 * age) + 5
        : (10 * weight) + (6.25 * (h * 100)) - (5 * age) - 161;
      
      const latestMetrics = prev.healthHistory?.[prev.healthHistory.length - 1];
      const activityLevel = latestMetrics?.activityLevel || 1.2;
      const tdee = Math.round(bmr * activityLevel);

      const newHealthMetric: HealthMetrics = {
        date: new Date().toISOString(),
        weight,
        height: prev.height,
        bmi: Number(bmi.toFixed(1)),
        bmr,
        tdee,
        activityLevel
      };

      return { 
        ...prev, 
        weight, 
        weightHistory: newHistory,
        healthHistory: [...(prev.healthHistory || []), newHealthMetric]
      };
    });
  }, []);

  const setWeightGoal = React.useCallback((goal: number) => {
    setState((prev) => ({ ...prev, weightGoal: goal }));
  }, []);

  const setHydrationGoal = React.useCallback((goal: number) => {
    setState((prev) => ({ ...prev, hydrationGoal: goal }));
  }, []);

  const resetHydration = React.useCallback((date: string) => {
    setState((prev) => {
      const currentCheckin = prev.dailyCheckins?.[date] || { 
        date, 
        workoutDone: false, 
        dietFollowed: false,
        hydration: 0 
      };
      return {
        ...prev,
        dailyCheckins: {
          ...(prev.dailyCheckins || {}),
          [date]: { ...currentCheckin, hydration: 0 }
        }
      };
    });
  }, []);

  const addReminder = React.useCallback((reminder: { time: string; frequency: string[]; type: string }) => {
    setState((prev) => {
      const nowIso = new Date().toISOString();
      const normalizedReminder: AppReminder = {
        id: createReminderId(),
        time: normalizeReminderTime(reminder.time),
        frequency: normalizeReminderFrequency(reminder.frequency),
        type: normalizeReminderType(reminder.type),
        active: true,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const currentReminders = prev.reminders || [];
      const fingerprint = buildReminderFingerprint(normalizedReminder);
      const duplicate = currentReminders.find((item) => buildReminderFingerprint(item) === fingerprint);

      if (duplicate) {
        return {
          ...prev,
          reminders: currentReminders
            .map((item) =>
              item.id === duplicate.id
                ? {
                    ...item,
                    active: true,
                    updatedAt: nowIso,
                  }
                : item
            )
            .sort((a, b) => reminderSortScore(a) - reminderSortScore(b) || a.type.localeCompare(b.type)),
        };
      }

      return {
        ...prev,
        reminders: [...currentReminders, normalizedReminder].sort(
          (a, b) => reminderSortScore(a) - reminderSortScore(b) || a.type.localeCompare(b.type)
        ),
      };
    });
  }, []);

  const toggleReminder = React.useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      reminders: (prev.reminders || []).map((reminder) =>
        reminder.id === id
          ? { ...reminder, active: !reminder.active, updatedAt: new Date().toISOString() }
          : reminder
      ),
    }));
  }, []);

  const deleteReminder = React.useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      reminders: (prev.reminders || []).filter((reminder) => reminder.id !== id),
    }));
  }, []);

  const saveCheckin = React.useCallback((checkin: { date: string; mood?: number; energy?: number; sleepHours?: number; sleepQuality?: number; sleepNotes?: string; gratitude?: string; workoutDone?: boolean; dietFollowed?: boolean; weight?: number; notes?: string; hydration?: number; steps?: number }) => {
    setState((prev) => ({
      ...prev,
      dailyCheckins: {
        ...(prev.dailyCheckins || {}),
        [checkin.date]: {
          ...(prev.dailyCheckins?.[checkin.date] || {}),
          ...checkin
        }
      }
    }));
  }, []);

  const updateSleep = React.useCallback((date: string, hours: number, quality: number, notes?: string) => {
    setState((prev) => ({
      ...prev,
      dailyCheckins: {
        ...(prev.dailyCheckins || {}),
        [date]: {
          ...(prev.dailyCheckins?.[date] || { date }),
          sleepHours: hours,
          sleepQuality: quality,
          sleepNotes: notes
        }
      }
    }));
  }, []);

  const updateHydration = React.useCallback((date: string, amount: number) => {
    setState((prev) => {
      const currentCheckin = prev.dailyCheckins?.[date] || { 
        date, 
        workoutDone: false, 
        dietFollowed: false,
        hydration: 0 
      };
      const newHydration = (currentCheckin.hydration || 0) + amount;
      return {
        ...prev,
        dailyCheckins: {
          ...(prev.dailyCheckins || {}),
          [date]: { ...currentCheckin, hydration: newHydration }
        }
      };
    });
  }, []);

  const addHealthMetrics = React.useCallback((metrics: HealthMetrics) => {
    setState((prev) => ({
      ...prev,
      healthHistory: [...(prev.healthHistory || []), metrics],
      weight: metrics.weight,
      weightHistory: [...(prev.weightHistory || []), { date: metrics.date, weight: metrics.weight }]
    }));
  }, []);

  const editHealthMetric = React.useCallback((date: string, updatedMetrics: HealthMetrics) => {
    setState((prev) => ({
      ...prev,
      healthHistory: (prev.healthHistory || []).map(m => m.date === date ? updatedMetrics : m),
      weight: updatedMetrics.weight,
      weightHistory: (prev.weightHistory || []).map(w => w.date === date ? { date: updatedMetrics.date, weight: updatedMetrics.weight } : w)
    }));
  }, []);

  const logSupplement = React.useCallback((date: string, log: SupplementLog) => {
    setState((prev) => {
      const dayLogs = prev.supplementLogs?.[date] || [];
      return {
        ...prev,
        supplementLogs: {
          ...(prev.supplementLogs || {}),
          [date]: [...dayLogs, log]
        }
      };
    });
  }, []);

  const toggleSupplement = React.useCallback((date: string, logId: string) => {
    setState((prev) => {
      const dayLogs = prev.supplementLogs?.[date] || [];
      const newLogs = dayLogs.map(l => l.id === logId ? { ...l, taken: !l.taken } : l);
      return {
        ...prev,
        supplementLogs: {
          ...(prev.supplementLogs || {}),
          [date]: newLogs
        }
      };
    });
  }, []);

  const deleteSupplement = React.useCallback((date: string, logId: string) => {
    setState((prev) => {
      const dayLogs = prev.supplementLogs?.[date] || [];
      const newLogs = dayLogs.filter(l => l.id !== logId);
      return {
        ...prev,
        supplementLogs: {
          ...(prev.supplementLogs || {}),
          [date]: newLogs
        }
      };
    });
  }, []);

  const editSupplement = React.useCallback((date: string, log: SupplementLog) => {
    setState((prev) => {
      const dayLogs = prev.supplementLogs?.[date] || [];
      const newLogs = dayLogs.map(l => l.id === log.id ? log : l);
      return {
        ...prev,
        supplementLogs: {
          ...(prev.supplementLogs || {}),
          [date]: newLogs
        }
      };
    });
  }, []);

  const setExperienceLevel = React.useCallback((level: 'beginner' | 'intermediate' | 'advanced') => {
    setState((prev) => ({ ...prev, experienceLevel: level }));
  }, []);

  const setEvolutionPhase = React.useCallback((phase: number) => {
    setState((prev) => ({ ...prev, evolutionPhase: phase }));
  }, []);

  const addCustomWorkout = React.useCallback((type: 'casa' | 'academia', workout: CustomWorkout) => {
    setState((prev) => ({
      ...prev,
      customWorkouts: {
        ...(prev.customWorkouts || { casa: [], academia: [] }),
        [type]: [...(prev.customWorkouts?.[type] || []), workout]
      }
    }));
  }, []);

  const deleteCustomWorkout = React.useCallback((type: 'casa' | 'academia', id: string) => {
    setState((prev) => ({
      ...prev,
      customWorkouts: {
        ...(prev.customWorkouts || { casa: [], academia: [] }),
        [type]: (prev.customWorkouts?.[type] || []).filter(w => w.id !== id)
      }
    }));
  }, []);

  const addCustomMeal = React.useCallback((day: string, meal: Omit<CustomMeal, 'id'>) => {
    setState((prev) => {
      const newMeal = { ...meal, id: `meal_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}` };
      const currentDayMeals = prev.customMeals?.[day] || [];
      return {
        ...prev,
        customMeals: {
          ...(prev.customMeals || {}),
          [day]: [...currentDayMeals, newMeal]
        }
      };
    });
  }, []);

  const deleteCustomMeal = React.useCallback((day: string, mealId: string) => {
    setState((prev) => ({
      ...prev,
      customMeals: {
        ...(prev.customMeals || {}),
        [day]: (prev.customMeals?.[day] || []).filter(m => m.id !== mealId)
      }
    }));
  }, []);

  const updateCustomMeal = React.useCallback((day: string, meal: CustomMeal) => {
    setState((prev) => {
      const currentDayMeals = prev.customMeals?.[day] || [];
      return {
        ...prev,
        customMeals: {
          ...(prev.customMeals || {}),
          [day]: currentDayMeals.map(m => m.id === meal.id ? meal : m)
        }
      };
    });
  }, []);

  const hideSuggestion = React.useCallback((day: string, suggestionId: string) => {
    setState((prev) => {
      const currentDayHidden = prev.hiddenSuggestions?.[day] || [];
      return {
        ...prev,
        hiddenSuggestions: {
          ...(prev.hiddenSuggestions || {}),
          [day]: [...currentDayHidden, suggestionId]
        }
      };
    });
  }, []);

  const saveWorkoutSession = React.useCallback((session: WorkoutSession) => {
    setState((prev) => ({
      ...prev,
      workoutHistory: [session, ...(prev.workoutHistory || [])].slice(0, 50),
      xp: prev.xp + 50,
      xpPhysical: (prev.xpPhysical || 0) + 50
    }));
  }, []);

  const toggleFavoriteExercise = React.useCallback((exerciseId: string) => {
    setState((prev) => {
      const curr = prev.favoriteExercises || [];
      const next = curr.includes(exerciseId)
        ? curr.filter((id) => id !== exerciseId)
        : [...curr, exerciseId];
      return { ...prev, favoriteExercises: next };
    });
  }, []);

  // Global Timers Logic
  // Timer logic removed to TimerContext

  const unlockBadge = React.useCallback((badgeId: string) => {
    setState((prev) => {
      const current = prev.customization?.unlockedBadges || [];
      if (current.includes(badgeId)) return prev;
      if (!_pendingBadgeDispatch.has(badgeId)) {
        _pendingBadgeDispatch.add(badgeId);
        queueMicrotask(() => {
          _pendingBadgeDispatch.delete(badgeId);
          window.dispatchEvent(new CustomEvent('badge-unlocked', { detail: { badgeId } }));
        });
      }
      return {
        ...prev,
        customization: {
          ...(prev.customization || {
            themeId: 'default',
            activeBadge: '',
            unlockedThemes: ['default', 'vidro'],
            unlockedBadges: [],
            useThemeSounds: false,
            showThemeBackground: false,
            themeModes: {},
            bgOpacity: 0.18,
            glassBlur: 'soft'
          }),
          unlockedBadges: [...current, badgeId]
        }
      };
    });
  }, []);

  const completeTutorial = React.useCallback(() => {
    setState((prev) => ({ ...prev, tutorialCompleted: true }));
  }, []);

  const completeDailyMission = React.useCallback((missionId: string) => {
    const todayDate = new Date().toISOString().split('T')[0];
    setState((prev) => {
      const dm = prev.dailyMissions || { date: '', completedIds: [] };
      const isToday = dm.date === todayDate;
      const currentIds = isToday ? dm.completedIds : [];
      if (currentIds.includes(missionId)) return prev;
      return { ...prev, dailyMissions: { date: todayDate, completedIds: [...currentIds, missionId] } };
    });
  }, []);

  const awardStreakShield = React.useCallback(() => {
    setState((prev) => ({ ...prev, streakShields: Math.min(3, (prev.streakShields ?? 0) + 1) }));
  }, []);

  const dismissWeeklyReview = React.useCallback(() => {
    const today = new Date().toISOString().split('T')[0];
    setState((prev) => ({ ...prev, lastWeeklyReviewDate: today }));
  }, []);

  const logout = React.useCallback(() => {
    signOut(auth);
    // We don't call setState(defaultState) here to avoid race conditions with Firestore save.
    // The onAuthStateChanged -> onSnapshot effect will handle resetting the state.
  }, []);

  const deleteAccount = React.useCallback(async () => {
    if (user) {
      isDeletingAccount.current = true;
      try {
        const uid = user.uid;
        // Delete Firestore documents first
        await deleteDoc(doc(db, 'users', uid, 'private', 'data'));
        await deleteDoc(doc(db, 'users', uid));
        // Delete Firebase Auth user
        await user.delete();
        // onAuthStateChanged will fire and reset app state automatically
      } catch (error: any) {
        isDeletingAccount.current = false;
        console.error('Error deleting account:', error);
        if (error.code === 'auth/requires-recent-login') {
          throw error;
        }
        handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}`);
        throw error;
      }
    }
  }, [user]);

  const deactivateAccount = React.useCallback(async (days: number) => {
    if (user) {
      try {
        const until = new Date();
        until.setDate(until.getDate() + days);
        const dateStr = until.toISOString();

        const deletionDate = new Date();
        deletionDate.setDate(deletionDate.getDate() + 30);
        const deletionDateStr = deletionDate.toISOString();

        await updateDoc(doc(db, 'users', user.uid), {
          deactivatedUntil: dateStr,
          scheduledDeletionDate: deletionDateStr,
        });

        // Logout immediately — onAuthStateChanged resets app state
        logout();
      } catch (error: any) {
        console.error('Error deactivating account:', error);
        handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
        throw error;
      }
    }
  }, [user, logout]);

  const contextValue = React.useMemo(() => ({ 
    state, updateState, updateProfile, updateSettings, persistPublicState, updateDailyCheckin, toggleTask, toggleChallenge, 
    saveDiary, deleteDiary, toggleWorkout, toggleShopping, addShoppingItem, clearShopping, clearHistory, awardXP, setGuiaPage,
    updateWeight, setWeightGoal, setHydrationGoal, resetHydration, addReminder, toggleReminder, deleteReminder, 
    saveCheckin, updateSleep, updateHydration, addHealthMetrics, editHealthMetric, logSupplement, toggleSupplement, deleteSupplement, editSupplement, setExperienceLevel, setEvolutionPhase,
    addCustomWorkout, deleteCustomWorkout, addCustomMeal, updateCustomMeal, deleteCustomMeal, hideSuggestion, saveWorkoutSession, updateCustomization, unlockBadge, toggleFavoriteExercise,
    user, isAuthReady, isDataLoaded, isDeveloper, error, setError, logout, deleteAccount, deactivateAccount, completeTutorial,
    completeDailyMission, awardStreakShield, dismissWeeklyReview
  }), [
    state, updateState, updateProfile, updateSettings, persistPublicState, updateDailyCheckin, toggleTask, toggleChallenge, 
    saveDiary, deleteDiary, toggleWorkout, toggleShopping, addShoppingItem, clearShopping, clearHistory, awardXP, setGuiaPage, 
    updateWeight, setWeightGoal, setHydrationGoal, resetHydration, addReminder, toggleReminder, deleteReminder, 
    saveCheckin, updateSleep, updateHydration, addHealthMetrics, editHealthMetric, logSupplement, toggleSupplement, deleteSupplement, editSupplement, setExperienceLevel, setEvolutionPhase,
    addCustomWorkout, deleteCustomWorkout, addCustomMeal, updateCustomMeal, deleteCustomMeal, hideSuggestion, saveWorkoutSession, updateCustomization, unlockBadge, toggleFavoriteExercise,
    user, isAuthReady, isDataLoaded, isDeveloper, error, setError, logout, deleteAccount, deactivateAccount, completeTutorial,
    completeDailyMission, awardStreakShield, dismissWeeklyReview
  ]);

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
}
