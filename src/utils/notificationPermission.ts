import { getPermission, refreshPermission, requestPermission, type AppNotificationPermission } from '../services/notificationService';
export type { AppNotificationPermission } from '../services/notificationService';

export const getNotificationPermissionState = (): AppNotificationPermission => {
  return getPermission();
};

export const openNotificationSettingsAndRefreshPermission = async (): Promise<AppNotificationPermission> => {
  const { openSystemNotificationSettings } = await import('./notificationSettings');
  await openSystemNotificationSettings();
  return refreshPermission();
};

export const ensureNotificationPermission = async (): Promise<AppNotificationPermission> => {
  const current = getNotificationPermissionState();
  if (current === 'unsupported' || current === 'granted') return current;

  if (current === 'default') {
    return requestPermission();
  }

  return openNotificationSettingsAndRefreshPermission();
};

export const requestNotificationPermissionIfDefault = async (): Promise<AppNotificationPermission> => {
  const current = getNotificationPermissionState();
  if (current !== 'default') return current;
  return requestPermission();
};

export const canEnableNotificationSetting = (permission: AppNotificationPermission): boolean => (
  permission === 'granted'
);

export const isNotificationGranted = (): boolean => getNotificationPermissionState() === 'granted';
