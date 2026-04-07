import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import type { BackgroundTrackingMode } from '../tracking/types';

type PermissionState = 'prompt' | 'prompt-with-rationale' | 'granted' | 'denied';

type PermissionPayload = {
  location?: PermissionState;
  coarseLocation?: PermissionState;
};

export type LocationSample = {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
};

export type LocationErrorCode =
  | 'permission_denied'
  | 'gps_disabled'
  | 'timeout'
  | 'unavailable'
  | 'unknown';

export type LocationError = {
  code: LocationErrorCode;
  message: string;
  cause?: unknown;
};

export type PermissionResult = {
  granted: boolean;
  precise: boolean;
  backgroundGranted: boolean | null;
  backgroundMode: BackgroundTrackingMode;
};

type TrackingOptions = {
  intervalMs?: number;
  timeoutMs?: number;
  maximumAgeMs?: number;
};

const DEFAULT_INTERVAL_MS = 3000;
const DEFAULT_TIMEOUT_MS = 12000;
const DEFAULT_MAXIMUM_AGE_MS = 1200;

const FINE_ACCURACY_MAX_METERS = 80;
const COARSE_ACCURACY_MAX_METERS = 150;

function isGpsDisabledError(error: unknown) {
  const message = String((error as any)?.message || '').toLowerCase();
  return (
    message.includes('location disabled') ||
    message.includes('location services') ||
    message.includes('provider disabled') ||
    message.includes('gps') ||
    message.includes('services are not enabled')
  );
}

function normalizeLocationError(error: unknown): LocationError {
  const code = String((error as any)?.code || '').toLowerCase();
  const message = String((error as any)?.message || '');

  if (isGpsDisabledError(error)) {
    return { code: 'gps_disabled', message: 'GPS desligado. Ative a localização do aparelho.', cause: error };
  }
  if (code.includes('permission') || code === '1') {
    return { code: 'permission_denied', message: 'Permissão de localização negada.', cause: error };
  }
  if (code.includes('timeout') || code === '3') {
    return { code: 'timeout', message: 'Tempo limite excedido ao obter localização.', cause: error };
  }
  if (code.includes('position unavailable') || code === '2') {
    return { code: 'unavailable', message: 'Localização indisponível no momento.', cause: error };
  }
  return { code: 'unknown', message: message || 'Falha inesperada na geolocalização.', cause: error };
}

function toLocationSample(position: any): LocationSample {
  return {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
    accuracy: position.coords.accuracy ?? 999,
    timestamp: position.timestamp || Date.now(),
  };
}

export class LocationService {
  private watchId: string | null = null;
  private recoveryTimer: ReturnType<typeof setInterval> | null = null;
  private intervalMs = DEFAULT_INTERVAL_MS;
  private accuracyLimit = FINE_ACCURACY_MAX_METERS;
  private onSample: ((sample: LocationSample) => void) | null = null;
  private onError: ((error: LocationError) => void) | null = null;

  getAccuracyLimit() {
    return this.accuracyLimit;
  }

  async requestPermissions(options: { prompt?: boolean; backgroundMode?: BackgroundTrackingMode } = {}): Promise<PermissionResult> {
    const prompt = options.prompt !== false;
    const desiredBackgroundMode = options.backgroundMode ?? 'pause';

    let checked: PermissionPayload | null = null;
    try {
      checked = (await Geolocation.checkPermissions()) as PermissionPayload;
    } catch (error) {
      if (isGpsDisabledError(error)) {
        throw normalizeLocationError(error);
      }
    }

    const hasFine = checked?.location === 'granted';
    const hasCoarse = checked?.coarseLocation === 'granted';

    let finalPermission = checked;
    if (!(hasFine || hasCoarse) && prompt) {
      try {
        const requestPayload =
          Capacitor.getPlatform() === 'android'
            ? ({ permissions: ['location', 'coarseLocation'] } as any)
            : ({ permissions: ['location'] } as any);
        finalPermission = (await Geolocation.requestPermissions(requestPayload)) as PermissionPayload;
      } catch (error) {
        if (isGpsDisabledError(error)) {
          throw normalizeLocationError(error);
        }
        throw normalizeLocationError(error);
      }
    }

    const grantedFine = finalPermission?.location === 'granted';
    const grantedCoarse = finalPermission?.coarseLocation === 'granted';
    const granted = grantedFine || grantedCoarse;
    this.accuracyLimit = grantedFine ? FINE_ACCURACY_MAX_METERS : COARSE_ACCURACY_MAX_METERS;

    let backgroundGranted: boolean | null = null;
    let backgroundMode = desiredBackgroundMode;
    if (granted && desiredBackgroundMode === 'continue') {
      backgroundGranted = await this.requestBackgroundPermission();
      if (backgroundGranted !== true) {
        backgroundMode = 'pause';
      }
    }

    return {
      granted,
      precise: grantedFine,
      backgroundGranted,
      backgroundMode,
    };
  }

