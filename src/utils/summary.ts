import { AppState } from '../context/AppContext';
import { TOTAL_TASKS } from '../data/core/tasks';

export const calculateWeeklySummary = (state: AppState, currentDay: number) => {
  let completedTasks = 0;
  let workoutsDone = 0;
  let totalHydration = 0;
  let daysWithData = 0;

  // Itera pelos últimos 7 dias
  for (let i = 0; i < 7; i++) {
    const day = currentDay - i;
    if (day < 1) continue; 

    const dayKey = String(day);
    
    // 1. Tarefas
    const dayData = state.days[dayKey];
    if (dayData) {
      completedTasks += dayData.tasks.filter(Boolean).length;
      daysWithData++;
    }

    // 2. Treinos
    const workoutData = state.workouts[dayKey];
    if (workoutData) {
      workoutsDone += workoutData.length;
    }

    // 3. Hidratação
    const checkinData = state.dailyCheckins?.[dayKey];
    if (checkinData && checkinData.hydration) {
      totalHydration += checkinData.hydration;
    }
  }

  const avgHydration = daysWithData > 0 ? Math.round(totalHydration / daysWithData) : 0;

  return { completedTasks, workoutsDone, totalHydration, daysWithData, avgHydration };
};

export const calculateDiarySummary = (state: AppState, currentDay: number) => {
  let totalMood = 0;
  let totalEnergy = 0;
  let entriesCount = 0;
  const tagsCount: Record<string, number> = {};

  // Itera pelos últimos 7 dias
  for (let i = 0; i < 7; i++) {
    const day = currentDay - i;
    if (day < 1) continue;

    const dayKey = String(day);
    const entry = state.diary[dayKey];
    
    if (entry) {
      totalMood += entry.mood;
      totalEnergy += entry.energy;
      entriesCount++;
      entry.tags.forEach(tag => {
        tagsCount[tag] = (tagsCount[tag] || 0) + 1;
      });
    }
  }

  if (entriesCount === 0) return "Continue registrando seu diário para ver seu resumo semanal!";

  const avgMood = Math.round(totalMood / entriesCount);
  const avgEnergy = Math.round(totalEnergy / entriesCount);
  
  const topTags = Object.entries(tagsCount)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 2)
    .map(([tag]) => tag);

  let summary = `Você registrou ${entriesCount} entradas esta semana. `;
  summary += `Seu humor médio foi ${avgMood}/5 e sua energia ${avgEnergy}/5. `;
  if (topTags.length > 0) {
    summary += `Seus temas principais foram: ${topTags.join(', ')}.`;
  }
  
  return summary;
};
