import React from 'react';
import { keepNewest } from '../services/historyLimits';
import type { AppSettings, ThemeId, CustomTheme, CustomizationState, PomodoroState, SelfCareTimerState, WorkoutTimerState, CustomMeal, AppState, HealthMetrics, SupplementLog, AppReminder, Goal, CustomWorkout, WorkoutSet, WorkoutSession, DayData, DiaryEntry } from './appState';

export function useCheckinActions(setState: React.Dispatch<React.SetStateAction<AppState>>) {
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
      healthHistory: keepNewest([...(prev.healthHistory || []), metrics], 'healthHistory', false),
      weight: metrics.weight,
      weightHistory: keepNewest([...(prev.weightHistory || []), { date: metrics.date, weight: metrics.weight }], 'weightHistory', false)
    }));
  }, []);

  const editHealthMetric = React.useCallback((date: string, updatedMetrics: HealthMetrics) => {
    setState((prev) => {
      const history = prev.healthHistory || [];
      // Só a medição mais recente define o peso atual; editar uma antiga não pode trocá-lo (B16).
      const latestDate = history.reduce<string>((latest, m) => (m.date > latest ? m.date : latest), '');
      const editingLatest = date === latestDate || updatedMetrics.date >= latestDate;
      return {
        ...prev,
        healthHistory: history.map(m => m.date === date ? updatedMetrics : m),
        ...(editingLatest ? { weight: updatedMetrics.weight } : {}),
        weightHistory: (prev.weightHistory || []).map(w => w.date === date ? { date: updatedMetrics.date, weight: updatedMetrics.weight } : w)
      };
    });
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
  return { saveCheckin, updateSleep, updateHydration, addHealthMetrics, editHealthMetric, logSupplement, toggleSupplement, deleteSupplement, editSupplement, setExperienceLevel, setEvolutionPhase };
}
