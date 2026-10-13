/**
 * Tamanho máximo das listas de histórico no documento do usuário.
 * São os limites das regras do Firestore (esquema v1): passar deles fazia a gravação ser recusada.
 * O treino 51 apagava o mais antigo; agora o limite é 200 (B7).
 */
export const HISTORY_LIMITS = {
  workoutHistory: 200,
  weightHistory: 370,
  healthHistory: 370,
} as const;

export type HistoryField = keyof typeof HISTORY_LIMITS;

/** Mantém os itens mais recentes. `newestFirst` indica a ordem da lista (treinos ficam do mais novo para o mais antigo). */
export function keepNewest<T>(list: T[], field: HistoryField, newestFirst: boolean): T[] {
  const limit = HISTORY_LIMITS[field];
  if (list.length <= limit) return list;
  return newestFirst ? list.slice(0, limit) : list.slice(list.length - limit);
}
