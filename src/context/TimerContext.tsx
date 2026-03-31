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

  useEffect(() => {
    const interval = setInterval(() => {
      // Pomodoro
      setPomodoro(prev => {
        if (!prev.running) return prev;
        if (prev.time > 0) {
          return { ...prev, time: prev.time - 1 };
        } else {
          playSound('SUCCESS');
          if (prev.phase === 'focus') {
            return { ...prev, running: false, time: 5 * 60, phase: 'break' };
          } else {
            return { ...prev, running: false, time: 25 * 60, phase: 'focus' };
          }
        }
      });

      // Self Care
      setSelfCareTimer(prev => {
        if (!prev.running) return prev;
        if (prev.time > 0) {
          return { ...prev, time: prev.time - 1 };
        } else {
          playSound('SUCCESS');
          return { ...prev, running: false, time: 0 };
        }
      });

      // Workout
      setWorkoutTimer(prev => {
        if (!prev.running) return prev;
        if (prev.isCountdown) {
          if (prev.time > 0) {
            return { ...prev, time: prev.time - 1 };
          } else {
            playSound('SUCCESS');
            return { ...prev, running: false, time: 0 };
          }
        } else {
          return { ...prev, time: prev.time + 1 };
        }
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [playSound]);

  const updatePomodoro = React.useCallback((updates: Partial<PomodoroState>) => setPomodoro(prev => ({ ...prev, ...updates })), []);
  const updateSelfCareTimer = React.useCallback((updates: Partial<SelfCareTimerState>) => setSelfCareTimer(prev => ({ ...prev, ...updates })), []);
  const updateWorkoutTimer = React.useCallback((updates: Partial<WorkoutTimerState>) => setWorkoutTimer(prev => ({ ...prev, ...updates })), []);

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
