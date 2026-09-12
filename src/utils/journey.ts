/**
 * Retorna o total de dias no mês da data informada (padrão: data atual).
 */
export function getDaysInCurrentMonth(date = new Date()): number {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

/**
 * Calcula o dia atual da jornada (1 a 31) baseado na data inicial do usuário e na data de referência.
 */
export function getJourneyDay(startDate?: string, today = new Date()): number {
  if (!startDate) return 1;
  try {
    const start = new Date(`${startDate}T00:00:00`);
    if (Number.isNaN(start.getTime())) return 1;
    const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    const current = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const daysInMonth = getDaysInCurrentMonth(today);
    const diff = Math.floor((current.getTime() - startDay.getTime()) / 86_400_000) + 1;
    return Math.min(daysInMonth, Math.max(1, diff));
  } catch {
    return 1;
  }
}
