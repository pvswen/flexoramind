import { useAuthIdentity } from './useAuthIdentity';
import { useRoutineJourney } from './routineJourney';
import type { ActivityReference, RoutineLink } from '../domain/product';
import { useGamificationActions } from './gamificationActions';
import { buildHydratedState, readBootstrapState, writeBootstrapState } from './profileCache';
import { reminderSortScore, normalizeRemindersCollection, normalizeReminderEntry, buildReminderFingerprint, createReminderId, normalizeReminderTime, normalizeReminderFrequency, normalizeReminderType } from './reminders';
import { useActivityActions } from './activityActions';
import { useCheckinActions } from './checkinActions';
import { useWeightActions } from './healthActions';
import React, { createContext, useContext, useState, useEffect } from 'react';
import { TOTAL_TASKS } from '../data/core/tasks';
import { resolveVibrationPreference, setVibrationLevel } from '../utils/haptic';
import { writableUserDocument, trustedDeveloper } from '../services/userDocument';
import { requestAccountDeletion, requestAccountDeactivation, reactivateAccount } from '../services/accountLifecycle';
import { runTransaction } from 'firebase/firestore';
import { localDateKey, dateKeyFromTimestamp } from '../utils/dateKey';
import { CloudStateQueue, watchUserState, type SyncStatus } from '../services/cloudState';
import { applyStateChanges, diffState } from '../services/statePatch';
import { useLegacyPhotoMigration } from '../hooks/useLegacyPhotoMigration';

import { defaultState, type AppSettings, type ThemeId, type CustomTheme, type CustomizationState, type PomodoroState, type SelfCareTimerState, type WorkoutTimerState, type CustomMeal, type AppState, type HealthMetrics, type SupplementLog, type AppReminder, type Goal, type CustomWorkout, type WorkoutSet, type WorkoutSession, type DayData, type DiaryEntry } from './appState';
export type * from './appState';
export { defaultState } from './appState';

