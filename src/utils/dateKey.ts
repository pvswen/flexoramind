/** Calendar days are local dates, while event timestamps remain ISO instants. */
export function localDateKey(date = new Date()): string {
  if (!Number.isFinite(date.getTime())) throw new RangeError('Data inválida');
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function parseDateKey(value: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) throw new RangeError('Dia inválido');
  // Noon avoids nonexistent local midnights when daylight saving time starts.
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12);
  if (localDateKey(date) !== value) throw new RangeError('Dia inválido');
  return date;
}

export function addCalendarDays(key: string, amount: number): string {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + amount);
  return localDateKey(date);
}

export function calendarDayDifference(later: string, earlier: string): number {
  const ordinal = (key: string) => {
    const date = parseDateKey(key);
    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
  };
  return ordinal(later) - ordinal(earlier);
}

export function dateKeyFromTimestamp(value: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? localDateKey(parseDateKey(value)) : localDateKey(new Date(value));
}
