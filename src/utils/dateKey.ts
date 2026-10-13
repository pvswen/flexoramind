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

/** Lê "AAAA-MM-DD" como dia local (meio-dia); outros formatos seguem o `Date` normal. Datas puras em UTC mudavam de dia no Brasil (B15). */
export function parseLocalDate(value: string | undefined | null): Date | null {
  if (!value) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    try { return parseDateKey(value); } catch { return null; }
  }
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date : null;
}

/** Idade em anos completos a partir da data de nascimento, ou null se ela não for válida. */
export function ageFromDob(dob: string | undefined | null, today = new Date()): number | null {
  const birth = parseLocalDate(dob);
  if (!birth) return null;
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age >= 0 && age < 130 ? age : null;
}

/** Dias de calendário até um prazo (negativo quando já passou), ou null se o prazo for inválido. */
export function daysUntil(deadline: string | undefined | null, today = new Date()): number | null {
  if (!deadline) return null;
  try {
    return calendarDayDifference(dateKeyFromTimestamp(deadline), localDateKey(today));
  } catch {
    return null;
  }
}
