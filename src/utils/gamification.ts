import { LEVELS, TOTAL_TASKS } from '../constants';

export interface LevelInfo {
  lIdx: number;
  lv: (typeof LEVELS)[number];
  lN: (typeof LEVELS)[number];
  xpIn: number;
  xpNeed: number;
  xpPct: number;
  isMaxLevel: boolean;
}

/**
 * Retorna o nível atual, próximo nível e percentual de progresso para o total de XP fornecido.
 */
export function getLevelInfo(totalXP = 0): LevelInfo {
  let lIdx = 0;
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (totalXP >= LEVELS[i].min) {
      lIdx = i;
      break;
    }
  }
  const lv = LEVELS[lIdx];
  const lN = LEVELS[Math.min(lIdx + 1, LEVELS.length - 1)];
  const xpIn = Math.max(0, totalXP - lv.min);
  const xpNeed = lN.min - lv.min;
  const xpPct = xpNeed > 0 ? Math.min(100, Math.round((xpIn / xpNeed) * 100)) : 100;
  const isMaxLevel = lIdx >= LEVELS.length - 1;

  return { lIdx, lv, lN, xpIn, xpNeed, xpPct, isMaxLevel };
}

/**
 * Calcula a sequência (streak) de dias concluídos a partir do dia atual retrocedendo até 1.
 */
export function calculateStreak(
  days: Record<string, { completed?: boolean } | undefined> = {},
  currentDay = 1,
): number {
  let streak = 0;
  for (let d = currentDay; d >= 1; d--) {
    if (days[String(d)]?.completed) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

/**
 * Calcula o percentual de tarefas concluídas no dia (0 a 100).
 */
export function calculateTaskProgress(tasks: boolean[] = []): number {
  if (!tasks || tasks.length === 0) return 0;
  const doneCount = tasks.filter(Boolean).length;
  return Math.min(100, Math.round((doneCount / TOTAL_TASKS) * 100));
}
