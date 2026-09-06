import React from 'react';
import { localDateKey } from '../utils/dateKey';
import type { AppState, Goal } from './appState';

export function useGamificationActions(setState: React.Dispatch<React.SetStateAction<AppState>>) {
  const completeTutorial = React.useCallback(() => {
    setState((prev) => ({ ...prev, tutorialCompleted: true }));
  }, []);

  const completeDailyMission = React.useCallback((missionId: string) => {
    const todayDate = localDateKey();
    setState((prev) => {
      const dm = prev.dailyMissions || { date: '', completedIds: [] };
      const isToday = dm.date === todayDate;
      const currentIds = isToday ? dm.completedIds : [];
      if (currentIds.includes(missionId)) return prev;
      return { ...prev, dailyMissions: { date: todayDate, completedIds: [...currentIds, missionId] } };
    });
  }, []);

  const awardStreakShield = React.useCallback(() => {
    setState((prev) => ({ ...prev, streakShields: Math.min(3, (prev.streakShields ?? 0) + 1) }));
  }, []);

  const dismissWeeklyReview = React.useCallback(() => {
    const today = localDateKey();
    setState((prev) => ({ ...prev, lastWeeklyReviewDate: today }));
  }, []);

  const addGoal = React.useCallback((goal: Omit<Goal, 'id' | 'createdAt'>) => {
    const newGoal: Goal = {
      ...goal,
      id: `goal-${Date.now()}`,
      createdAt: new Date().toISOString(),
      currentValue: goal.currentValue || 0,
      isActive: true,
    };
    setState((prev) => ({
      ...prev,
      goals: [...(prev.goals || []), newGoal],
    }));
  }, []);

  const updateGoal = React.useCallback((id: string, updates: Partial<Goal>) => {
    setState((prev) => ({
      ...prev,
      goals: (prev.goals || []).map((g) => (g.id === id ? { ...g, ...updates } : g)),
    }));
  }, []);

  const deleteGoal = React.useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      goals: (prev.goals || []).filter((g) => g.id !== id),
    }));
  }, []);

  const toggleGoalActive = React.useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      goals: (prev.goals || []).map((g) => (g.id === id ? { ...g, isActive: !g.isActive } : g)),
    }));
  }, []);

  const updateGoalProgress = React.useCallback((id: string, currentValue: number) => {
    setState((prev) => ({
      ...prev,
      goals: (prev.goals || []).map((g) => {
        if (g.id !== id) return g;
        const completedAt = currentValue >= g.targetValue && !g.completedAt ? new Date().toISOString() : g.completedAt;
        return { ...g, currentValue, completedAt };
      }),
    }));
  }, []);

  return { completeTutorial, completeDailyMission, awardStreakShield, dismissWeeklyReview, addGoal, updateGoal, deleteGoal, toggleGoalActive, updateGoalProgress };
}
