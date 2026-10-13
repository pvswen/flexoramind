import React from 'react';
import { keepNewest } from '../services/historyLimits';
import { ageFromDob } from '../utils/dateKey';
import type { AppSettings, ThemeId, CustomTheme, CustomizationState, PomodoroState, SelfCareTimerState, WorkoutTimerState, CustomMeal, AppState, HealthMetrics, SupplementLog, AppReminder, Goal, CustomWorkout, WorkoutSet, WorkoutSession, DayData, DiaryEntry } from './appState';

export function useWeightActions(setState: React.Dispatch<React.SetStateAction<AppState>>) {
  const updateWeight = React.useCallback((weight: number) => {
    setState((prev) => {
      const newHistory = keepNewest([...(prev.weightHistory || []), { date: new Date().toISOString(), weight }], 'weightHistory', false);
      if (!Number.isFinite(weight) || weight <= 0) return prev;

      // Calculate new health metrics
      const h = prev.height > 3 ? prev.height / 100 : prev.height;
      // Sem altura ou data de nascimento válidas, só o peso é registrado (IMC e TMB davam NaN ou infinito; B15/B17).
      const age = ageFromDob(prev.dob);
      if (!(h > 0) || age === null) {
        return { ...prev, weight, weightHistory: newHistory };
      }
      const bmi = weight / Math.pow(h, 2);
      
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
        healthHistory: keepNewest([...(prev.healthHistory || []), newHealthMetric], 'healthHistory', false)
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
  return { updateWeight, setWeightGoal, setHydrationGoal, resetHydration };
}
