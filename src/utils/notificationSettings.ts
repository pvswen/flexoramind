import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor, registerPlugin } from '@capacitor/core';

type NotificationSettingsPlugin = {
  open: () => Promise<{ opened?: boolean }>;
};

const NotificationSettings = registerPlugin<NotificationSettingsPlugin>('NotificationSettings');

export async function openSystemNotificationSettings(): Promise<boolean> {
  if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android') {
    try {
      await NotificationSettings.open();
      return true;
    } catch {
      // Fallback below for devices where the plugin is not available yet.
      try {
        const appInfo = await CapacitorApp.getInfo();
        if (typeof window !== 'undefined') {
          window.location.href = `intent:#Intent;action=android.settings.APP_NOTIFICATION_SETTINGS;S.android.provider.extra.APP_PACKAGE=${appInfo.id};end`;
          return true;
        }
      } catch {
        // Ignore and continue to generic fallback.
      }
    }
  }

  if (typeof window === 'undefined') {
    return false;
  }

  try {
    window.location.href = 'app-settings:';
    return true;
  } catch {
    return false;
  }
}
