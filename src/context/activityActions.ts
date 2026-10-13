import React from 'react';
import { keepNewest } from '../services/historyLimits';
import type { AppSettings, ThemeId, CustomTheme, CustomizationState, PomodoroState, SelfCareTimerState, WorkoutTimerState, CustomMeal, AppState, HealthMetrics, SupplementLog, AppReminder, Goal, CustomWorkout, WorkoutSet, WorkoutSession, DayData, DiaryEntry } from './appState';

export function useActivityActions(setState: React.Dispatch<React.SetStateAction<AppState>>) {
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
    setState((prev) => {
      const currentBadges = prev.customization?.unlockedBadges || [];
      const hasPrimeiroTreino = currentBadges.includes('primeiro_treino');
      const nextBadges = hasPrimeiroTreino ? currentBadges : [...currentBadges, 'primeiro_treino'];

      return {
        ...prev,
        workoutHistory: keepNewest([session, ...(prev.workoutHistory || [])], 'workoutHistory', true),
        xp: prev.xp + 50,
        xpPhysical: (prev.xpPhysical || 0) + 50,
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
            glassBlur: 'soft',
          }),
          unlockedBadges: nextBadges,
        },
      };
    });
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
  return { addCustomWorkout, deleteCustomWorkout, addCustomMeal, deleteCustomMeal, updateCustomMeal, hideSuggestion, saveWorkoutSession, toggleFavoriteExercise };
}
