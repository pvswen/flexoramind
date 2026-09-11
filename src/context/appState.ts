import type React from 'react';
import { localDateKey } from '../utils/dateKey';

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  notifications: boolean;
  hydrationReminders?: boolean;
  notificationSound?: boolean;
  notificationVibration?: 'off' | 'light' | 'medium' | 'strong';
  hapticsEnabled?: boolean;
  allAnimations: boolean;
  animationProfile: 'auto' | 'full' | 'lite' | 'off';
  stepTrackingBackgroundMode: 'pause' | 'continue';
  quickAccess: string[];
  bottomNav: string[];
  smartGoalAlerts?: boolean;
  streakRiskAlerts?: boolean;
  healthTipsAlerts?: boolean;
}

export type ThemeId = keyof typeof import('../data/themes').THEMES;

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
  /** Firebase Storage download URL for the optional background image */
  bgImageUrl?: string;
  /** Storage folder for the immutable background revision; legacy themes use id. */
  bgStorageId?: string;
  createdAt: string;
}

export interface CustomizationState {
  themeId: ThemeId | string;   // string allows custom theme IDs
  /** Legacy data: retained for non-destructive synchronization, never rendered. */
  activeBadge?: string;
  unlockedThemes: ThemeId[];
  /** Legacy data: retained without granting new rewards. */
  unlockedBadges?: string[];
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
  portion?: string;
  loggedOn?: string;
  caloriesProvided?: boolean;
}

export interface AppState {
  wellbeingPreferences?: { goals: string[]; activities: string[]; minutesPerDay: number };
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
  /** Explicit units for new writes; ambiguous legacy values are preserved separately. */
  hydrationGoalMl?: number;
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
    hydrationMl?: number;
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
  goals?: Goal[];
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
  /** Optional journey metadata over the existing reminder store; no legacy migration. */
  routine?: {
    destination: string;
    notify: boolean;
    startsOn: string;
    occurrences?: Record<string, { status: 'done' | 'skipped' | 'rescheduled'; at: string; movedTo?: string; activity?: import('../domain/product').ActivityReference }>;
  };
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  category: 'physical' | 'mental' | 'nutrition' | 'sleep' | 'general';
  targetType: 'weight' | 'workout_frequency' | 'hydration' | 'sleep_hours' | 'meditation' | 'steps' | 'custom';
  targetValue: number;
  currentValue: number;
  unit: string;
  deadline?: string;
  createdAt: string;
  completedAt?: string;
  isActive: boolean;
  remindersEnabled?: boolean;
}

export interface CustomWorkout {
  id: string;
  title: string;
  days?: number[];
  exercises: {
    id: string;
    name: string;
    reps: string;
    desc: string;
    icon: React.ReactNode;
    image?: string;
    exerciseDbId?: string;
    restTime?: number;
    instructions?: string[];
    bodyPartLabel?: string;
    targetLabel?: string;
    equipmentLabel?: string;
    environment?: 'casa' | 'academia';
  }[];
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
  startedAt?: string;
  id: string;
  date: string;
  workoutTitle: string;
  duration: number;
  totalVolume: number;
  totalSets: number;
  exercises: {
    exerciseId: string;
    catalogExerciseId?: string;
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
  /** Stable IDs prevent a restored pause from being recorded twice. */
  practiceIds?: string[];
  text: string;
  mood: number;
  energy: number;
  tags: string[];
  wc: number;
  ts: number;
}

export const defaultState: AppState = {
  name: '',
  email: '',
  role: 'student',
  dob: '',
  height: 0,
  weight: 0,
  gender: 'other',
  startDate: localDateKey(),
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
    animationProfile: 'auto',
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
  goals: [],
  customization: {
    themeId: 'default',
    unlockedThemes: ['default', 'zen', 'vidro', 'frutiger-aero', 'y2k', 'moderno', 'minimalist', 'forest'],
    useThemeSounds: false,
    showThemeBackground: false,
    themeModes: {},
    bgOpacity: 0.18,
    glassBlur: 'soft'
  }
};
