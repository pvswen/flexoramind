import React, { createContext, useContext, useState, useEffect } from 'react';
import { TOTAL_TASKS } from '../constants';

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  notifications: boolean;
  hydrationReminders?: boolean;
  notificationSound?: boolean;
  notificationVibration?: boolean;
  modeTransitionOverlay: boolean;
  allAnimations: boolean;
}

export type ThemeId = 'default' | 'zen' | 'frutiger-aero' | 'y2k' | 'moderno' | 'minimalist' | 'forest';

export interface CustomizationState {
  themeId: ThemeId;
  activeBadge: string;
  unlockedThemes: ThemeId[];
  unlockedBadges: string[];
  useThemeSounds: boolean;
  showThemeBackground: boolean;
  themeModes?: Record<string, 'light' | 'dark'>;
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
  appMode: 'physical' | 'mental';
  days: Record<string, DayData>;
  diary: Record<string, DiaryEntry>;
  shopping: Record<string, boolean>;
  customShoppingItems?: string[];
  challenges: Record<string, boolean>;
  workouts: Record<string, string[]>;
  guiaPage: number;
  settings: AppSettings;
  photoURL: string;
  tutorialCompleted?: boolean;
  lastLoginDate?: string;
  deactivatedUntil?: string;
  weightGoal?: number;
  hydrationGoal?: number;
  weightHistory?: { date: string; weight: number }[];
  reminders?: { id: string; time: string; frequency: string[]; type: string; active: boolean }[];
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
    gratitude?: string 
  }>;
  healthHistory?: HealthMetrics[];
  supplementLogs?: Record<string, SupplementLog[]>;
  calendarMigrationDone?: boolean;
  pwaInstalled?: boolean;
  customization?: CustomizationState;
  // pomodoro?: PomodoroState;
  // selfCareTimer?: SelfCareTimerState;
  // workoutTimer?: WorkoutTimerState;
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

export interface CustomWorkout {
  id: string;
  title: string;
  exercises: { id: string; name: string; reps: string; desc: string; icon: React.ReactNode; image?: string }[];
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
  appMode: 'physical',
  days: {},
  diary: {},
  shopping: {},
  challenges: {},
  workouts: {},
  guiaPage: 1,
  settings: {
    theme: 'system',
    notifications: true,
    hydrationReminders: true,
    notificationSound: false,
    notificationVibration: true,
    modeTransitionOverlay: true,
    allAnimations: true,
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
  healthHistory: [],
  supplementLogs: {},
  pwaInstalled: false,
  customization: {
    themeId: 'default',
    activeBadge: '',
    unlockedThemes: ['default', 'zen', 'frutiger-aero', 'y2k', 'moderno', 'minimalist', 'forest'],
    unlockedBadges: [],
    useThemeSounds: false,
    showThemeBackground: true,
    themeModes: {}
  }
};

interface AppContextType {
  state: AppState;
  updateState: (updates: Partial<AppState>) => void;
  updateProfile: (updates: { name: string; dob: string; height: number; weight: number; gender: 'male' | 'female' | 'other'; photoURL: string }) => void;
  updateSettings: (updates: Partial<AppSettings>) => void;
  updateDailyCheckin: (date: string, data: Partial<AppState['dailyCheckins'][string]>) => void;
  updateCustomization: (updates: Partial<CustomizationState>) => void;
  toggleTask: (day: number, taskIdx: number) => void;
  toggleChallenge: (challengeId: string) => void;
  saveDiary: (day: number, entry: DiaryEntry) => void;
  toggleWorkout: (day: number, exerciseId: string) => void;
  toggleShopping: (item: string) => void;
  addShoppingItem: (item: string) => void;
  clearShopping: () => void;
  clearHistory: () => void;
  awardXP: (amt: number, reason: string, type?: 'physical' | 'mental') => void;
  setAppMode: (mode: 'physical' | 'mental') => void;
  setGuiaPage: (page: number) => void;
  updateWeight: (weight: number) => void;
  setWeightGoal: (goal: number) => void;
  setHydrationGoal: (goal: number) => void;
  resetHydration: (date: string) => void;
  addReminder: (reminder: { time: string; frequency: string[]; type: string }) => void;
  toggleReminder: (id: string) => void;
  deleteReminder: (id: string) => void;
  saveCheckin: (checkin: { date: string; mood?: number; energy?: number; sleepHours?: number; sleepQuality?: number; sleepNotes?: string; gratitude?: string; workoutDone?: boolean; dietFollowed?: boolean; weight?: number; notes?: string; hydration?: number }) => void;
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
  saveWorkoutSession: (session: WorkoutSession) => void;
  // updatePomodoro: (pomodoro: Partial<PomodoroState>) => void;
  // updateSelfCareTimer: (timer: Partial<SelfCareTimerState>) => void;
  // updateWorkoutTimer: (timer: Partial<WorkoutTimerState>) => void;
  user: any;
  isAuthReady: boolean;
  isDataLoaded: boolean;
  isDeveloper: boolean;
  error: string | null;
  setError: (error: string | null) => void;
  logout: () => void;
  deleteAccount: () => Promise<void>;
  deactivateAccount: (days: number) => Promise<void>;
  completeTutorial: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

import { auth, db, signOut, doc, setDoc, deleteDoc, onSnapshot, handleFirestoreError, OperationType } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  useEffect(() => {
    const handleAppError = (e: any) => {
      setError(e.detail || 'Ocorreu um erro inesperado');
    };
    window.addEventListener('app-error', handleAppError);
    return () => window.removeEventListener('app-error', handleAppError);
  }, []);

