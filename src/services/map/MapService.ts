import { Capacitor } from '@capacitor/core';
import { GoogleMap } from '@capacitor/google-maps';
import type { LatLng } from '../tracking/types';

export type MapProvider = 'native' | 'web' | 'none';
export type MapLifecycle = 'idle' | 'initializing' | 'ready' | 'degraded' | 'error';

export type MapInitResult = {
  provider: MapProvider;
  lifecycle: MapLifecycle;
  reason?: string;
};

type MapContainers = {
  nativeContainer: HTMLElement | null;
  fallbackContainer: HTMLDivElement | null;
};

type MapServiceOptions = {
  mapId: string;
  apiKey: string;
  layoutPulses?: number[];
  nativeReadyTimeoutMs?: number;
};

const MAP_SCRIPT_ID = 'zenfit-google-maps-js';
const DEFAULT_LAYOUT_PULSES = [0, 120, 280, 650];

let googleMapsScriptPromise: Promise<any> | null = null;

function looksLikeGoogleMapsApiKey(value: string) {
  return /^AIza[0-9A-Za-z_-]{20,}$/.test(value.trim());
}

async function loadGoogleMapsScript(apiKey: string) {
  if (typeof window === 'undefined') throw new Error('WINDOW_UNAVAILABLE');
  const scopedWindow = window as Window & { google?: any };
  if (scopedWindow.google?.maps) return scopedWindow.google.maps;

  if (googleMapsScriptPromise) {
    return googleMapsScriptPromise;
  }

  googleMapsScriptPromise = new Promise<any>((resolve, reject) => {
    const existing = document.getElementById(MAP_SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener(
        'load',
        () => {
          if ((window as any).google?.maps) resolve((window as any).google.maps);
          else reject(new Error('MAPS_NAMESPACE_UNAVAILABLE'));
        },
        { once: true },
      );
      existing.addEventListener('error', () => reject(new Error('MAP_SCRIPT_LOAD_FAILED')), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.id = MAP_SCRIPT_ID;
    script.async = true;
    script.defer = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly`;
    script.addEventListener(
      'load',
      () => {
        if ((window as any).google?.maps) resolve((window as any).google.maps);
        else reject(new Error('MAPS_NAMESPACE_UNAVAILABLE'));
      },
      { once: true },
    );
    script.addEventListener('error', () => reject(new Error('MAP_SCRIPT_LOAD_FAILED')), { once: true });
    document.head.appendChild(script);
  })
    .catch((error) => {
      googleMapsScriptPromise = null;
      throw error;
    });

  return googleMapsScriptPromise;
}

function toGooglePath(points: LatLng[]) {
  return points.map((point) => ({ lat: point.lat, lng: point.lng }));
}

async function waitForVisibleContainer(element: HTMLElement, timeoutMs = 2200): Promise<void> {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    const width = element.clientWidth;
    const height = element.clientHeight;
    if (width > 0 && height > 0) return;
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }
}

export class MapService {
  private readonly mapId: string;
  private readonly apiKey: string;
  private readonly nativeReadyTimeoutMs: number;
  private readonly layoutPulses: number[];

  private lifecycle: MapLifecycle = 'idle';
  private provider: MapProvider = 'none';

  private nativeMap: GoogleMap | null = null;
  private webMap: any | null = null;
  private webMarker: any | null = null;
  private webPolyline: any | null = null;

  private nativeMarkerId: string | null = null;
  private nativePolylineId: string | null = null;

  private nativeContainer: HTMLElement | null = null;
  private fallbackContainer: HTMLDivElement | null = null;
  private detachLayoutSync: (() => void) | null = null;
  private layoutTimers: ReturnType<typeof setTimeout>[] = [];
  private lastLayoutSyncAt = 0;

  private lastCenter: LatLng | null = null;
  private markerPoint: LatLng | null = null;
  private routePath: LatLng[] = [];

  constructor(options: MapServiceOptions) {
    this.mapId = options.mapId;
    this.apiKey = options.apiKey.trim();
    this.nativeReadyTimeoutMs = options.nativeReadyTimeoutMs ?? 3200;
    this.layoutPulses = options.layoutPulses ?? DEFAULT_LAYOUT_PULSES;
  }

  getProvider() {
    return this.provider;
  }

  getLifecycle() {
    return this.lifecycle;
  }

  async initializeMap(containers: MapContainers, initialCenter: LatLng): Promise<MapInitResult> {
    this.nativeContainer = containers.nativeContainer;
    this.fallbackContainer = containers.fallbackContainer;
    this.lastCenter = initialCenter;
    this.lifecycle = 'initializing';

    await this.destroy();

    let nativeFailureReason: string | undefined;

    if (Capacitor.isNativePlatform() && this.nativeContainer) {
      try {
        await waitForVisibleContainer(this.nativeContainer);
        await this.initializeNativeMap(initialCenter);
        this.provider = 'native';
        this.lifecycle = 'ready';
        this.attachLayoutSync();
        this.pulseLayoutSync();
        return { provider: this.provider, lifecycle: this.lifecycle };
      } catch (error) {
        nativeFailureReason = String((error as any)?.message || error || 'NATIVE_MAP_INIT_FAILED');
        console.error('[MapService] Falha no provider nativo. Tentando fallback web.', error);
      }
    }

    try {
      await this.initializeWebFallback(initialCenter);
      this.provider = 'web';
      this.lifecycle = nativeFailureReason ? 'degraded' : 'ready';
      this.attachLayoutSync();
      return {
        provider: this.provider,
        lifecycle: this.lifecycle,
        reason: nativeFailureReason,
      };
    } catch (error) {
      this.provider = 'none';
      this.lifecycle = 'error';
      const reason = String((error as any)?.message || error || 'WEB_MAP_INIT_FAILED');
      console.error('[MapService] Falha ao inicializar mapa (nativo e fallback).', error);
      return { provider: this.provider, lifecycle: this.lifecycle, reason };
    }
  }

  async setCenter(lat: number, lng: number, force = false) {
    this.lastCenter = { lat, lng };
    if (this.provider === 'native' && this.nativeMap) {
      try {
        await this.nativeMap.setCamera({
          coordinate: this.lastCenter,
          zoom: 17,
          animate: !force,
        });
        return;
      } catch (error) {
        await this.activateWebFallback('Falha ao centralizar mapa nativo.');
      }
    }

    if (this.provider === 'web' && this.webMap) {
      if (force) this.webMap.setCenter(this.lastCenter);
      else this.webMap.panTo(this.lastCenter);
    }
  }

  async updateUserMarker(lat: number, lng: number) {
    this.markerPoint = { lat, lng };

    if (this.provider === 'native' && this.nativeMap) {
      try {
        if (this.nativeMarkerId) {
          await this.nativeMap.removeMarker(this.nativeMarkerId);
          this.nativeMarkerId = null;
        }
        this.nativeMarkerId = await this.nativeMap.addMarker({
          coordinate: this.markerPoint,
          title: 'Posicao atual',
          snippet: 'Rastreamento em tempo real',
        });
        return;
      } catch (error) {
        await this.activateWebFallback('Falha ao atualizar marcador no mapa nativo.');
      }
    }

    if (this.provider === 'web' && this.webMap) {
      if (!this.webMarker) {
        this.webMarker = new (window as any).google.maps.Marker({
          map: this.webMap,
          position: this.markerPoint,
          title: 'Posicao atual',
        });
      } else {
        this.webMarker.setMap(this.webMap);
        this.webMarker.setPosition(this.markerPoint);
      }
    }
  }

  async drawRoute(path: LatLng[]) {
    this.routePath = path;
    if (this.routePath.length < 1) return;

    if (this.provider === 'native' && this.nativeMap) {
      try {
        if (this.nativePolylineId) {
          await this.nativeMap.removePolylines([this.nativePolylineId]);
          this.nativePolylineId = null;
        }
        if (this.routePath.length > 1) {
          const ids = await this.nativeMap.addPolylines([
            {
              path: this.routePath,
              strokeColor: '#2EC4B6',
              strokeWeight: 5,
              geodesic: true,
            },
          ]);
          this.nativePolylineId = ids[0] || null;
        }
        return;
      } catch (error) {
        await this.activateWebFallback('Falha ao desenhar rota no mapa nativo.');
      }
    }

    if (this.provider === 'web' && this.webMap) {
      if (!this.webPolyline) {
        this.webPolyline = new (window as any).google.maps.Polyline({
          map: this.webMap,
          geodesic: true,
          strokeColor: '#2EC4B6',
          strokeOpacity: 1,
          strokeWeight: 5,
          path: toGooglePath(this.routePath),
        });
      } else {
        this.webPolyline.setMap(this.webMap);
        this.webPolyline.setPath(toGooglePath(this.routePath));
      }
    }
  }

  async clearRoute() {
    this.routePath = [];
    if (this.provider === 'native' && this.nativeMap && this.nativePolylineId) {
      await this.nativeMap.removePolylines([this.nativePolylineId]).catch(() => undefined);
      this.nativePolylineId = null;
      return;
    }

    if (this.provider === 'web' && this.webPolyline) {
      this.webPolyline.setPath([]);
    }
  }

  syncLayout() {
    this.pulseLayoutSync();
    if (this.lastCenter) {
      void this.setCenter(this.lastCenter.lat, this.lastCenter.lng, true);
    }
  }

  async destroy() {
    this.clearLayoutSync();

    if (this.nativeMap) {
      await this.nativeMap.destroy().catch(() => undefined);
      this.nativeMap = null;
    }

    this.nativeMarkerId = null;
    this.nativePolylineId = null;

    if (this.webMarker) {
      this.webMarker.setMap(null);
      this.webMarker = null;
    }
    if (this.webPolyline) {
      this.webPolyline.setMap(null);
      this.webPolyline = null;
    }
    this.webMap = null;

    this.provider = 'none';
    this.lifecycle = 'idle';
  }

  private async initializeNativeMap(initialCenter: LatLng) {
    const platform = Capacitor.getPlatform();
    const resolvedApiKey = platform === 'android' ? this.apiKey || 'NATIVE_MANIFEST_KEY' : this.apiKey;
    if (platform === 'ios' && !looksLikeGoogleMapsApiKey(resolvedApiKey)) {
      throw new Error('IOS_MAPS_API_KEY_MISSING');
    }
    if (!this.nativeContainer) throw new Error('NATIVE_CONTAINER_MISSING');

    const map = await GoogleMap.create({
      id: this.mapId,
      element: this.nativeContainer,
      apiKey: resolvedApiKey,
      forceCreate: true,
      config: {
        center: initialCenter,
        zoom: 17,
      },
    });

    this.nativeMap = map;

    let hasIdle = false;
    await map.setOnCameraIdleListener(() => {
      hasIdle = true;
    }).catch(() => undefined);

    await map.enableCurrentLocation(true).catch(() => undefined);
    await map.setCamera({
      coordinate: initialCenter,
      zoom: 17,
      animate: false,
    }).catch(() => undefined);

    this.pulseLayoutSync();

    const startedAt = Date.now();
    while (Date.now() - startedAt < this.nativeReadyTimeoutMs) {
      if (hasIdle) return;
      await new Promise((resolve) => setTimeout(resolve, 140));
    }
    throw new Error('NATIVE_MAP_IDLE_TIMEOUT');
  }

  private async initializeWebFallback(initialCenter: LatLng) {
    if (!this.fallbackContainer) throw new Error('WEB_CONTAINER_MISSING');
    if (!looksLikeGoogleMapsApiKey(this.apiKey)) {
      throw new Error('WEB_MAP_API_KEY_INVALID');
    }

    await waitForVisibleContainer(this.fallbackContainer);
    const maps = await loadGoogleMapsScript(this.apiKey);

    if (!this.webMap) {
      this.webMap = new maps.Map(this.fallbackContainer, {
        center: initialCenter,
        zoom: 17,
        disableDefaultUI: true,
        clickableIcons: false,
        gestureHandling: 'greedy',
      });
    } else {
      this.webMap.setCenter(initialCenter);
      this.webMap.setZoom(17);
    }
  }

  private async activateWebFallback(reason: string) {
    if (this.provider === 'web') return;
    const center = this.lastCenter || this.markerPoint || { lat: -23.55052, lng: -46.633308 };

    if (this.nativeMap) {
      await this.nativeMap.destroy().catch(() => undefined);
      this.nativeMap = null;
      this.nativeMarkerId = null;
      this.nativePolylineId = null;
    }

    await this.initializeWebFallback(center);
    this.provider = 'web';
    this.lifecycle = 'degraded';
    console.warn(`[MapService] ${reason} Fallback web ativado.`);

    if (this.markerPoint) {
      await this.updateUserMarker(this.markerPoint.lat, this.markerPoint.lng);
    }
    if (this.routePath.length > 1) {
      await this.drawRoute(this.routePath);
    }
    this.pulseLayoutSync();
  }

  private attachLayoutSync() {
    this.clearLayoutSync();
    if (typeof window === 'undefined') return;

    const handleSync = () => this.syncLayout();
    window.addEventListener('resize', handleSync);
    window.addEventListener('orientationchange', handleSync);
    window.addEventListener('scroll', handleSync, { passive: true });
    window.addEventListener('focus', handleSync);
    document.addEventListener('visibilitychange', handleSync);

    let observer: ResizeObserver | null = null;
    const host = this.provider === 'native' ? this.nativeContainer : this.fallbackContainer;
    if (host && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => this.syncLayout());
      observer.observe(host);
    }

    this.detachLayoutSync = () => {
      window.removeEventListener('resize', handleSync);
      window.removeEventListener('orientationchange', handleSync);
      window.removeEventListener('scroll', handleSync);
      window.removeEventListener('focus', handleSync);
      document.removeEventListener('visibilitychange', handleSync);
      observer?.disconnect();
    };
  }

  private clearLayoutSync() {
    this.detachLayoutSync?.();
    this.detachLayoutSync = null;
    this.layoutTimers.forEach((timerId) => clearTimeout(timerId));
    this.layoutTimers = [];
  }

  private pulseLayoutSync() {
    if (typeof window === 'undefined') return;

    const now = Date.now();
    if (now - this.lastLayoutSyncAt < 220) return;
    this.lastLayoutSyncAt = now;

    this.layoutTimers.forEach((timerId) => clearTimeout(timerId));
    this.layoutTimers = this.layoutPulses.map((delay) =>
      setTimeout(() => {
        window.dispatchEvent(new Event('resize'));
        window.dispatchEvent(new Event('scroll'));
      }, delay),
    );
  }
}
