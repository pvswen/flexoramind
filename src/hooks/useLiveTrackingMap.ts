import React from 'react';
import { Capacitor } from '@capacitor/core';
import { MapService } from '../services/map/MapService';
import { LocationService } from '../services/location/LocationService';
import type { LatLng } from '../services/tracking/types';
import type { LocationSample } from '../services/location/LocationService';
import type { MapLifecycle } from '../services/map/MapService';

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string;

function haversineMeters(a: LatLng, b: LatLng): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinDlat = Math.sin(dLat / 2);
  const sinDlng = Math.sin(dLng / 2);
  const a2 =
    sinDlat * sinDlat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinDlng * sinDlng;
  return R * 2 * Math.atan2(Math.sqrt(a2), Math.sqrt(1 - a2));
}

function formatPace(distanceM: number, durationSec: number): string {
  if (distanceM < 20 || durationSec < 10) return '--:--';
  const paceSecPerKm = (durationSec / distanceM) * 1000;
  const m = Math.floor(paceSecPerKm / 60);
  const s = Math.round(paceSecPerKm % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

const MAP_ID = 'flexoramind-live-map';
const LAYOUT_REFRESH_DELAYS_MS = [120, 320, 700, 1200, 1800, 2500, 3300, 4300];

export type UseLiveTrackingMapApi = {
  setNativeMapHost: (el: HTMLElement | null) => void;
  isMapReady: boolean;
  mapLifecycle: MapLifecycle;
  mapErrorCode: string | null;
  isTracking: boolean;
  locationError: string | null;
  distanceMeters: number;
  elapsedSeconds: number;
  paceLabel: string;
  path: LatLng[];
  lastAccuracy: number | null;
  startTracking: () => Promise<boolean>;
  stopTracking: () => Promise<void>;
  clearTrack: () => Promise<void>;
  retryMapInitialization: () => Promise<void>;
};

// ── Helpers to transparently punch through the WebView for the native map ──────
// The Capacitor Google Maps plugin renders a native Android View *below* the
// WebView. Every DOM ancestor of the map slot — including <html>, <body>, and
// any wrapper divs — must have a transparent background, otherwise they paint
// over the native layer and it appears invisible.
// CSS `!important` alone is unreliable because themes may inject backgrounds via
// inline styles or high-specificity attribute selectors. We therefore save and
// forcibly overwrite the inline `style.background` AND `style.backgroundColor`.
type SavedStyle = { el: HTMLElement; bg: string; bgColor: string };

function forceTransparentAncestors(container: HTMLElement): SavedStyle[] {
  const saved: SavedStyle[] = [];

  function makeTransparent(el: HTMLElement) {
    if (saved.find((s) => s.el === el)) return;
    saved.push({ el, bg: el.style.background, bgColor: el.style.backgroundColor });
    el.style.setProperty('background', 'transparent', 'important');
    el.style.setProperty('background-color', 'transparent', 'important');
  }

  // Named elements that always need to be transparent
  ['html', 'body', '#root', '#bg-layer', 'main'].forEach((sel) => {
    const el = document.querySelector<HTMLElement>(sel);
    if (el) makeTransparent(el);
  });

  // Walk ALL the way up from the map container (including #root)
  let node: HTMLElement | null = container.parentElement;
  while (node && node.tagName !== 'HTML') {
    makeTransparent(node);
    node = node.parentElement;
  }

  return saved;
}

function restoreAncestors(saved: SavedStyle[]) {
  saved.forEach(({ el, bg, bgColor }) => {
    el.style.background = bg;
    el.style.backgroundColor = bgColor;
  });
}

export function useLiveTrackingMap(): UseLiveTrackingMapApi {
  const isAndroid = Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';

  const mapServiceRef = React.useRef<MapService | null>(null);
  const locationServiceRef = React.useRef<LocationService | null>(null);
  const nativeContainerRef = React.useRef<HTMLElement | null>(null);
  const mountedRef = React.useRef(true);
  const tickerRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
  const startedAtRef = React.useRef<number | null>(null);
  const layoutSyncTimersRef = React.useRef<ReturnType<typeof setTimeout>[]>([]);
  const savedStylesRef = React.useRef<SavedStyle[]>([]);

  const [isNativeReady, setIsNativeReady] = React.useState(false);
  const [isMapReady, setIsMapReady] = React.useState(false);
  const [mapLifecycle, setMapLifecycle] = React.useState<MapLifecycle>('idle');
  const [mapErrorCode, setMapErrorCode] = React.useState<string | null>(null);
  const [isTracking, setIsTracking] = React.useState(false);
  const [locationError, setLocationError] = React.useState<string | null>(null);
  const [distanceMeters, setDistanceMeters] = React.useState(0);
  const [elapsedSeconds, setElapsedSeconds] = React.useState(0);
  const [path, setPath] = React.useState<LatLng[]>([]);
  const [lastAccuracy, setLastAccuracy] = React.useState<number | null>(null);

  React.useEffect(() => {
    mountedRef.current = true;
    mapServiceRef.current = new MapService({ mapId: MAP_ID, apiKey: API_KEY, initialZoom: 17 });
    locationServiceRef.current = new LocationService();
    return () => {
      mountedRef.current = false;
      if (tickerRef.current) clearInterval(tickerRef.current);
      layoutSyncTimersRef.current.forEach((timer) => clearTimeout(timer));
      layoutSyncTimersRef.current = [];
      void locationServiceRef.current?.stopTracking();
      void mapServiceRef.current?.destroy();
      // Restore any backgrounds we punched through
      restoreAncestors(savedStylesRef.current);
      savedStylesRef.current = [];
    };
  }, []);

  const refreshMapLayoutBurst = React.useCallback((durationMs = 4200) => {
    const mapService = mapServiceRef.current;
    if (!mapService || !mountedRef.current) return;

    mapService.refreshLayout(durationMs);
    layoutSyncTimersRef.current.forEach((timer) => clearTimeout(timer));
    layoutSyncTimersRef.current = LAYOUT_REFRESH_DELAYS_MS.map((delay) =>
      setTimeout(() => {
        if (!mountedRef.current) return;
        mapService.refreshLayout(1300);
      }, delay),
    );
  }, []);

  const syncCurrentLocationLayer = React.useCallback(
    async ({ promptPermission = false }: { promptPermission?: boolean } = {}) => {
      const mapService = mapServiceRef.current;
      const locationService = locationServiceRef.current;
      if (!mapService || !locationService || !mountedRef.current) return;

      try {
        const permission = await locationService.requestPermissions({
          prompt: promptPermission,
          backgroundMode: 'pause',
        });
        if (!permission.granted) return;

        await mapService.enableCurrentLocation(true);

        const current = await locationService
          .getCurrentLocation({ timeoutMs: 7000, maximumAgeMs: 2000, enableHighAccuracy: true })
          .catch(() => null);

        if (!current || !mountedRef.current) return;

        const point: LatLng = { lat: current.latitude, lng: current.longitude };
        setLastAccuracy(Math.round(current.accuracy));
        await mapService.updateUserMarker(point.lat, point.lng);
        await mapService.setCenter(point.lat, point.lng, true);
      } catch {
        // best-effort: location can still be obtained after tracking starts
      }
    },
    [],
  );

  const initMap = React.useCallback(async () => {
    const mapService = mapServiceRef.current;
    const container = nativeContainerRef.current;
    if (!mapService || !container || !isAndroid) return;

    setMapLifecycle('initializing');
    setMapErrorCode(null);

    // ── Force transparency BEFORE GoogleMap.create() ──────────────────────────
    // The SDK calculates the native View position during create().
    // All ancestor backgrounds must be transparent at that moment,
    // otherwise the native view renders correctly but is hidden behind opaque layers.
    // All ancestor backgrounds must be transparent before create().
    restoreAncestors(savedStylesRef.current);
    savedStylesRef.current = forceTransparentAncestors(container);

    const defaultCenter: LatLng = { lat: -23.5505, lng: -46.6333 };

    let center = defaultCenter;
    try {
      const perm = await locationServiceRef.current?.requestPermissions({ prompt: true, backgroundMode: 'pause' });
      if (perm?.granted) {
        const pos = await locationServiceRef.current?.getCurrentLocation({ timeoutMs: 5000 });
        if (pos) center = { lat: pos.latitude, lng: pos.longitude };
      }
    } catch { /* keep default */ }

    const result = await mapService.initializeMap({ nativeContainer: container }, center);

    if (!mountedRef.current) return;
    if (result.provider === 'native') {
      // Re-apply after create as a safety net (SDK may trigger repaints)
      if (nativeContainerRef.current) {
        restoreAncestors(savedStylesRef.current);
        savedStylesRef.current = forceTransparentAncestors(nativeContainerRef.current);
      }
      setIsMapReady(true);
      setMapLifecycle('ready');
      setMapErrorCode(null);
      refreshMapLayoutBurst();
      await syncCurrentLocationLayer({ promptPermission: true });
    } else {
      // Restore backgrounds if map failed — no point keeping them transparent
      restoreAncestors(savedStylesRef.current);
      savedStylesRef.current = [];
      setIsMapReady(false);
      setMapLifecycle('error');
      const reasonCode = result.reason ?? 'NATIVE_MAP_INIT_FAILED';
      setMapErrorCode(reasonCode);
      setLocationError('Nao foi possivel iniciar o mapa no momento.');
    }
  }, [isAndroid, refreshMapLayoutBurst, syncCurrentLocationLayer]);

  const setNativeMapHost = React.useCallback(
    (el: HTMLElement | null) => {
      if (nativeContainerRef.current === el) return;
      nativeContainerRef.current = el;
      setIsNativeReady(!!el);

      if (!el && isAndroid) {
        layoutSyncTimersRef.current.forEach((timer) => clearTimeout(timer));
        layoutSyncTimersRef.current = [];
        setIsMapReady(false);
        setMapLifecycle('idle');
        setMapErrorCode(null);
        void mapServiceRef.current?.destroy();
        // Restore backgrounds when map slot is removed from DOM
        restoreAncestors(savedStylesRef.current);
        savedStylesRef.current = [];
      }
    },
    [isAndroid],
  );

  React.useEffect(() => {
    if (isNativeReady && isAndroid) {
      void initMap();
    }
  }, [isNativeReady, isAndroid, initMap]);

  React.useEffect(() => {
    if (!isAndroid || mapLifecycle !== 'ready') return;

    const handleVisible = () => {
      if (document.visibilityState === 'visible') {
        refreshMapLayoutBurst(3200);
      }
    };
    const handleFocus = () => refreshMapLayoutBurst(3200);
    const handleResume = () => refreshMapLayoutBurst(3200);

    document.addEventListener('visibilitychange', handleVisible);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('resume', handleResume as EventListener);

    return () => {
      document.removeEventListener('visibilitychange', handleVisible);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('resume', handleResume as EventListener);
    };
  }, [isAndroid, mapLifecycle, refreshMapLayoutBurst]);

  const startTracking = React.useCallback(async (): Promise<boolean> => {
    const locationService = locationServiceRef.current;
    const mapService = mapServiceRef.current;
    if (!locationService || !mapService) return false;

    setLocationError(null);

    let permOk = false;
    try {
      const perm = await locationService.requestPermissions({ backgroundMode: 'continue' });
      permOk = perm.granted;
    } catch (e: any) {
      if (mountedRef.current) setLocationError(e.message ?? 'Permissão negada');
      return false;
    }

    if (!permOk) {
      if (mountedRef.current) setLocationError('Permissão de localização necessária');
      return false;
    }

    setPath([]);
    setDistanceMeters(0);
    setElapsedSeconds(0);
    startedAtRef.current = Date.now();
    setIsTracking(true);
    await syncCurrentLocationLayer({ promptPermission: false });

    if (tickerRef.current) clearInterval(tickerRef.current);
    tickerRef.current = setInterval(() => {
      if (!mountedRef.current || !startedAtRef.current) return;
      setElapsedSeconds(Math.floor((Date.now() - startedAtRef.current) / 1000));
    }, 1000);

    let lastPoint: LatLng | null = null;

    await locationService.startTracking(
      async (sample: LocationSample) => {
        if (!mountedRef.current) return;
        const point: LatLng = { lat: sample.latitude, lng: sample.longitude };
        setLastAccuracy(Math.round(sample.accuracy));

        if (lastPoint) {
          const d = haversineMeters(lastPoint, point);
          if (d < 3) return; // ignora ruído de GPS
          setDistanceMeters((prev) => prev + d);
        }
        lastPoint = point;

        setPath((prev) => {
          const next = [...prev, point];
          void mapService.drawRoute(next);
          return next;
        });
        void mapService.updateUserMarker(point.lat, point.lng);
        void mapService.setCenter(point.lat, point.lng);
      },
      (err) => {
        if (mountedRef.current) setLocationError(err.message);
      },
    );

    return true;
  }, [syncCurrentLocationLayer]);

  const stopTracking = React.useCallback(async () => {
    if (tickerRef.current) { clearInterval(tickerRef.current); tickerRef.current = null; }
    startedAtRef.current = null;
    setIsTracking(false);
    await locationServiceRef.current?.stopTracking();
  }, []);

  const clearTrack = React.useCallback(async () => {
    setPath([]);
    setDistanceMeters(0);
    setElapsedSeconds(0);
    await mapServiceRef.current?.clearRoute();
  }, []);

  const retryMapInitialization = React.useCallback(async () => {
    setMapLifecycle('idle');
    setIsMapReady(false);
    setMapErrorCode(null);
    setLocationError(null);
    await mapServiceRef.current?.destroy();
    mapServiceRef.current = new MapService({ mapId: MAP_ID, apiKey: API_KEY, initialZoom: 17 });
    await initMap();
  }, [initMap]);

  const paceLabel = formatPace(distanceMeters, elapsedSeconds);

  return {
    setNativeMapHost,
    isMapReady,
    mapLifecycle,
    mapErrorCode,
    isTracking,
    locationError,
    distanceMeters,
    elapsedSeconds,
    paceLabel,
    path,
    lastAccuracy,
    startTracking,
    stopTracking,
    clearTrack,
    retryMapInitialization,
  };
}
