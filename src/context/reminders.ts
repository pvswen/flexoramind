import type { AppReminder } from './appState';

const REMINDER_WEEKDAY_CANONICAL = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] as const;
const REMINDER_WEEKDAY_MAP: Record<string, typeof REMINDER_WEEKDAY_CANONICAL[number]> = {
  dom: 'Dom',
  domingo: 'Dom',
  seg: 'Seg',
  segunda: 'Seg',
  ter: 'Ter',
  terca: 'Ter',
  terça: 'Ter',
  qua: 'Qua',
  quarta: 'Qua',
  qui: 'Qui',
  quinta: 'Qui',
  sex: 'Sex',
  sexta: 'Sex',
  sab: 'Sáb',
  sábado: 'Sáb',
  sabado: 'Sáb',
};

export function stripDiacritics(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function normalizeReminderToken(value: string) {
  return stripDiacritics(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function normalizeReminderTime(time: string) {
  const match = /^(\d{1,2}):(\d{2})$/.exec((time || '').trim());
  if (!match) return '08:00';
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return '08:00';
  const safeHours = Math.min(23, Math.max(0, hours));
  const safeMinutes = Math.min(59, Math.max(0, minutes));
  return `${String(safeHours).padStart(2, '0')}:${String(safeMinutes).padStart(2, '0')}`;
}

export function normalizeReminderFrequency(frequency: string[]) {
  const normalized = (frequency || [])
    .map((day) => REMINDER_WEEKDAY_MAP[normalizeReminderToken(day)])
    .filter(Boolean);

  const unique = Array.from(new Set(normalized));
  const withFallback = unique.length ? unique : ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'];

  return REMINDER_WEEKDAY_CANONICAL.filter((day) => withFallback.includes(day));
}

export function normalizeReminderType(type: string) {
  const trimmed = (type || '').trim();
  return trimmed || 'Treino Geral';
}

export function reminderSortScore(reminder: Pick<AppReminder, 'time' | 'type'>) {
  const [hours, minutes] = reminder.time.split(':').map(Number);
  const safeHours = Number.isFinite(hours) ? hours : 0;
  const safeMinutes = Number.isFinite(minutes) ? minutes : 0;
  return safeHours * 60 + safeMinutes;
}

export function buildReminderFingerprint(reminder: Pick<AppReminder, 'time' | 'frequency' | 'type'>) {
  const sortedFrequency = [...reminder.frequency].sort().join('|');
  return `${reminder.time}::${reminder.type.toLowerCase()}::${sortedFrequency}`;
}

export function createReminderId() {
  return `rem_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function normalizeReminderEntry(reminder: Partial<AppReminder> | null | undefined): AppReminder | null {
  if (!reminder) return null;

  const normalized: AppReminder = {
    ...reminder,
    id: (reminder.id || createReminderId()).trim(),
    time: normalizeReminderTime(reminder.time || ''),
    frequency: normalizeReminderFrequency(reminder.frequency || []),
    type: normalizeReminderType(reminder.type || ''),
    active: reminder.active !== false,
    createdAt: reminder.createdAt || undefined,
    updatedAt: reminder.updatedAt || undefined,
  };

  if (!normalized.id) {
    normalized.id = createReminderId();
  }

  return normalized;
}

export function normalizeRemindersCollection(reminders: AppReminder[] | undefined) {
  const fingerprintMap = new Map<string, AppReminder>();

  for (const item of reminders || []) {
    const normalized = normalizeReminderEntry(item);
    if (!normalized) continue;
    fingerprintMap.set(normalized.routine ? `routine:${normalized.id}` : buildReminderFingerprint(normalized), normalized);
  }

  return Array.from(fingerprintMap.values()).sort(
    (a, b) => reminderSortScore(a) - reminderSortScore(b) || a.type.localeCompare(b.type)
  );
}
