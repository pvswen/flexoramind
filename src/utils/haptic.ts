import { Capacitor } from '@capacitor/core';

// Module-level vibration setting — synced from AppContext settings
let vibrationLevel: 'off' | 'light' | 'strong' = 'light';
type HapticsModule = typeof import('@capacitor/haptics');
let hapticsModulePromise: Promise<HapticsModule> | null = null;

const loadHapticsModule = () => {
  if (!hapticsModulePromise) {
    hapticsModulePromise = import('@capacitor/haptics');
  }
  return hapticsModulePromise;
};

export type VibrationPreference = 'off' | 'light' | 'strong' | boolean | undefined;

export const resolveVibrationPreference = (
  hapticsEnabled: boolean | undefined,
  level: VibrationPreference,
): 'off' | 'light' | 'strong' => {
  if (!hapticsEnabled) return 'off';
  return level === 'strong' ? 'strong' : 'light';
};

export const getNotificationVibrationPattern = (
  hapticsEnabled: boolean | undefined,
  level: VibrationPreference,
): number[] | undefined => {
  const resolvedLevel = resolveVibrationPreference(hapticsEnabled, level);
  if (resolvedLevel === 'off') return undefined;
  return resolvedLevel === 'strong' ? [300, 100, 300, 100, 300] : [100, 50, 100];
};

export const setVibrationLevel = (level: 'off' | 'light' | 'strong') => {
  vibrationLevel = level;
};

export const triggerHaptic = (type: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error' = 'light'): void => {
  if (vibrationLevel === 'off') return;

  if (Capacitor.isNativePlatform()) {
    void loadHapticsModule()
      .then(({ Haptics, ImpactStyle, NotificationType }) => {
        // Map vibration level + type to ImpactStyle
        const useHeavy = vibrationLevel === 'strong' && (type === 'heavy' || type === 'medium');
        const style = useHeavy ? ImpactStyle.Heavy : vibrationLevel === 'strong' ? ImpactStyle.Medium : ImpactStyle.Light;

        if (type === 'success') {
          void Haptics.notification({ type: NotificationType.Success });
        } else if (type === 'error') {
          void Haptics.notification({ type: NotificationType.Error });
        } else if (type === 'warning') {
          void Haptics.notification({ type: NotificationType.Warning });
        } else {
          void Haptics.impact({ style });
        }
      })
      .catch(() => undefined);
    return;
  }

  // Web fallback (navigator.vibrate not available in Android WebView, but works in browsers)
  if (!navigator.vibrate) return;
  switch (type) {
    case 'light': navigator.vibrate(10); break;
    case 'medium': navigator.vibrate(20); break;
    case 'heavy': navigator.vibrate(50); break;
    case 'success': navigator.vibrate([20, 50, 20]); break;
    case 'warning': navigator.vibrate([50, 100, 50]); break;
    case 'error': navigator.vibrate([100, 50, 100, 50, 100]); break;
    default: navigator.vibrate(10);
  }
};
