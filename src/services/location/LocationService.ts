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

export type PermissionStatus = {
  granted: boolean;
  precise: boolean;
  location: PermissionState;
  coarseLocation: PermissionState | 'unknown';
};

type TrackingOptions = {
  intervalMs?: number;
  timeoutMs?: number;
  maximumAgeMs?: number;
};

const DEFAULT_INTERVAL_MS = 3000;
const DEFAULT_TIMEOUT_MS = 12000;
const DEFAULT_MAXIMUM_AGE_MS = 1000;
const RECOVERY_INTERVAL_MS = 6000;

function normalizeLocationError(error: unknown): LocationError {
  const code = String((error as any)?.code || '').toLowerCase();
  const message = String((error as any)?.message || '').toLowerCase();

  if (message.includes('location disabled') || message.includes('provider disabled') || message.includes('services are not enabled') || message.includes('gps')) {
    return {
      code: 'gps_disabled',
      message: 'GPS desligado. Ative a localizacao do aparelho.',
      cause: error,
    };
  }

  if (code.includes('permission') || code === '1' || message.includes('permission')) {
    return {
      code: 'permission_denied',
      message: 'Permissao de localizacao negada.',
      cause: error,
    };
  }

  if (code.includes('timeout') || code === '3' || message.includes('timeout')) {
    return {
      code: 'timeout',
      message: 'Timeout ao obter localizacao.',
      cause: error,
    };
  }

  if (code.includes('unavailable') || code === '2') {
    return {
      code: 'unavailable',
      message: 'Localizacao indisponivel no momento.',
      cause: error,
    };
  }

  return {
    code: 'unknown',
    message: 'Falha inesperada na geolocalizacao.',
    cause: error,
  };
}

function toSample(position: any): LocationSample {
  return {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
    accuracy: Number.isFinite(position.coords.accuracy) ? position.coords.accuracy : 999,
    timestamp: Number(position.timestamp || Date.now()),
  };
}

export class LocationService {
  private watchId: string | null = null;
  private isTracking = false;
  private trackingToken = 0;
  private lastEmittedAt = 0;

  private recoveryTimer: ReturnType<typeof setTimeout> | null = null;

  private onSample: ((sample: LocationSample) => void) | null = null;
  private onError: ((error: LocationError) => void) | null = null;

  async checkPermissions(): Promise<PermissionStatus> {
    try {
      const checked = (await Geolocation.checkPermissions()) as PermissionPayload;
      const location = checked.location ?? 'prompt';
      const coarseLocation = checked.coarseLocation ?? 'unknown';

      const precise = location === 'granted';
      const granted = precise || coarseLocation === 'granted';

      return {
        granted,
        precise,
        location,
        coarseLocation,
      };
    } catch (error) {
      throw normalizeLocationError(error);
    }
  }

  async requestPermissions(options: { prompt?: boolean; backgroundMode?: BackgroundTrackingMode } = {}): Promise<PermissionResult> {
    const shouldPrompt = options.prompt !== false;
    const desiredBackgroundMode = options.backgroundMode ?? 'pause';

    let status = await this.checkPermissions();

    if (!status.granted && shouldPrompt) {
      try {
        const requestArgs = Capacitor.getPlatform() === 'android'
          ? ({ permissions: ['location', 'coarseLocation'] } as any)
          : ({ permissions: ['location'] } as any);

        const requested = (await Geolocation.requestPermissions(requestArgs)) as PermissionPayload;
        status = {
          granted: requested.location === 'granted' || requested.coarseLocation === 'granted',
          precise: requested.location === 'granted',
          location: requested.location ?? 'denied',
          coarseLocation: requested.coarseLocation ?? 'unknown',
        };
      } catch (error) {
        throw normalizeLocationError(error);
      }
    }

    let backgroundGranted: boolean | null = null;
    let backgroundMode: BackgroundTrackingMode = desiredBackgroundMode;

    if (status.granted && desiredBackgroundMode === 'continue') {
      backgroundGranted = await this.requestBackgroundPermission();
      if (backgroundGranted !== true) {
        backgroundMode = 'pause';
      }
    }

    return {
      granted: status.granted,
      precise: status.precise,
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

      return toSample(position);
    } catch (error) {
      throw normalizeLocationError(error);
    }
  }

