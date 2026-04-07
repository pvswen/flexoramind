import React from 'react';
import { Capacitor } from '@capacitor/core';
import { LocationService, type LocationError, type LocationSample } from '../services/location/LocationService';
import { MapService, type MapLifecycle, type MapProvider } from '../services/map/MapService';
import { TrackService } from '../services/tracking/TrackService';
import type { BackgroundTrackingMode } from '../services/tracking/types';

const MAP_ID = 'zenfit-step-route-map';
const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
const DEFAULT_CENTER = { lat: -23.55052, lng: -46.633308 };

const WATCH_INTERVAL_MS = 3000;
const WATCH_INTERVAL_LEEWAY_MS = 350;
const CAMERA_UPDATE_INTERVAL_MS = 2500;
const FIRST_FIX_TIMEOUT_MS = 12000;

function formatPace(distanceMeters: number, durationSeconds: number) {
  if (distanceMeters < 25 || durationSeconds <= 0) return '--';
  const distanceKm = distanceMeters / 1000;
  const paceSecondsPerKm = durationSeconds / distanceKm;
  const minutes = Math.floor(paceSecondsPerKm / 60);
  const seconds = Math.round(paceSecondsPerKm % 60);
  return `${minutes}:${String(seconds).padStart(2, '0')} /km`;
}

type UseLiveTrackingMapOptions = {
  backgroundMode: BackgroundTrackingMode;
  onTrackingChange?: (tracking: boolean) => void;
};

export type LiveTrackingMapApi = {
  setNativeMapHost: (el: HTMLElement | null) => void;
  setFallbackMapHost: (el: HTMLDivElement | null) => void;
  isMapReady: boolean;
  mapLifecycle: MapLifecycle;
  mapProvider: MapProvider;
  isTracking: boolean;
  distanceMeters: number;
  elapsedSeconds: number;
  paceLabel: string;
  lastAccuracy: number | null;
  errorText: string | null;
  startTracking: () => Promise<boolean>;
  stopTracking: (reason?: string) => Promise<void>;
  resetRoute: () => Promise<void>;
  getError: () => string | null;
};

