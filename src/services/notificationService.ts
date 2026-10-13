import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { localDateKey } from '../utils/dateKey';
import { collectDueDailyReminderNotifications, type AppReminderLike, type SupplementReminderLike, type DailyReminderNotification } from './notifications/dailyReminderEngine';
import { NOTIFICATION_ICON } from './notifications/assets';

export type AppNotificationPermission = NotificationPermission | 'unsupported';
export const PERMISSION_CHANGED = 'flexoramind:notification-permission';
let nativePermission: AppNotificationPermission = 'default';

export function getPermission(): AppNotificationPermission {
  if (Capacitor.isNativePlatform()) return nativePermission;
  return typeof Notification === 'undefined' ? 'unsupported' : Notification.permission;
}

export async function refreshPermission(): Promise<AppNotificationPermission> {
  if (Capacitor.isNativePlatform()) {
    const result = await LocalNotifications.checkPermissions();
    nativePermission = result.display === 'granted' ? 'granted' : result.display === 'denied' ? 'denied' : 'default';
  }
  return getPermission();
}

export async function requestPermission(): Promise<AppNotificationPermission> {
  if (Capacitor.isNativePlatform()) {
    const result = await LocalNotifications.requestPermissions();
    nativePermission = result.display === 'granted' ? 'granted' : result.display === 'denied' ? 'denied' : 'default';
  } else if (getPermission() === 'default') {
    await Notification.requestPermission();
  }
  window.dispatchEvent(new Event(PERMISSION_CHANGED));
  return getPermission();
}

export interface ReminderState {
  reminders: AppReminderLike[];
  supplementLogs: Record<string, SupplementReminderLike[]>;
  notificationsEnabled: boolean;
  hydrationRemindersEnabled: boolean;
}
export interface DeliveryOptions { scope: string; sound?: boolean; vibrate?: number[] }
export type NotificationPayload = Omit<DailyReminderNotification, 'icon'> & { icon?: string };

function readDelivered(scope: string): Record<string, number> {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(`flexoramind:notifications:${scope}`) || '{}');
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    return Object.fromEntries(Object.entries(raw).filter(([, value]) => typeof value === 'number' && value > Date.now() - 2 * 86_400_000));
  } catch { return {}; }
}

const inFlight = new Set<string>();
/** Agenda o aviso de fim de um timer no aparelho (funciona com o app em segundo plano; B8). */
export async function scheduleTimerAlert(timerId: string, at: Date, title: string, body: string): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    if (await refreshPermission() !== 'granted') return;
    const id = nativeId(`timer:${timerId}`);
    await LocalNotifications.cancel({ notifications: [{ id }] }).catch(() => undefined);
    await LocalNotifications.schedule({ notifications: [{ id, title, body, schedule: { at, allowWhileIdle: true }, extra: { flexoramind: true } }] });
  } catch { /* aviso é um extra; o timer continua funcionando */ }
}

export async function cancelTimerAlert(timerId: string): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try { await LocalNotifications.cancel({ notifications: [{ id: nativeId(`timer:${timerId}`) }] }); } catch { /* nada agendado */ }
}

export async function send(payload: NotificationPayload, options: DeliveryOptions): Promise<boolean> {
  if (await refreshPermission() !== 'granted') return false;
  const delivered = readDelivered(options.scope);
  const flightKey = `${options.scope}:${payload.key}`;
  if (delivered[payload.key] || inFlight.has(flightKey)) return false;
  inFlight.add(flightKey);
  try {
    if (Capacitor.isNativePlatform()) {
      await LocalNotifications.schedule({ notifications: [{ id: nativeId(flightKey), title: payload.title, body: payload.body, extra: { flexoramind: true } }] });
    } else {
      const notificationOptions: NotificationOptions & { vibrate?: number[] } = {
        body: payload.body, icon: payload.icon || NOTIFICATION_ICON, badge: NOTIFICATION_ICON,
        tag: payload.key, silent: !options.sound, ...(options.sound ? { vibrate: options.vibrate } : {}),
      };
      const registration = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined;
      if (registration) await registration.showNotification(payload.title, notificationOptions);
      else new Notification(payload.title, notificationOptions);
    }
    delivered[payload.key] = Date.now();
    try { localStorage.setItem(`flexoramind:notifications:${options.scope}`, JSON.stringify(delivered)); } catch { /* private mode */ }
    return true;
  } catch { return false; }
  finally { inFlight.delete(flightKey); }
}