  const [state, setState] = useState<AppState>(defaultState);
  const loadedUid = React.useRef<string | null>(null);
  const isDeveloper = user?.email === 'pedroviniciuscaxias@gmail.com';

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Firestore Sync
  useEffect(() => {
    if (!isAuthReady) return;

    setIsDataLoaded(false);

    if (user) {

      const docRef = doc(db, 'users', user.uid);
      const unsubscribe = onSnapshot(docRef, (docSnap) => {

        if (docSnap.exists()) {
          const data = docSnap.data() as AppState;

          
          // Migration: Ensure name is populated
          if (!data.name && user.displayName) {
            data.name = user.displayName;
          }
          
          // Migration Logic
          if (!data.calendarMigrationDone) {
            const startDate = new Date(data.startDate + 'T00:00:00');
            const newDays: Record<string, DayData> = {};
            const newDiary: Record<string, DiaryEntry> = {};
            const newWorkouts: Record<string, string[]> = {};

            Object.entries(data.days).forEach(([oldDay, val]) => {
              const date = new Date(startDate);
              date.setDate(date.getDate() + parseInt(oldDay) - 1);
              newDays[String(date.getDate())] = val;
            });

            Object.entries(data.diary).forEach(([oldDay, val]) => {
              const date = new Date(startDate);
              date.setDate(date.getDate() + parseInt(oldDay) - 1);
              newDiary[String(date.getDate())] = val;
            });

            Object.entries(data.workouts).forEach(([oldDay, val]) => {
              const date = new Date(startDate);
              date.setDate(date.getDate() + parseInt(oldDay) - 1);
              newWorkouts[String(date.getDate())] = val;
            });

            data.days = newDays;
            data.diary = newDiary;
            data.workouts = newWorkouts;
            data.calendarMigrationDone = true;
            
            setDoc(docRef, data, { merge: true }).catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`));
          }

          // Check for deactivation
          if (data.deactivatedUntil) {
            const deactivationDate = new Date(data.deactivatedUntil);
            if (deactivationDate > new Date()) {
              signOut(auth);
              setError(`Sua conta está desativada até ${deactivationDate.toLocaleDateString('pt-BR')}.`);
              setIsDataLoaded(true);
              loadedUid.current = null;
              return;
            }
          }

          const today = new Date().toISOString();
          
          // Update lastLoginDate if it's a new day
          if (!data.lastLoginDate || data.lastLoginDate.split('T')[0] !== today.split('T')[0]) {
            setDoc(docRef, { lastLoginDate: today }, { merge: true }).catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`));
            data.lastLoginDate = today;
          }
          
          setState({ 
            ...defaultState, 
            ...data,
            settings: { ...defaultState.settings, ...(data.settings || {}) },
            days: { ...defaultState.days, ...(data.days || {}) },
            diary: { ...defaultState.diary, ...(data.diary || {}) },
            shopping: { ...defaultState.shopping, ...(data.shopping || {}) },
            challenges: { ...defaultState.challenges, ...(data.challenges || {}) },
            workouts: { ...defaultState.workouts, ...(data.workouts || {}) },
            customWorkouts: { ...defaultState.customWorkouts, ...(data.customWorkouts || {}) },
            dailyCheckins: { ...defaultState.dailyCheckins, ...(data.dailyCheckins || {}) },
            supplementLogs: { ...defaultState.supplementLogs, ...(data.supplementLogs || {}) },
          });
          loadedUid.current = user.uid;
          setIsDataLoaded(true);
        } else {
          // Initialize new user
          const sanitizedDefaultState = JSON.parse(JSON.stringify(defaultState));
          setDoc(docRef, sanitizedDefaultState).catch(err => handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}`));
          setState(defaultState);
          loadedUid.current = user.uid;
          setIsDataLoaded(true);
        }
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
        setIsDataLoaded(true);
      });
      return () => unsubscribe();
    } else {
      // No user, reset to default state
      setState(defaultState);
      loadedUid.current = null;
      setIsDataLoaded(true);
    }
  }, [user, isAuthReady]);

  // Save to Firestore with debounce
  useEffect(() => {
    if (!isDataLoaded) return; // Prevent overwriting with default state before load

    // Guard: Ensure we are saving data for the correct user context
    if (!user || loadedUid.current !== user.uid) {
      return;
    }

    const timeoutId = setTimeout(() => {
      const docRef = doc(db, 'users', user.uid);
      // Remove undefined values which are not supported by Firestore
      const sanitizedState = JSON.parse(JSON.stringify(state));
      setDoc(docRef, sanitizedState, { merge: true }).catch(err => handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`));
    }, 2000); // 2 second debounce

