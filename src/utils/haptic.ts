import { Capacitor } from '@capacitor/core';

export type VibrationLevel = 'off' | 'light' | 'medium' | 'strong';
export type HapticType = 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error';

// Module-level vibration setting, synced from AppContext settings.
let vibrationLevel: VibrationLevel = 'light';
type HapticsModule = typeof import('@capacitor/haptics');
let hapticsModulePromise: Promise<HapticsModule> | null = null;

const loadHapticsModule = () => {
  if (!hapticsModulePromise) {
    hapticsModulePromise = import('@capacitor/haptics');
  }
  return hapticsModulePromise;
};

export type VibrationPreference = VibrationLevel | boolean | undefined;

export const resolveVibrationPreference = (
  hapticsEnabled: boolean | undefined,
  level: VibrationPreference,
): VibrationLevel => {
  if (!hapticsEnabled) return 'off';
  if (level === false || level === 'off') return 'off';
  if (level === 'light' || level === 'medium' || level === 'strong') return level;
  return 'light';
};

export const getNotificationVibrationPattern = (
  hapticsEnabled: boolean | undefined,
  level: VibrationPreference,
): number[] | undefined => {
  const resolvedLevel = resolveVibrationPreference(hapticsEnabled, level);
  if (resolvedLevel === 'off') return undefined;
  if (resolvedLevel === 'strong') return [300, 100, 300, 100, 300];
  if (resolvedLevel === 'medium') return [180, 70, 180];
  return [100, 50, 100];
};

export const setVibrationLevel = (level: VibrationLevel) => {
  vibrationLevel = level;
};

const getWebVibrationPattern = (type: HapticType, level: Exclude<VibrationLevel, 'off'>): number | number[] => {
  const base = level === 'strong' ? 32 : level === 'medium' ? 20 : 10;

  switch (type) {
    case 'light':
      return base;
    case 'medium':
      return level === 'strong' ? 48 : level === 'medium' ? 32 : 18;
    case 'heavy':
      return level === 'strong' ? 72 : level === 'medium' ? 48 : 28;
    case 'success':
      return [base, 45, base];
    case 'warning':
      return [base * 2, 80, base * 2];
    case 'error':
      return [base * 3, 50, base * 2, 50, base * 3];
    default:
      return base;
  }
};

export const triggerHaptic = (type: HapticType = 'light'): void => {
  if (vibrationLevel === 'off') return;

  if (Capacitor.isNativePlatform()) {
    void loadHapticsModule()
      .then(({ Haptics, ImpactStyle, NotificationType }) => {
        const style =
          vibrationLevel === 'strong'
            ? ImpactStyle.Heavy
            : vibrationLevel === 'medium'
              ? ImpactStyle.Medium
              : ImpactStyle.Light;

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

  const webNavigator = typeof navigator !== 'undefined' ? navigator : undefined;
  if (!webNavigator?.vibrate) return;
  webNavigator.vibrate(getWebVibrationPattern(type, vibrationLevel));
};