function serializeState(state: AppState) {
  const snapshot = JSON.stringify(writableUserDocument(state));
  return {
    snapshot,
    data: JSON.parse(snapshot) as Record<string, unknown>,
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

interface AppContextType {
  beginRoutineActivity: (link: RoutineLink) => void;
  completeRoutineActivity: (activity: ActivityReference) => void;
  state: AppState;
  updateState: (updates: Partial<AppState>) => void;
  updateProfile: (updates: { name: string; dob: string; height: number; weight: number; gender: 'male' | 'female' | 'other'; photoURL: string }) => void;
  updateSettings: (updates: Partial<AppSettings>) => void;
  persistPublicState: (patch: PublicStatePatch) => Promise<void>;
  updateDailyCheckin: (date: string, data: Partial<NonNullable<AppState['dailyCheckins']>[string]>) => void;
  updateCustomization: (updates: Partial<CustomizationState>) => void;
  toggleTask: (day: number, taskIdx: number) => void;
  saveDiary: (day: string | number, entry: DiaryEntry) => void;
  deleteDiary: (dayKey: string) => void;
  toggleWorkout: (day: number, exerciseId: string) => void;
  toggleShopping: (item: string) => void;
  addShoppingItem: (item: string) => void;
  clearShopping: () => void;
  clearHistory: () => void;
  setGuiaPage: (page: number) => void;
  updateWeight: (weight: number) => void;
  setWeightGoal: (goal: number) => void;
  setHydrationGoal: (goal: number) => void;
  resetHydration: (date: string) => void;
  addReminder: (reminder: { time: string; frequency: string[]; type: string; routine?: AppReminder['routine'] }) => void;
  updateReminder: (id: string, patch: Partial<Pick<AppReminder, 'time' | 'frequency' | 'type' | 'active'>>) => void;
  setRoutineOccurrence: (id: string, day: string, status: 'done' | 'skipped' | 'rescheduled' | 'pending', movedTo?: string) => void;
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
  addCustomMeal: (day: string, meal: Omit<CustomMeal, 'id'> & { id?: string }) => void;
  updateCustomMeal: (day: string, meal: CustomMeal) => void;
  deleteCustomMeal: (day: string, mealId: string) => void;
  hideSuggestion: (day: string, suggestionId: string) => void;
  saveWorkoutSession: (session: WorkoutSession) => void;
  // updatePomodoro: (pomodoro: Partial<PomodoroState>) => void;
  // updateSelfCareTimer: (timer: Partial<SelfCareTimerState>) => void;
  // updateWorkoutTimer: (timer: Partial<WorkoutTimerState>) => void;
  toggleFavoriteExercise: (exerciseId: string) => void;
  addGoal: (goal: Omit<Goal, 'id' | 'createdAt'>) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  toggleGoalActive: (id: string) => void;
  updateGoalProgress: (id: string, currentValue: number) => void;
  user: User | null;
  isAuthReady: boolean;
  isDataLoaded: boolean;
  syncStatus: SyncStatus;
  isDeveloper: boolean;
  error: string | null;
  setError: (error: string | null) => void;
  logout: () => void;
  deleteAccount: () => Promise<void>;
  deactivateAccount: (days: number) => Promise<void>;
  completeTutorial: () => void;
  dismissWeeklyReview: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

import { auth, db, signOut, doc, setDoc, handleFirestoreError, getFriendlyFirestoreErrorMessage, OperationType } from '../firebase';
import type { User } from 'firebase/auth';



export function AppProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthReady } = useAuthIdentity();
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('saved');
  const syncQueueRef = React.useRef<CloudStateQueue | null>(null);
  const schemaVersionRef = React.useRef(1);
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
    const handleAppError = (e: Event) => {
      showUserError(e instanceof CustomEvent && typeof e.detail === 'string' ? e.detail : 'Ocorreu um erro inesperado');
    };
    window.addEventListener('app-error', handleAppError);
    return () => window.removeEventListener('app-error', handleAppError);
  }, [showUserError]);

  const [state, setState] = useState<AppState>(defaultState);
  const { beginRoutineActivity, completeRoutineActivity } = useRoutineJourney(user?.uid, setState);
  const loadedUid = React.useRef<string | null>(null);
  useLegacyPhotoMigration(user && loadedUid.current === user.uid && !isDeletingAccount.current ? user : null, state.photoURL, showUserError);
  const lastSavedSnapshotRef = React.useRef('');
  // Never derive privileges from editable profile state or the bootstrap cache.
  const [developerIdentity, setDeveloperIdentity] = useState<string | null>(null);
  const isDeveloper = !!user && developerIdentity === user.uid;

  // Keep haptic module in sync with user's vibration setting
  useEffect(() => {
    setVibrationLevel(resolveVibrationPreference(
      state.settings.hapticsEnabled,
      state.settings.notificationVibration,
    ));
  }, [state.settings.hapticsEnabled, state.settings.notificationVibration]);

  // Firestore Sync
  useEffect(() => {
    if (!isAuthReady) return;

    setIsDataLoaded(false);
    setDeveloperIdentity(null);
    lastSavedSnapshotRef.current = '';

    if (user) {
      const syncQueue = new CloudStateQueue(user.uid, setSyncStatus);
      syncQueueRef.current = syncQueue;
      const docRef = doc(db, 'users', user.uid);
      let didResolveSnapshot = false;
      let fallbackTimer: ReturnType<typeof setTimeout> | null = null;

      const clearFallback = () => {
        if (fallbackTimer) {
          clearTimeout(fallbackTimer);
          fallbackTimer = null;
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
      fallbackTimer = setTimeout(() => {
        if (didResolveSnapshot) return;
        const currentUser = auth.currentUser;
        setState((prev) => ({
          ...prev,
          name: prev.name || currentUser?.displayName || '',
          email: prev.email || currentUser?.email || '',
          photoURL: prev.photoURL || currentUser?.photoURL || '',
        }));
        setIsDataLoaded(true);
      }, 2500);

      // Single listener for all user data (public + private consolidated)
      const unsubscribe = watchUserState(user.uid, (docSnap) => {
        didResolveSnapshot = true;
        clearFallback();

        if (docSnap.exists()) {
          const data = docSnap.data() as unknown as AppState;
          schemaVersionRef.current = docSnap.data().dataSchemaVersion === 2 ? 2 : 1;
          if (!docSnap.metadata.fromCache && !docSnap.metadata.hasPendingWrites) {
            setDeveloperIdentity(trustedDeveloper(data) ? user.uid : null);
          }
          if ('deletionStatus' in data && data.deletionStatus === 'pending') {
            isDeletingAccount.current = true;
            void signOut(auth);
            return;
          }
          
          // Check for deactivation - Logging in reactivates the account
          if (data.deactivatedUntil && !isDeletingAccount.current) {
            void reactivateAccount().catch(() => showUserError('Não foi possível reativar a conta. Tente entrar novamente.'));
          }

          const today = new Date().toISOString();
          const syncUser = auth.currentUser || user;
          if (
            canWriteCloudState(syncUser) &&
            (!data.lastLoginDate || dateKeyFromTimestamp(data.lastLoginDate) !== localDateKey())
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
            const pending = syncQueue.mergePending(writableUserDocument(hydrated));
            lastSavedSnapshotRef.current = JSON.stringify(pending);
            setState({ ...hydrated, ...pending } as AppState);
            writeBootstrapState(user.uid, hydrated);
          } else {
            const previousSnapshot = JSON.parse(lastSavedSnapshotRef.current || '{}');
            const hydrated = buildHydratedState(data);
            const remote = syncQueue.mergePending(writableUserDocument(hydrated));
            lastSavedSnapshotRef.current = JSON.stringify(remote);
            setState((prev) => {
              const localChanges = diffState(previousSnapshot, writableUserDocument(prev));
              return { ...hydrated, ...applyStateChanges(remote, localChanges) } as AppState;
            });
            writeBootstrapState(user.uid, buildHydratedState(data));
          }
          loadedUid.current = user.uid;
          setIsDataLoaded(true);
        } else {
          if (isDeletingAccount.current) return;
          // Seed a minimal profile from Firebase Auth
          const seedState: Record<string, unknown> = { ...defaultState };
          const currentUser = auth.currentUser;
          if (currentUser) {
            if (currentUser.displayName) seedState.name = currentUser.displayName;
            if (currentUser.email) seedState.email = currentUser.email;
            if (currentUser.photoURL) seedState.photoURL = currentUser.photoURL;
          }
          const sanitizedSeed = writableUserDocument(seedState) as Partial<AppState>;
          runTransaction(db, async transaction => {
            const current = await transaction.get(docRef);
            if (!current.exists()) transaction.set(docRef, sanitizedSeed);
          }).catch(err =>
            handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}`, { suppressUserEvent: true })
          );
          const next = buildHydratedState(sanitizedSeed);
          lastSavedSnapshotRef.current = serializeState(next).snapshot;
          setState(next);
          loadedUid.current = user.uid;
          writeBootstrapState(user.uid, next);
          setIsDataLoaded(true);
        }
      }, (error) => {
        didResolveSnapshot = true;
        clearFallback();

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

      return () => {
        clearFallback();
        unsubscribe();
        syncQueue.dispose();
        if (syncQueueRef.current === syncQueue) syncQueueRef.current = null;
      };
    } else {
      isDeletingAccount.current = false;
      setState(defaultState);
      loadedUid.current = null;
      setIsDataLoaded(true);
    }
  }, [user, isAuthReady]);

  // Combined Loading State
  const isFullyLoaded = isDataLoaded;

  // Persist only changed fields. The queue retains pending patches across offline reloads.
  useEffect(() => {
    if (!isFullyLoaded || isDeletingAccount.current || !user || loadedUid.current !== user.uid || !canWriteCloudState(user)) return;
    // Persist locally immediately after React commits; network batching belongs to the queue.
    {
      if (isDeletingAccount.current || auth.currentUser?.uid !== user.uid) return;
      const { snapshot, data } = serializeState(state);
      const before = JSON.parse(lastSavedSnapshotRef.current || '{}');
      syncQueueRef.current?.enqueue(before, data, schemaVersionRef.current);
      lastSavedSnapshotRef.current = snapshot;
      writeBootstrapState(user.uid, state);
    }
  }, [state, user, isFullyLoaded]);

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
    const statePatch: Record<string, unknown> = { ...rest as Record<string, unknown> };
    if (settings) statePatch.settings = nextState.settings;
    if (customization) statePatch.customization = nextState.customization;

    const sanitizedPatch = writableUserDocument(statePatch);
    if (!sanitizedPatch || Object.keys(sanitizedPatch).length === 0) {
      return;
    }

    if (isDeletingAccount.current) throw new Error('A conta está sendo excluída.');
    const before = JSON.parse(lastSavedSnapshotRef.current || '{}');
    const after = writableUserDocument(nextState);
    syncQueueRef.current?.enqueue(before, after, schemaVersionRef.current);
    lastSavedSnapshotRef.current = JSON.stringify(after);
    writeBootstrapState(user.uid, nextState);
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
          unlockedThemes: ['default', 'zen', 'vidro', 'frutiger-aero', 'y2k'],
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


  const saveDiary = React.useCallback((day: string | number, entry: DiaryEntry) => {
    const dayKey = String(day);
    setState((prev) => ({
      ...prev,
      diary: { ...prev.diary, [dayKey]: entry },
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
      

      return {
        ...prev,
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
    await persistPublicState({
      days: {}, diary: {}, workouts: {}, dailyCheckins: {}, healthHistory: [],
      weightHistory: [], supplementLogs: {}, shopping: {}, challenges: {},
      customWorkouts: { casa: [], academia: [] }, workoutHistory: [], customMeals: {},
      hiddenSuggestions: {}, weight: 0, weightGoal: 0, hydrationGoal: 2000,
    });
  }, [persistPublicState]);

  const setGuiaPage = React.useCallback((page: number) => {
    setState((prev) => ({ ...prev, guiaPage: page }));
  }, []);

  const { updateWeight, setWeightGoal, setHydrationGoal, resetHydration } = useWeightActions(setState);

  const addReminder = React.useCallback((reminder: { time: string; frequency: string[]; type: string; routine?: AppReminder['routine'] }) => {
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
        ...(reminder.routine ? { routine: reminder.routine } : {}),
      };

      const currentReminders = prev.reminders || [];
      const fingerprint = buildReminderFingerprint(normalizedReminder);
      const duplicate = currentReminders.find((item) => !item.routine && !reminder.routine && buildReminderFingerprint(item) === fingerprint);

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

  const updateReminder = React.useCallback((id: string, patch: Partial<Pick<AppReminder, 'time' | 'frequency' | 'type' | 'active'>>) => {
    setState(prev => ({ ...prev, reminders: (prev.reminders || []).map(item => item.id === id ? { ...item, ...patch, updatedAt: new Date().toISOString() } : item) }));
  }, []);

  const setRoutineOccurrence = React.useCallback((id: string, day: string, status: 'done' | 'skipped' | 'rescheduled' | 'pending', movedTo?: string) => {
    setState(prev => ({ ...prev, reminders: (prev.reminders || []).map(item => {
      if (item.id !== id || !item.routine) return item;
      const occurrences = { ...item.routine.occurrences };
      const target = movedTo || occurrences[day]?.movedTo;
      if (status === 'pending') {
        if (movedTo) occurrences[day] = { status: 'rescheduled', at: new Date().toISOString(), movedTo };
        else delete occurrences[day];
      } else occurrences[day] = { status, at: new Date().toISOString(), ...(target ? { movedTo: target } : {}) };
      return { ...item, routine: { ...item.routine, occurrences }, updatedAt: new Date().toISOString() };
    }) }));
  }, []);

  const deleteReminder = React.useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      reminders: (prev.reminders || []).filter((reminder) => reminder.id !== id),
    }));
  }, []);

  const { saveCheckin, updateSleep, updateHydration, addHealthMetrics, editHealthMetric, logSupplement, toggleSupplement, deleteSupplement, editSupplement, setExperienceLevel, setEvolutionPhase } = useCheckinActions(setState);

  const { addCustomWorkout, deleteCustomWorkout, addCustomMeal, deleteCustomMeal, updateCustomMeal, hideSuggestion, saveWorkoutSession, toggleFavoriteExercise } = useActivityActions(setState);

  const { completeTutorial, dismissWeeklyReview, addGoal, updateGoal, deleteGoal, toggleGoalActive, updateGoalProgress } = useGamificationActions(setState);

  const logout = React.useCallback(() => {
    signOut(auth);
    // We don't call setState(defaultState) here to avoid race conditions with Firestore save.
    // The onAuthStateChanged -> onSnapshot effect will handle resetting the state.
  }, []);

  const deleteAccount = React.useCallback(async () => {
    if (user) {
      isDeletingAccount.current = true;
      try {
        await requestAccountDeletion(user);
        // onAuthStateChanged will fire and reset app state automatically
      } catch (error: unknown) {
        isDeletingAccount.current = false;
        if (error && typeof error === 'object' && 'code' in error && error.code === 'auth/requires-recent-login') {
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
        isDeletingAccount.current = true;
        await requestAccountDeactivation(user, days);
      } catch (error: unknown) {
        isDeletingAccount.current = false;
        handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
        throw error;
      }
    }
  }, [user, logout]);

  const contextValue = React.useMemo(() => ({ 
    state, updateState, updateProfile, updateSettings, persistPublicState, updateDailyCheckin, toggleTask,
    saveDiary, deleteDiary, toggleWorkout, toggleShopping, addShoppingItem, clearShopping, clearHistory, setGuiaPage,
    updateWeight, setWeightGoal, setHydrationGoal, resetHydration, addReminder, updateReminder, setRoutineOccurrence, toggleReminder, deleteReminder, beginRoutineActivity, completeRoutineActivity,
    saveCheckin, updateSleep, updateHydration, addHealthMetrics, editHealthMetric, logSupplement, toggleSupplement, deleteSupplement, editSupplement, setExperienceLevel, setEvolutionPhase,
    addCustomWorkout, deleteCustomWorkout, addCustomMeal, updateCustomMeal, deleteCustomMeal, hideSuggestion, saveWorkoutSession, updateCustomization, toggleFavoriteExercise,
    addGoal, updateGoal, deleteGoal, toggleGoalActive, updateGoalProgress,
    user, isAuthReady, isDataLoaded, syncStatus, isDeveloper, error, setError, logout, deleteAccount, deactivateAccount, completeTutorial,
    dismissWeeklyReview
  }), [
    state, updateState, updateProfile, updateSettings, persistPublicState, updateDailyCheckin, toggleTask,
    saveDiary, deleteDiary, toggleWorkout, toggleShopping, addShoppingItem, clearShopping, clearHistory, setGuiaPage,
    updateWeight, setWeightGoal, setHydrationGoal, resetHydration, addReminder, updateReminder, setRoutineOccurrence, toggleReminder, deleteReminder, beginRoutineActivity, completeRoutineActivity,
    saveCheckin, updateSleep, updateHydration, addHealthMetrics, editHealthMetric, logSupplement, toggleSupplement, deleteSupplement, editSupplement, setExperienceLevel, setEvolutionPhase,
    addCustomWorkout, deleteCustomWorkout, addCustomMeal, updateCustomMeal, deleteCustomMeal, hideSuggestion, saveWorkoutSession, updateCustomization, toggleFavoriteExercise,
    addGoal, updateGoal, deleteGoal, toggleGoalActive, updateGoalProgress,
    user, isAuthReady, isDataLoaded, syncStatus, isDeveloper, error, setError, logout, deleteAccount, deactivateAccount, completeTutorial,
    dismissWeeklyReview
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