function nativeId(key: string): number {
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return (hash & 0x7fffffff) || 1;
}

/** Rolling queue survives process termination. iOS permits 64 pending alerts. */
export function upcomingNotifications(state: ReminderState, now = new Date()): Array<DailyReminderNotification & { at: Date }> {
  const result: Array<DailyReminderNotification & { at: Date }> = [];
  for (let day = 0; day < 7; day++) {
    const date = new Date(now);
    date.setDate(date.getDate() + day);
    const supplements = state.supplementLogs[localDateKey(date)] || [];
    const times = new Set(['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', ...state.reminders.map(r => r.time), ...supplements.map(s => s.time)]);
    for (const time of times) {
      if (!/^\d{1,2}:\d{2}$/.test(time)) continue;
      const [hours, minutes] = time.split(':').map(Number);
      if (hours === undefined || minutes === undefined || hours > 23 || minutes > 59) continue;
      const at = new Date(date);
      at.setHours(hours, minutes, 0, 0);
      if (at.getTime() <= now.getTime()) continue;
      result.push(...collectDueDailyReminderNotifications({ ...state, now: at, supplementLogs: supplements }).map(item => ({ ...item, at })));
    }
  }
  return result.sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, 60);
}

let nativeQueue = Promise.resolve();
let nativeFingerprint = '';
function syncNativeSchedule(state: ReminderState | null, options: DeliveryOptions): Promise<void> {
  const notifications = state ? upcomingNotifications(state) : [];
  const fingerprint = JSON.stringify([options.scope, notifications]);
  if (fingerprint === nativeFingerprint) return nativeQueue;
  nativeQueue = nativeQueue.catch(() => undefined).then(async () => {
    const pending = await LocalNotifications.getPending();
    const owned = pending.notifications.filter(n => n.extra?.flexoramind === true);
    if (owned.length) await LocalNotifications.cancel({ notifications: owned.map(n => ({ id: n.id })) });
    if (notifications.length) {
      await LocalNotifications.schedule({ notifications: notifications.map((n, index) => ({
        id: 1_000_000 + index, title: n.title, body: n.body, schedule: { at: n.at },
        extra: { flexoramind: true, key: n.key, scope: options.scope },
      })) });
    }
    nativeFingerprint = fingerprint;
  });
  return nativeQueue;
}

export function start(readState: () => ReminderState | null, options: DeliveryOptions): () => void {
  let stopped = false;
  let busy = false;
  const tick = async () => {
    if (stopped || busy) return;
    busy = true;
    try {
      const permission = await refreshPermission();
      if (stopped) return;
      const state = readState();
      if (Capacitor.isNativePlatform()) {
        await syncNativeSchedule(permission === 'granted' ? state : null, options);
      } else if (state && permission === 'granted') {
        const now = new Date();
        const due = collectDueDailyReminderNotifications({ ...state, now, supplementLogs: state.supplementLogs[localDateKey(now)] || [] });
        for (const item of due) await send(item, options);
      }
    } catch { /* retry permission or OS scheduling on next tick */ }
    finally { busy = false; }
  };
  void tick();
  const timer = window.setInterval(() => { void tick(); }, 30_000);
  const refresh = () => { void tick(); };
  window.addEventListener('focus', refresh);
  window.addEventListener(PERMISSION_CHANGED, refresh);
  document.addEventListener('visibilitychange', refresh);
  return () => {
    stopped = true;
    window.clearInterval(timer);
    window.removeEventListener('focus', refresh);
    window.removeEventListener(PERMISSION_CHANGED, refresh);
    document.removeEventListener('visibilitychange', refresh);
  };
}

export function stop(dispose: () => void): void { dispose(); }

export async function sendTest(scope = 'test'): Promise<boolean> {
  if (await requestPermission() !== 'granted') return false;
  return send({ key: `test:${Date.now()}`, title: 'FlexoraMind', body: 'Suas notificações estão funcionando.' }, { scope, sound: true });
}