export function useLiveTrackingMap({
  backgroundMode,
  onTrackingChange,
}: UseLiveTrackingMapOptions): LiveTrackingMapApi {
  const mapServiceRef = React.useRef<MapService | null>(null);
  const locationServiceRef = React.useRef<LocationService | null>(null);
  const trackServiceRef = React.useRef<TrackService | null>(null);

  if (!mapServiceRef.current) {
    mapServiceRef.current = new MapService({
      mapId: MAP_ID,
      apiKey: MAPS_API_KEY,
    });
  }
  if (!locationServiceRef.current) {
    locationServiceRef.current = new LocationService();
  }
  if (!trackServiceRef.current) {
    trackServiceRef.current = new TrackService();
  }

  const nativeMapHostRef = React.useRef<HTMLElement | null>(null);
  const fallbackMapHostRef = React.useRef<HTMLDivElement | null>(null);
  const [nativeHostReady, setNativeHostReady] = React.useState(false);
  const [fallbackHostReady, setFallbackHostReady] = React.useState(false);

  const [mapProvider, setMapProvider] = React.useState<MapProvider>('none');
  const [mapLifecycle, setMapLifecycle] = React.useState<MapLifecycle>('idle');
  const [isMapReady, setIsMapReady] = React.useState(false);
  const [isTracking, setIsTracking] = React.useState(false);
  const [distanceMeters, setDistanceMeters] = React.useState(0);
  const [elapsedSeconds, setElapsedSeconds] = React.useState(0);
  const [lastAccuracy, setLastAccuracy] = React.useState<number | null>(null);
  const [errorText, setErrorText] = React.useState<string | null>(null);
  const errorRef = React.useRef<string | null>(null);

  const trackingRef = React.useRef(false);
  const initializePromiseRef = React.useRef<Promise<boolean> | null>(null);
  const startedAtRef = React.useRef<number | null>(null);
  const elapsedBeforePauseRef = React.useRef(0);
  const lastCameraUpdateAtRef = React.useRef(0);
  const lastAcceptedFixAtRef = React.useRef(0);
  const firstFixTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const effectiveBackgroundModeRef = React.useRef<BackgroundTrackingMode>(backgroundMode);

  const isNativePlatform = Capacitor.isNativePlatform();

  const clearFirstFixTimeout = React.useCallback(() => {
    if (!firstFixTimeoutRef.current) return;
    clearTimeout(firstFixTimeoutRef.current);
    firstFixTimeoutRef.current = null;
  }, []);

  const scheduleFirstFixTimeout = React.useCallback(() => {
    clearFirstFixTimeout();
    firstFixTimeoutRef.current = setTimeout(() => {
      if (trackServiceRef.current?.getPath().length) return;
      setErrorText('GPS ainda não estabilizou. O rastreio continua tentando obter localização.');
    }, FIRST_FIX_TIMEOUT_MS);
  }, [clearFirstFixTimeout]);

  const syncMapState = React.useCallback(() => {
    const mapService = mapServiceRef.current;
    if (!mapService) return;
    const provider = mapService.getProvider();
    const lifecycle = mapService.getLifecycle();
    setMapProvider(provider);
    setMapLifecycle(lifecycle);
    setIsMapReady(provider !== 'none' && lifecycle !== 'initializing' && lifecycle !== 'error');
  }, []);

  const initializeMap = React.useCallback(
    async (initialCenter = DEFAULT_CENTER) => {
      if (initializePromiseRef.current) {
        return initializePromiseRef.current;
      }

      const mapService = mapServiceRef.current;
      if (!mapService) return false;

      const existingProvider = mapService.getProvider();
      const existingLifecycle = mapService.getLifecycle();
      const canReuseExistingMap =
        existingProvider !== 'none' &&
        existingLifecycle !== 'error' &&
        existingLifecycle !== 'initializing';
      if (canReuseExistingMap) {
        await mapService.setCenter(initialCenter.lat, initialCenter.lng, true);
        mapService.syncLayout();
        syncMapState();
        return true;
      }

      const hasRequiredHosts = isNativePlatform
        ? !!nativeMapHostRef.current && !!fallbackMapHostRef.current
        : !!fallbackMapHostRef.current;
      if (!hasRequiredHosts) return false;

      initializePromiseRef.current = (async () => {
        setMapLifecycle('initializing');
        const result = await mapService.initializeMap(
          {
            nativeContainer: nativeMapHostRef.current,
            fallbackContainer: fallbackMapHostRef.current,
          },
          initialCenter,
        );
        syncMapState();

        if (result.provider === 'none') {
          const keyHint = !isNativePlatform && !MAPS_API_KEY
            ? ' Configure VITE_GOOGLE_MAPS_API_KEY para habilitar o fallback web.'
            : '';
          setErrorText(`Falha ao iniciar mapa.${keyHint}`);
          return false;
        }

        if (result.lifecycle === 'degraded') {
          setErrorText(result.reason ? `${result.reason} Fallback web ativado.` : 'Fallback web ativado.');
        }

        return true;
      })().finally(() => {
        initializePromiseRef.current = null;
      });

      return initializePromiseRef.current;
    },
    [isNativePlatform, syncMapState],
  );

  const applyLocationSample = React.useCallback(
    async (sample: LocationSample) => {
      const now = Date.now();
      if (
        lastAcceptedFixAtRef.current &&
        now - lastAcceptedFixAtRef.current < WATCH_INTERVAL_MS - WATCH_INTERVAL_LEEWAY_MS
      ) {
        return;
      }
      lastAcceptedFixAtRef.current = now;

      setLastAccuracy(Math.round(sample.accuracy));
      const locationService = locationServiceRef.current;
      const trackService = trackServiceRef.current;
      const mapService = mapServiceRef.current;
      if (!locationService || !trackService || !mapService) return;

      if (sample.accuracy > locationService.getAccuracyLimit()) {
        if (!trackService.getPath().length) {
          setErrorText(`Aguardando GPS mais preciso (${Math.round(sample.accuracy)} m)...`);
        }
        return;
      }

      clearFirstFixTimeout();
      setErrorText((prev) => (prev?.startsWith('Aguardando GPS') ? null : prev));

      const hasPath = trackService.getPath().length > 0;
      const trackResult = trackService.addPoint(sample.latitude, sample.longitude, sample.timestamp, {
        countDistance: hasPath,
      });

      const pointForMap = trackResult.point || trackService.getLastPoint();
      if (!pointForMap) return;

      await mapService.updateUserMarker(pointForMap.lat, pointForMap.lng);
      if (trackResult.accepted && trackService.getPath().length > 1) {
        await mapService.drawRoute(trackService.getPath());
      }

      if (!lastCameraUpdateAtRef.current || now - lastCameraUpdateAtRef.current >= CAMERA_UPDATE_INTERVAL_MS) {
        lastCameraUpdateAtRef.current = now;
        await mapService.setCenter(pointForMap.lat, pointForMap.lng);
      }

      setDistanceMeters(trackService.getDistance());
      syncMapState();
    },
    [clearFirstFixTimeout, syncMapState],
  );

  const handleLocationError = React.useCallback((error: LocationError) => {
    if (error.code === 'gps_disabled') {
      setErrorText('GPS desligado. Ative a localização do aparelho para continuar.');
      return;
    }
    if (error.code === 'permission_denied') {
      setErrorText('Permissão de localização negada. Ative para iniciar o rastreio.');
      return;
    }
    if (error.code === 'timeout') {
      setErrorText('Tempo limite ao atualizar localização. Tentando recuperar automaticamente...');
      return;
    }
    setErrorText('Falha ao atualizar localização em tempo real. O rastreio seguirá tentando.');
  }, []);

  const stopTracking = React.useCallback(
    async (reason?: string) => {
      clearFirstFixTimeout();
      const locationService = locationServiceRef.current;
      if (locationService) {
        await locationService.stopTracking();
      }

      if (trackingRef.current && startedAtRef.current) {
        elapsedBeforePauseRef.current += Math.max(0, Math.floor((Date.now() - startedAtRef.current) / 1000));
      }
      startedAtRef.current = null;
      trackingRef.current = false;
      setIsTracking(false);
      setElapsedSeconds(elapsedBeforePauseRef.current);
      if (reason) setErrorText(reason);
    },
    [clearFirstFixTimeout],
  );

  const startTracking = React.useCallback(async (): Promise<boolean> => {
    const mapService = mapServiceRef.current;
    const locationService = locationServiceRef.current;
    const trackService = trackServiceRef.current;
    if (!mapService || !locationService || !trackService) return false;

    setErrorText(null);
    clearFirstFixTimeout();

    const initialCenter = trackService.getLastPoint() || DEFAULT_CENTER;
    const initialized = await initializeMap(initialCenter);
    if (!initialized) return false;

    try {
      const permissionResult = await locationService.requestPermissions({
        prompt: true,
        backgroundMode: effectiveBackgroundModeRef.current,
      });

      if (!permissionResult.granted) {
        setErrorText('Permissão de localização negada. Ative em primeiro plano para iniciar a rota.');
        return false;
      }

      if (effectiveBackgroundModeRef.current === 'continue' && permissionResult.backgroundMode === 'pause') {
        effectiveBackgroundModeRef.current = 'pause';
        const suffix = permissionResult.backgroundGranted === false
          ? 'Permissão de segundo plano negada.'
          : 'Não foi possível confirmar permissão de segundo plano neste dispositivo.';
        setErrorText(`${suffix} O rastreio foi ajustado para pausar em background.`);
      }

      if (!trackingRef.current && !trackService.getPath().length) {
        try {
          const quickFix = await locationService.getCurrentLocation({
            enableHighAccuracy: false,
            timeoutMs: 4500,
            maximumAgeMs: 30000,
          });
          trackService.addPoint(quickFix.latitude, quickFix.longitude, quickFix.timestamp, {
            countDistance: false,
            force: true,
          });
          setLastAccuracy(Math.round(quickFix.accuracy));
          await mapService.updateUserMarker(quickFix.latitude, quickFix.longitude);
          await mapService.setCenter(quickFix.latitude, quickFix.longitude, true);
          syncMapState();
        } catch (error) {
          handleLocationError(error as LocationError);
        }
      }

      scheduleFirstFixTimeout();

      await locationService.startTracking(applyLocationSample, handleLocationError, {
        intervalMs: WATCH_INTERVAL_MS,
        timeoutMs: 12000,
        maximumAgeMs: 0,
      });

      if (!startedAtRef.current) {
        startedAtRef.current = Date.now();
      }

      trackingRef.current = true;
      setIsTracking(true);
      setElapsedSeconds(elapsedBeforePauseRef.current);
      return true;
    } catch (error) {
      handleLocationError(error as LocationError);
      return false;
    }
  }, [applyLocationSample, clearFirstFixTimeout, handleLocationError, initializeMap, scheduleFirstFixTimeout, syncMapState]);

  const resetRoute = React.useCallback(async () => {
    const mapService = mapServiceRef.current;
    const trackService = trackServiceRef.current;
    if (!mapService || !trackService) return;

    await stopTracking();
    trackService.clear();
    await mapService.clearRoute();
    setDistanceMeters(0);
    elapsedBeforePauseRef.current = 0;
    startedAtRef.current = null;
    setElapsedSeconds(0);
    setLastAccuracy(null);
    setErrorText(null);
    lastAcceptedFixAtRef.current = 0;
    lastCameraUpdateAtRef.current = 0;

    mapService.syncLayout();
    syncMapState();
  }, [stopTracking, syncMapState]);

  React.useEffect(() => {
    trackingRef.current = isTracking;
    onTrackingChange?.(isTracking);
  }, [isTracking, onTrackingChange]);

  React.useEffect(() => {
    effectiveBackgroundModeRef.current = backgroundMode;
  }, [backgroundMode]);

  React.useEffect(() => {
    errorRef.current = errorText;
  }, [errorText]);

  React.useEffect(() => {
    const canInit = isNativePlatform ? nativeHostReady && fallbackHostReady : fallbackHostReady;
    if (!canInit) return;
    const center = trackServiceRef.current?.getLastPoint() || DEFAULT_CENTER;
    void initializeMap(center);
  }, [fallbackHostReady, initializeMap, isNativePlatform, nativeHostReady]);

  React.useEffect(() => {
    if (!isTracking || !startedAtRef.current) return;
    const timer = setInterval(() => {
      if (!startedAtRef.current) return;
      const activeElapsed = Math.floor((Date.now() - startedAtRef.current) / 1000);
      setElapsedSeconds(elapsedBeforePauseRef.current + activeElapsed);
    }, 1000);
    return () => clearInterval(timer);
  }, [isTracking]);

  React.useEffect(() => {
    if (typeof document === 'undefined') return;
    const mapService = mapServiceRef.current;
    if (!mapService) return;

    const handleBackground = () => {
      if (document.visibilityState !== 'hidden') return;
      if (!trackingRef.current) return;
      if (effectiveBackgroundModeRef.current === 'continue') return;
      void stopTracking('Rastreamento pausado em segundo plano para economizar bateria.');
    };

    const handleForeground = () => {
      if (document.visibilityState !== 'visible') return;
      mapService.syncLayout();
      const lastPoint = trackServiceRef.current?.getLastPoint();
      if (lastPoint) {
        void mapService.setCenter(lastPoint.lat, lastPoint.lng, true);
      }
      syncMapState();
    };

    document.addEventListener('visibilitychange', handleBackground);
    document.addEventListener('visibilitychange', handleForeground);
    window.addEventListener('pagehide', handleBackground);
    window.addEventListener('focus', handleForeground);
    window.addEventListener('orientationchange', handleForeground);
    window.addEventListener('resize', handleForeground);

    return () => {
      document.removeEventListener('visibilitychange', handleBackground);
      document.removeEventListener('visibilitychange', handleForeground);
      window.removeEventListener('pagehide', handleBackground);
      window.removeEventListener('focus', handleForeground);
      window.removeEventListener('orientationchange', handleForeground);
      window.removeEventListener('resize', handleForeground);
    };
  }, [stopTracking, syncMapState]);

  React.useEffect(() => {
    return () => {
      clearFirstFixTimeout();
      void (async () => {
        await stopTracking();
        await mapServiceRef.current?.destroy();
      })();
    };
  }, [clearFirstFixTimeout, stopTracking]);

  const setNativeMapHost = React.useCallback((el: HTMLElement | null) => {
    nativeMapHostRef.current = el;
    setNativeHostReady(!!el);
  }, []);

  const setFallbackMapHost = React.useCallback((el: HTMLDivElement | null) => {
    fallbackMapHostRef.current = el;
    setFallbackHostReady(!!el);
  }, []);

  return {
    setNativeMapHost,
    setFallbackMapHost,
    isMapReady,
    mapLifecycle,
    mapProvider,
    isTracking,
    distanceMeters,
    elapsedSeconds,
    paceLabel: formatPace(distanceMeters, elapsedSeconds),
    lastAccuracy,
    errorText,
    startTracking,
    stopTracking,
    resetRoute,
    getError: () => errorRef.current,
  };
}
