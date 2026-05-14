export type AppNotificationPermission = NotificationPermission | 'unsupported';

export const getNotificationPermissionState = (): AppNotificationPermission => {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
};

export const openNotificationSettingsAndRefreshPermission = async (): Promise<AppNotificationPermission> => {
  const { openSystemNotificationSettings } = await import('./notificationSettings');
  await openSystemNotificationSettings();
  return getNotificationPermissionState();
};

export const ensureNotificationPermission = async (): Promise<AppNotificationPermission> => {
  const current = getNotificationPermissionState();
  if (current === 'unsupported' || current === 'granted') return current;

  if (current === 'default') {
    return Notification.requestPermission();
  }

  return openNotificationSettingsAndRefreshPermission();
};

export const requestNotificationPermissionIfDefault = async (): Promise<AppNotificationPermission> => {
  const current = getNotificationPermissionState();
  if (current !== 'default') return current;
  return Notification.requestPermission();
};

export const canEnableNotificationSetting = (permission: AppNotificationPermission): boolean => (
  permission === 'granted' || permission === 'unsupported'
);

export const isNotificationGranted = (): boolean => getNotificationPermissionState() === 'granted';
