import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { collectDueDailyReminderNotifications, shouldTriggerComebackReminder } from '../services/notifications/dailyReminderEngine';
import { start, send, sendTest, upcomingNotifications, PERMISSION_CHANGED } from '../services/notificationService';

const state = { notificationsEnabled: true, hydrationRemindersEnabled: true, reminders: [], supplementLogs: {} };
describe('notification delivery', () => {
  const NotificationMock = vi.fn();
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 8, 7, 8, 0));
    Object.assign(NotificationMock, { permission: 'default', requestPermission: vi.fn(async () => {
      Object.assign(NotificationMock, { permission: 'granted' });
      return 'granted';
    }) });
    vi.stubGlobal('Notification', NotificationMock);
    NotificationMock.mockClear();
    localStorage.clear();
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
  it('starts delivering when permission is granted after startup', async () => {
    const stop = start(() => state, { scope: 'user' });
    await vi.advanceTimersByTimeAsync(1);
    expect(NotificationMock).not.toHaveBeenCalled();
    Object.assign(NotificationMock, { permission: 'granted' });
    window.dispatchEvent(new Event(PERMISSION_CHANGED));
    await vi.advanceTimersByTimeAsync(1);
    expect(NotificationMock).toHaveBeenCalledTimes(1);
    stop();
    const stopReload = start(() => state, { scope: 'user' });
    await vi.advanceTimersByTimeAsync(1);
    expect(NotificationMock).toHaveBeenCalledTimes(1);
    stopReload();
  });
  it('sends an actual test notification', async () => {
    expect(await sendTest()).toBe(true);
    expect(NotificationMock).toHaveBeenCalledOnce();
  });
  it('does not record a failed delivery as delivered', async () => {
    Object.assign(NotificationMock, { permission: 'granted' });
    NotificationMock.mockImplementationOnce(() => { throw new Error('unsupported'); });
    const item = { key: 'retry', title: 'test', body: 'body' };
    expect(await send(item, { scope: 'user' })).toBe(false);
    expect(await send(item, { scope: 'user' })).toBe(true);
  });
  it('respects the global switch and the native queue capacity', () => {
    expect(collectDueDailyReminderNotifications({ ...state, now: new Date(), supplementLogs: [], notificationsEnabled: false })).toEqual([]);
    expect(upcomingNotifications(state).length).toBeLessThanOrEqual(60);
    expect(upcomingNotifications(state).every(n => n.at.getTime() > Date.now())).toBe(true);
    expect(shouldTriggerComebackReminder('invalid', new Date())).toBe(false);
  });
});
