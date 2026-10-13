/**
 * Retorna o total de dias no mês da data informada (padrão: data atual).
 */
export function getDaysInCurrentMonth(date = new Date()): number {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

/**
 * Dia da jornada para uma data (pode ser 0 ou negativo antes da data inicial; NaN se a data inicial for inválida).
 * Cada dia real tem uma chave própria: o dia 32 é o dia seguinte ao 31, sem voltar ou repetir.
 */
export function journeyDayForDate(startDate: string | undefined, date: Date): number {
  if (!startDate) return Number.NaN;
  const start = new Date(`${startDate}T00:00:00`);
  if (Number.isNaN(start.getTime())) return Number.NaN;
  const startDay = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const current = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((current - startDay) / 86_400_000) + 1;
}

/**
 * Calcula o dia atual da jornada (1, 2, 3…) a partir da data inicial do usuário.
 * Antes havia um teto no tamanho do mês, que fazia dias diferentes gravarem na mesma chave (B1).
 */
export function getJourneyDay(startDate?: string, today = new Date()): number {
  if (!startDate) return 1;
  try {
    const day = journeyDayForDate(startDate, today);
    return Number.isFinite(day) ? Math.max(1, day) : 1;
  } catch {
    return 1;
  }
}
