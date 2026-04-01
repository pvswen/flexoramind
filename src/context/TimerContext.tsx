import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useSoundContext } from './SoundContext';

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
  isCountdown?: boolean;
}

interface TimerContextType {
  pomodoro: PomodoroState;
  selfCareTimer: SelfCareTimerState;
  workoutTimer: WorkoutTimerState;
  updatePomodoro: (pomodoro: Partial<PomodoroState>) => void;
  updateSelfCareTimer: (timer: Partial<SelfCareTimerState>) => void;
  updateWorkoutTimer: (timer: Partial<WorkoutTimerState>) => void;
}

const TimerContext = createContext<TimerContextType | undefined>(undefined);

export function TimerProvider({ children }: { children: React.ReactNode }) {
  const { playSound } = useSoundContext();
  const [pomodoro, setPomodoro] = useState<PomodoroState>({ running: false, time: 25 * 60, phase: 'focus', taskName: '' });
  const [selfCareTimer, setSelfCareTimer] = useState<SelfCareTimerState>({ running: false, time: 0 });
  const [workoutTimer, setWorkoutTimer] = useState<WorkoutTimerState>({ running: false, time: 0 });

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

      // Pomodoro (countdown)
      setPomodoro(prev => {
        if (!prev.running) return prev;
        const newTime = prev.time - safeD;
        if (newTime > 0) {
          return { ...prev, time: newTime };
        } else {
          playSound('SUCCESS');
          if (prev.phase === 'focus') {
            return { ...prev, running: false, time: 5 * 60, phase: 'break' };
          } else {
            return { ...prev, running: false, time: 25 * 60, phase: 'focus' };
          }
        }
      });

      // Self Care (countdown)
      setSelfCareTimer(prev => {
        if (!prev.running) return prev;
        const newTime = prev.time - safeD;
        if (newTime > 0) {
          return { ...prev, time: newTime };
        } else {
          playSound('SUCCESS');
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
            playSound('SUCCESS');
            return { ...prev, running: false, time: 0 };
          }
        } else {
          return { ...prev, time: prev.time + safeD };
        }
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [playSound]);

  const updatePomodoro = React.useCallback((updates: Partial<PomodoroState>) => {
    // Reset delta on manual update so the first tick after an action is clean
    lastTickRef.current = Date.now();
    setPomodoro(prev => ({ ...prev, ...updates }));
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
    pomodoro, selfCareTimer, workoutTimer, updatePomodoro, updateSelfCareTimer, updateWorkoutTimer 
  }), [pomodoro, selfCareTimer, workoutTimer, updatePomodoro, updateSelfCareTimer, updateWorkoutTimer]);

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
