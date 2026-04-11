export interface AppReminderLike {
  id: string;
  time: string;
  frequency: string[];
  type: string;
  active: boolean;
}

export interface SupplementReminderLike {
  id: string;
  name: string;
  time: string;
  taken: boolean;
}

export interface DailyReminderNotification {
  key: string;
  title: string;
  body: string;
  icon: string;
}

const HYDRATION_HOURS = [8, 10, 12, 14, 16, 18, 20];

const WEEKDAY_ALIASES: string[][] = [
  ['dom', 'domingo'],
  ['seg', 'segunda'],
  ['ter', 'terca', 'terça'],
  ['qua', 'quarta'],
  ['qui', 'quinta'],
  ['sex', 'sexta'],
  ['sab', 'sáb', 'sabado', 'sábado'],
];

function stripDiacritics(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function normalizeToken(value: string) {
  return stripDiacritics(value).toLowerCase().replace(/[^a-z0-9]/g, '');
}

function normalizeTime(value: string) {
  const match = /^(\d{1,2}):(\d{2})$/.exec((value || '').trim());
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return null;
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;

  return { hours, minutes };
}

function isSameClockMinute(time: string, now: Date) {
  const parsed = normalizeTime(time);
  if (!parsed) return false;
  return parsed.hours === now.getHours() && parsed.minutes === now.getMinutes();
}

function formatDateKey(now: Date) {
  return now.toISOString().split('T')[0];
}

function matchesFrequencyForToday(frequency: string[] | undefined, now: Date) {
  if (!frequency || frequency.length === 0) return true;

  const normalized = new Set(frequency.map((item) => normalizeToken(item)).filter(Boolean));
  if (normalized.size === 0) return true;

  const aliases = WEEKDAY_ALIASES[now.getDay()] || [];
  return aliases.some((alias) => normalized.has(normalizeToken(alias)));
}

export function shouldTriggerComebackReminder(lastLoginDate: string | undefined, now: Date, minimumInactiveDays = 2) {
  if (!lastLoginDate) return false;
  const lastLogin = new Date(lastLoginDate);
  if (Number.isNaN(lastLogin.getTime())) return false;

  const diffDays = Math.floor((now.getTime() - lastLogin.getTime()) / (1000 * 60 * 60 * 24));
  return diffDays >= minimumInactiveDays;
}

interface CollectDueNotificationsInput {
  now: Date;
  reminders: AppReminderLike[];
  supplementLogs: SupplementReminderLike[];
  notificationsEnabled: boolean;
  hydrationRemindersEnabled: boolean;
}

export function collectDueDailyReminderNotifications({
  now,
  reminders,
  supplementLogs,
  notificationsEnabled,
  hydrationRemindersEnabled,
}: CollectDueNotificationsInput): DailyReminderNotification[] {
  const dateKey = formatDateKey(now);
  const dueNotifications: DailyReminderNotification[] = [];

  if (hydrationRemindersEnabled && now.getMinutes() === 0 && HYDRATION_HOURS.includes(now.getHours())) {
    dueNotifications.push({
      key: `hydration:${dateKey}:${now.getHours()}`,
      title: 'Hora de beber agua!',
      body: 'Mantenha-se hidratado para bater sua meta do dia.',
      icon: '/droplet-icon.png',
    });
  }

  if (!notificationsEnabled) {
    return dueNotifications;
  }

  for (const reminder of reminders || []) {
    if (!reminder || !reminder.active) continue;
    if (!matchesFrequencyForToday(reminder.frequency, now)) continue;
    if (!isSameClockMinute(reminder.time, now)) continue;

    const label = (reminder.type || '').trim() || 'Atividade';
    dueNotifications.push({
      key: `custom:${reminder.id}:${dateKey}:${reminder.time}`,
      title: `Lembrete: ${label}`,
      body: `Agora e horario de ${label.toLowerCase()}.`,
      icon: '/logo.svg',
    });
  }

  for (const supplement of supplementLogs || []) {
    if (!supplement || supplement.taken) continue;
    if (!isSameClockMinute(supplement.time, now)) continue;

    dueNotifications.push({
      key: `supplement:${supplement.id}:${dateKey}:${supplement.time}`,
      title: 'Hora do suplemento',
      body: `${supplement.name} esta agendado para agora.`,
      icon: '/logo.svg',
    });
  }

  return dueNotifications;
}