    return () => clearTimeout(timeoutId);
  }, [state, user, isDataLoaded]);

  // Apply theme
  useEffect(() => {
    const root = window.document.documentElement;

    root.classList.remove('theme-physical', 'theme-mental');
    root.classList.add(`theme-${state.appMode}`);

    // Note: Dark/Light mode appearance is strictly handled by ThemeController
  }, [state.appMode]);

  const updateState = React.useCallback((updates: Partial<AppState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  const updateProfile = React.useCallback((updates: { name: string; dob: string; height: number; weight: number; gender: 'male' | 'female' | 'other'; photoURL: string }) => {
    setState((prev) => ({ ...prev, ...updates }));
  }, []);

  const updateSettings = React.useCallback((updates: Partial<AppSettings>) => {
    setState((prev) => {
      const newSettings = { ...prev.settings, ...updates };
      
      // Dependency: If Global Animations are disabled, Mode Transition is also forced to disabled
      if (updates.allAnimations === false) {
        newSettings.modeTransitionOverlay = false;
      }
      
      return {
        ...prev,
        settings: newSettings,
      };
    });
  }, []);

  const updateDailyCheckin = React.useCallback((date: string, data: Partial<AppState['dailyCheckins'][string]>) => {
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
          unlockedThemes: ['default', 'zen', 'frutiger-aero', 'y2k'],
          unlockedBadges: []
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

  const setAppMode = React.useCallback((mode: 'physical' | 'mental') => {
    React.startTransition(() => {
      setState((prev) => ({ ...prev, appMode: mode }));
    });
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

  const saveDiary = React.useCallback((day: number, entry: DiaryEntry) => {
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

    setState((prev) => {
      const newState = {
        ...prev,
        days: {},
        diary: {},
        workouts: {},
        dailyCheckins: {},
        healthHistory: [],
        supplementLogs: {},
        weightHistory: [],
        weight: 0,
        weightGoal: 0,
        xp: 0,
        startDate: new Date().toISOString().split('T')[0]
      };

      return newState;
    });
    // The save useEffect will handle persistence automatically
  }, []);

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
    setState((prev) => ({
      ...prev,
      reminders: [
        ...(prev.reminders || []),
        { ...reminder, id: Math.random().toString(36).substr(2, 9), active: true }
      ]
    }));
  }, []);

  const toggleReminder = React.useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      reminders: (prev.reminders || []).map(r => r.id === id ? { ...r, active: !r.active } : r)
    }));
  }, []);

  const deleteReminder = React.useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      reminders: (prev.reminders || []).filter(r => r.id !== id)
    }));
  }, []);

  const saveCheckin = React.useCallback((checkin: { date: string; mood?: number; energy?: number; sleepHours?: number; sleepQuality?: number; sleepNotes?: string; gratitude?: string; workoutDone?: boolean; dietFollowed?: boolean; weight?: number; notes?: string; hydration?: number }) => {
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

  const saveWorkoutSession = React.useCallback((session: WorkoutSession) => {
    setState((prev) => ({
      ...prev,
      workoutHistory: [session, ...(prev.workoutHistory || [])],
      xp: prev.xp + 50, // Bonus for completing a full session
      xpPhysical: (prev.xpPhysical || 0) + 50
    }));
  }, []);

  // Global Timers Logic
  // Timer logic removed to TimerContext

  const completeTutorial = React.useCallback(() => {
    setState((prev) => ({ ...prev, tutorialCompleted: true }));
  }, []);

  const logout = React.useCallback(() => {
    signOut(auth);
    // We don't call setState(defaultState) here to avoid race conditions with Firestore save.
    // The onAuthStateChanged -> onSnapshot effect will handle resetting the state.
  }, []);

  const deleteAccount = React.useCallback(async () => {
    if (user) {
      try {
        const uid = user.uid;
        // Delete Firestore document
        await deleteDoc(doc(db, 'users', uid));
        // Delete Auth user
        await user.delete();
        setUser(null);
      } catch (error) {
        console.error("Error deleting account:", error);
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

        // Update Firestore directly to ensure it's saved before logout
        await setDoc(doc(db, 'users', user.uid), { 
          deactivatedUntil: dateStr,
          scheduledDeletionDate: deletionDateStr 
        }, { merge: true });
        logout();
      } catch (error) {
        console.error("Error deactivating account:", error);
        throw error;
      }
    }
  }, [user, logout]);

  const contextValue = React.useMemo(() => ({ 
    state, updateState, updateProfile, updateSettings, toggleTask, toggleChallenge, 
    saveDiary, toggleWorkout, toggleShopping, addShoppingItem, clearShopping, clearHistory, awardXP, setAppMode, setGuiaPage, 
    updateWeight, setWeightGoal, setHydrationGoal, resetHydration, addReminder, toggleReminder, deleteReminder, 
    saveCheckin, updateSleep, updateHydration, addHealthMetrics, editHealthMetric, logSupplement, toggleSupplement, deleteSupplement, editSupplement, setExperienceLevel, setEvolutionPhase,
    addCustomWorkout, deleteCustomWorkout, saveWorkoutSession, updateCustomization,
    user, isAuthReady, isDataLoaded, isDeveloper, error, setError, logout, deleteAccount, deactivateAccount, completeTutorial 
  }), [
    state, updateState, updateProfile, updateSettings, toggleTask, toggleChallenge, 
    saveDiary, toggleWorkout, toggleShopping, addShoppingItem, clearShopping, clearHistory, awardXP, setAppMode, setGuiaPage, 
    updateWeight, setWeightGoal, setHydrationGoal, resetHydration, addReminder, toggleReminder, deleteReminder, 
    saveCheckin, updateSleep, updateHydration, addHealthMetrics, editHealthMetric, logSupplement, toggleSupplement, deleteSupplement, editSupplement, setExperienceLevel, setEvolutionPhase,
    addCustomWorkout, deleteCustomWorkout, saveWorkoutSession, updateCustomization,
    user, isAuthReady, isDataLoaded, isDeveloper, error, setError, logout, deleteAccount, deactivateAccount, completeTutorial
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
