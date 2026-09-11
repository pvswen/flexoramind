import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useAppContext } from './AppContext';

export interface SelfCareTimerState {
  running: boolean;
  time: number;
  duration?: number;
  practiceId?: string;
  breathingId?: string;
  recordId?: string;
  recorded?: boolean;
}

export interface WorkoutTimerState {
  running: boolean;
  time: number;
  isCountdown?: boolean;
}

interface TimerContextType {
  selfCareTimer: SelfCareTimerState;
  workoutTimer: WorkoutTimerState;
  updateSelfCareTimer: (timer: Partial<SelfCareTimerState>) => void;
  updateWorkoutTimer: (timer: Partial<WorkoutTimerState>) => void;
}

const TimerContext = createContext<TimerContextType | undefined>(undefined);

export function TimerProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAppContext();
  return <TimerSessionProvider uid={user?.uid || 'public'}>{children}</TimerSessionProvider>;
}

function TimerSessionProvider({ children, uid }: { children: React.ReactNode; uid: string }) {
  const storageKey = `flexoramind:timers:${uid}`;
  const read = <T extends { running: boolean; time: number }>(field: string, fallback: T): T => {
    try {
      const item = JSON.parse(sessionStorage.getItem(storageKey) || '{}')[field];
      if (item && Number.isFinite(item.time) && item.time >= 0) return { ...item, running: false } as T;
    } catch { /* Restore safely paused; malformed timers are ignored. */ }
    return fallback;
  };
  const [selfCareTimer, setSelfCareTimer] = useState<SelfCareTimerState>(() => read('selfCareTimer', { running: false, time: 0 }));
  const [workoutTimer, setWorkoutTimer] = useState<WorkoutTimerState>(() => read('workoutTimer', { running: false, time: 0 }));
  const [loadedUid, setLoadedUid] = useState(uid);
  useEffect(() => {
    setSelfCareTimer(read('selfCareTimer', { running: false, time: 0 }));
    setWorkoutTimer(read('workoutTimer', { running: false, time: 0 }));
    setLoadedUid(uid);
  }, [uid]);
  useEffect(() => {
    if (loadedUid !== uid) return;
    try { sessionStorage.setItem(storageKey, JSON.stringify({ selfCareTimer, workoutTimer })); } catch { /* Current session stays in memory. */ }
  }, [storageKey, selfCareTimer, workoutTimer, loadedUid, uid]);

  // Delta Time ref — stores the last tick timestamp to compensate for browser throttling.
  // When a browser tab is inactive or the phone locks the screen, setTimeout/setInterval
  // may fire only once per minute. By tracking wall-clock time, we calculate the REAL
  // elapsed seconds even if the interval was delayed.
  const lastTickRef = useRef<number>(Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      // Real elapsed seconds since last tick (may be > 1 if browser throttled)
      const deltaSecs = Math.round((now - lastTickRef.current) / 1000);
      lastTickRef.current = now;
      // Cap at 60s to avoid huge jumps when resuming from a long background suspension
      const safeD = Math.min(Math.max(deltaSecs, 1), 60);

      // Self Care (countdown)
      setSelfCareTimer(prev => {
        if (!prev.running) return prev;
        const newTime = prev.time - safeD;
        if (newTime > 0) {
          return { ...prev, time: newTime };
        } else {
          return { ...prev, running: false, time: 0 };
        }
      });

      // Workout (count-up or countdown)
      setWorkoutTimer(prev => {
        if (!prev.running) return prev;
        if (prev.isCountdown) {
          const newTime = prev.time - safeD;
          if (newTime > 0) {
            return { ...prev, time: newTime };
          } else {
            return { ...prev, running: false, time: 0 };
          }
        } else {
          return { ...prev, time: prev.time + safeD };
        }
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const updateSelfCareTimer = React.useCallback((updates: Partial<SelfCareTimerState>) => {
    lastTickRef.current = Date.now();
    setSelfCareTimer(prev => ({ ...prev, ...updates }));
  }, []);

  const updateWorkoutTimer = React.useCallback((updates: Partial<WorkoutTimerState>) => {
    lastTickRef.current = Date.now();
    setWorkoutTimer(prev => ({ ...prev, ...updates }));
  }, []);

  const contextValue = React.useMemo(() => ({ 
    selfCareTimer, workoutTimer, updateSelfCareTimer, updateWorkoutTimer
  }), [selfCareTimer, workoutTimer, updateSelfCareTimer, updateWorkoutTimer]);

  return (
    <TimerContext.Provider value={contextValue}>
      {children}
    </TimerContext.Provider>
  );
}

export const useTimerContext = () => {
  const context = useContext(TimerContext);
  if (!context) throw new Error('useTimerContext must be used within a TimerProvider');
  return context;
};