  async startTracking(
    callback: (sample: LocationSample) => void,
    onError?: (error: LocationError) => void,
    options: TrackingOptions = {},
  ) {
    await this.stopTracking();

    const token = this.trackingToken + 1;
    this.trackingToken = token;
    this.isTracking = true;

    this.onSample = callback;
    this.onError = onError || null;

    const intervalMs = Math.max(1500, options.intervalMs ?? DEFAULT_INTERVAL_MS);
    const timeoutMs = Math.max(5000, options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
    const maximumAgeMs = Math.max(0, options.maximumAgeMs ?? DEFAULT_MAXIMUM_AGE_MS);

    try {
      this.watchId = await Geolocation.watchPosition(
        {
          enableHighAccuracy: true,
          timeout: timeoutMs,
          maximumAge: maximumAgeMs,
          interval: intervalMs,
          minimumUpdateInterval: intervalMs,
          enableLocationFallback: true,
        },
        (position, error) => {
          if (token !== this.trackingToken || !this.isTracking) {
            return;
          }

          if (error) {
            const normalized = normalizeLocationError(error);
            this.onError?.(normalized);
            this.startRecoveryMode(intervalMs);
            return;
          }

          if (!position) {
            return;
          }

          const now = Date.now();
          if (now - this.lastEmittedAt < intervalMs - 120) {
            return;
          }

          this.lastEmittedAt = now;
          this.stopRecoveryMode();
          this.onSample?.(toSample(position));
        },
      );
    } catch (error) {
      const normalized = normalizeLocationError(error);
      this.onError?.(normalized);
      this.startRecoveryMode(intervalMs);
      throw normalized;
    }
  }

  async stopTracking() {
    this.stopRecoveryMode();

    this.isTracking = false;
    this.trackingToken += 1;
    this.lastEmittedAt = 0;

    if (this.watchId) {
      const id = this.watchId;
      this.watchId = null;
      await Geolocation.clearWatch({ id }).catch(() => undefined);
    }

    this.onSample = null;
    this.onError = null;
  }

  private startRecoveryMode(intervalMs: number) {
    if (this.recoveryTimer || !this.isTracking) {
      return;
    }

    const delay = Math.max(RECOVERY_INTERVAL_MS, intervalMs * 2);

    const run = () => {
      this.recoveryTimer = setTimeout(() => {
        this.recoveryTimer = null;

        if (!this.isTracking) {
          return;
        }

        void this.getCurrentLocation({
          enableHighAccuracy: true,
          timeoutMs: 7000,
          maximumAgeMs: 0,
        })
          .then((sample) => {
            this.lastEmittedAt = Date.now();
            this.onSample?.(sample);
          })
          .catch((error) => {
            this.onError?.(error);
          })
          .finally(() => {
            if (this.isTracking) {
              run();
            }
          });
      }, delay);
    };

    run();
  }

  private stopRecoveryMode() {
    if (!this.recoveryTimer) {
      return;
    }

    clearTimeout(this.recoveryTimer);
    this.recoveryTimer = null;
  }

  private async requestBackgroundPermission(): Promise<boolean | null> {
    if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') {
      return null;
    }

    if (typeof window === 'undefined') {
      return null;
    }

    const plugins = (window as any).Capacitor?.Plugins;
    const androidPermissions = plugins?.AndroidPermissions || plugins?.Permissions;

    if (!androidPermissions?.requestPermissions) {
      return null;
    }

    try {
      const result = await androidPermissions.requestPermissions({
        permissions: ['android.permission.ACCESS_BACKGROUND_LOCATION'],
      });

      const bag = result?.permissions ?? result ?? {};
      const state = bag['android.permission.ACCESS_BACKGROUND_LOCATION'] ?? bag.ACCESS_BACKGROUND_LOCATION;

      if (typeof state === 'boolean') return state;
      if (typeof state === 'string') return state.toLowerCase() === 'granted';
      return null;
    } catch {
      return false;
    }
  }
}
