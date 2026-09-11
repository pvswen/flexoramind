import React from 'react';
import type { AppSettings, ThemeId, CustomTheme, CustomizationState, PomodoroState, SelfCareTimerState, WorkoutTimerState, CustomMeal, AppState, HealthMetrics, SupplementLog, AppReminder, Goal, CustomWorkout, WorkoutSet, WorkoutSession, DayData, DiaryEntry } from './appState';

export function useWeightActions(setState: React.Dispatch<React.SetStateAction<AppState>>) {
  const updateWeight = React.useCallback((weight: number) => {
    if (!Number.isFinite(weight) || weight <= 0) return;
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
        healthHistory: Number.isFinite(bmi) && Number.isFinite(bmr) && h > 0 && (prev.gender === 'male' || prev.gender === 'female') ? [...(prev.healthHistory || []), newHealthMetric] : prev.healthHistory
      };
    });
  }, []);

  const setWeightGoal = React.useCallback((goal: number) => {
    setState((prev) => ({ ...prev, weightGoal: goal }));
  }, []);

  const setHydrationGoal = React.useCallback((goal: number) => {
    if (!Number.isFinite(goal) || goal <= 0) return;
    setState((prev) => ({ ...prev, hydrationGoalMl: goal }));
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
          [date]: { ...currentCheckin, hydration: 0, hydrationMl: 0 }
        }
      };
    });
  }, []);
  return { updateWeight, setWeightGoal, setHydrationGoal, resetHydration };
}