  async getCurrentLocation(options: { timeoutMs?: number; maximumAgeMs?: number; enableHighAccuracy?: boolean } = {}): Promise<LocationSample> {
    try {
      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: options.enableHighAccuracy ?? true,
        timeout: options.timeoutMs ?? DEFAULT_TIMEOUT_MS,
        maximumAge: options.maximumAgeMs ?? DEFAULT_MAXIMUM_AGE_MS,
      });
      return toLocationSample(position);
    } catch (error) {
      throw normalizeLocationError(error);
    }
  }

  async startTracking(
    callback: (sample: LocationSample) => void,
    onError?: (error: LocationError) => void,
    options: TrackingOptions = {},
  ) {
    this.onSample = callback;
    this.onError = onError || null;
    this.intervalMs = options.intervalMs ?? DEFAULT_INTERVAL_MS;

    await this.stopTracking();

    try {
      const watchId = await Geolocation.watchPosition(
        {
          enableHighAccuracy: true,
          timeout: options.timeoutMs ?? DEFAULT_TIMEOUT_MS,
          maximumAge: options.maximumAgeMs ?? DEFAULT_MAXIMUM_AGE_MS,
          minimumUpdateInterval: this.intervalMs,
          interval: this.intervalMs,
          enableLocationFallback: true,
        },
        (position, error) => {
          if (error) {
            const normalized = normalizeLocationError(error);
            this.onError?.(normalized);
            this.startRecoveryMode();
            return;
          }
          if (!position) return;

          this.stopRecoveryMode();
          this.onSample?.(toLocationSample(position));
        },
      );

      this.watchId = watchId;
    } catch (error) {
      const normalized = normalizeLocationError(error);
      this.onError?.(normalized);
      this.startRecoveryMode();
      throw normalized;
    }
  }

  async stopTracking() {
    this.stopRecoveryMode();

    if (this.watchId) {
      const id = this.watchId;
      this.watchId = null;
      await Geolocation.clearWatch({ id }).catch(() => undefined);
    }
  }

  private async requestBackgroundPermission(): Promise<boolean | null> {
    if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android' || typeof window === 'undefined') {
      return null;
    }

    const pluginHost = (window as any).Capacitor?.Plugins;
    const androidPermissions = pluginHost?.AndroidPermissions || pluginHost?.Permissions;
    if (!androidPermissions?.requestPermissions) {
      return null;
    }

    try {
      const result = await androidPermissions.requestPermissions({
        permissions: ['android.permission.ACCESS_BACKGROUND_LOCATION'],
      });

      const bag = result?.permissions ?? result ?? {};
      const state =
        bag['android.permission.ACCESS_BACKGROUND_LOCATION'] ??
        bag.ACCESS_BACKGROUND_LOCATION ??
        bag.backgroundLocation;

      if (typeof state === 'boolean') return state;
      if (typeof state === 'string') return state.toLowerCase() === 'granted';
      return null;
    } catch {
      return false;
    }
  }

  private startRecoveryMode() {
    if (this.recoveryTimer) return;

    this.recoveryTimer = setInterval(() => {
      void this.getCurrentLocation({
        enableHighAccuracy: true,
        timeoutMs: Math.min(7000, DEFAULT_TIMEOUT_MS),
        maximumAgeMs: 0,
      })
        .then((sample) => {
          this.onSample?.(sample);
        })
        .catch((error) => {
          this.onError?.(error);
        });
    }, Math.max(this.intervalMs * 2, 4500));
  }

  private stopRecoveryMode() {
    if (!this.recoveryTimer) return;
    clearInterval(this.recoveryTimer);
    this.recoveryTimer = null;
  }
}
