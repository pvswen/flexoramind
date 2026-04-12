import { Capacitor } from '@capacitor/core';
import { GoogleMap } from '@capacitor/google-maps';
import type { LatLng } from '../tracking/types';

export type MapProvider = 'native' | 'none';
export type MapLifecycle = 'idle' | 'initializing' | 'ready' | 'error';

export type MapInitResult = {
  provider: MapProvider;
  lifecycle: MapLifecycle;
  reason?: string;
};

type MapContainers = {
  nativeContainer: HTMLElement | null;
};

type MapServiceOptions = {
  mapId: string;
  apiKey?: string;
  initialZoom?: number;
  containerReadyTimeoutMs?: number;
};

type OpenInGoogleMapsOptions = {
  latitude: number;
  longitude: number;
  label?: string;
  path?: LatLng[];
};

const DEFAULT_INITIAL_ZOOM = 17;
const DEFAULT_CONTAINER_TIMEOUT_MS = 8000;
const DEFAULT_CENTER = { lat: -23.55052, lng: -46.633308 };
const MAP_INIT_RETRY_DELAYS_MS = [0, 350, 900, 1700, 2600];
// Burst of handleScrollEvent calls right after GoogleMap.create, to fix the "map invisible / misaligned" race
const POST_CREATE_SYNC_DELAYS_MS = [50, 150, 350, 700, 1200, 2000];
const CONTAINER_MIN_SIZE_PX = 40;
const CONTAINER_STABLE_SAMPLES = 2;
const CONTAINER_STABLE_DELTA_PX = 0.75;
const LAYOUT_STABILIZER_MS = 3200;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class MapService {
  private readonly mapId: string;
  private readonly apiKey: string;
  private readonly initialZoom: number;
  private readonly containerReadyTimeoutMs: number;

  private provider: MapProvider = 'none';
  private lifecycle: MapLifecycle = 'idle';
  private lastError: string | null = null;

  private nativeMap: GoogleMap | null = null;
  private nativeContainer: HTMLElement | null = null;
  private nativeMarkerId: string | null = null;
  private nativePolylineId: string | null = null;

  private lastCenter: LatLng = DEFAULT_CENTER;
  private lastZoom: number;
  private userMarkerPoint: LatLng | null = null;
  private routePath: LatLng[] = [];

  private initPromise: Promise<MapInitResult> | null = null;
  private detachLayoutSync: (() => void) | null = null;
  private layoutSyncTimer: ReturnType<typeof setTimeout> | null = null;
  private layoutStabilizerRaf: number | null = null;

  constructor(options: MapServiceOptions) {
    this.mapId = options.mapId;
    this.apiKey = (options.apiKey || '').trim();
    this.initialZoom = options.initialZoom ?? DEFAULT_INITIAL_ZOOM;
    this.lastZoom = this.initialZoom;
    this.containerReadyTimeoutMs = options.containerReadyTimeoutMs ?? DEFAULT_CONTAINER_TIMEOUT_MS;
  }

  getProvider() {
    return this.provider;
  }

  getLifecycle() {
    return this.lifecycle;
  }

  getLastError() {
    return this.lastError;
  }

  async initializeMap(containers: MapContainers, initialCenter: LatLng): Promise<MapInitResult> {
    if (this.initPromise) {
      return this.initPromise;
    }

    this.nativeContainer = containers.nativeContainer;
    this.lastCenter = initialCenter;

    const canReuse =
      this.provider === 'native' &&
      this.lifecycle === 'ready' &&
      !!this.nativeMap &&
      !!this.nativeContainer &&
      this.nativeContainer === containers.nativeContainer;

    if (canReuse) {
      await this.setCenter(initialCenter.lat, initialCenter.lng, true);
      this.syncLayout();
      return {
        provider: this.provider,
        lifecycle: this.lifecycle,
      };
    }

    this.initPromise = this.initializeMapInternal().finally(() => {
      this.initPromise = null;
    });

    return this.initPromise;
  }

  async setCenter(lat: number, lng: number, force = false) {
    this.lastCenter = { lat, lng };
    if (!this.nativeMap || this.provider !== 'native') return;

    try {
      await this.nativeMap.setCamera({
        coordinate: this.lastCenter,
        zoom: this.lastZoom,
        animate: !force,
      });
    } catch (error) {
      console.error('[MapService] Failed to set center.', error);
    }
  }

  async setZoom(zoom: number, force = false) {
    this.lastZoom = zoom;
    if (!this.nativeMap || this.provider !== 'native') return;

    try {
      await this.nativeMap.setCamera({
        coordinate: this.lastCenter,
        zoom,
        animate: !force,
      });
    } catch (error) {
      console.error('[MapService] Failed to set zoom.', error);
    }
  }

  async enableCurrentLocation(enabled: boolean) {
    if (!this.nativeMap || this.provider !== 'native') return;
    try {
      await this.nativeMap.enableCurrentLocation(enabled);
    } catch {
      // no-op
    }
  }

  async updateUserMarker(lat: number, lng: number) {
    this.userMarkerPoint = { lat, lng };
    if (!this.nativeMap || this.provider !== 'native') return;

    try {
      if (this.nativeMarkerId) {
        await this.nativeMap.removeMarker(this.nativeMarkerId).catch(() => undefined);
        this.nativeMarkerId = null;
      }

      this.nativeMarkerId = await this.nativeMap.addMarker({
        coordinate: this.userMarkerPoint,
        title: 'Posicao atual',
        snippet: 'FlexoraMind',
      });
    } catch (error) {
      console.error('[MapService] Failed to update marker.', error);
    }
  }

  async drawRoute(path: LatLng[]) {
    this.routePath = [...path];
    if (!this.nativeMap || this.provider !== 'native') return;

    if (this.nativePolylineId) {
      await this.nativeMap.removePolylines([this.nativePolylineId]).catch(() => undefined);
      this.nativePolylineId = null;
    }

    if (this.routePath.length < 2) {
      return;
    }

    try {
      const ids = await this.nativeMap.addPolylines([
        {
          path: this.routePath,
          strokeColor: '#2EC4B6',
          strokeWeight: 6,
          geodesic: true,
        },
      ]);
      this.nativePolylineId = ids[0] || null;
    } catch (error) {
      console.error('[MapService] Failed to draw route.', error);
    }
  }

  async appendRoutePoint(point: LatLng) {
    const last = this.routePath[this.routePath.length - 1];
    if (last && Math.abs(last.lat - point.lat) < 0.0000001 && Math.abs(last.lng - point.lng) < 0.0000001) {
      return;
    }

    this.routePath = [...this.routePath, point];
    await this.drawRoute(this.routePath);
  }

  async clearRoute() {
    this.routePath = [];
    if (!this.nativeMap || this.provider !== 'native') return;

    if (this.nativePolylineId) {
      await this.nativeMap.removePolylines([this.nativePolylineId]).catch(() => undefined);
      this.nativePolylineId = null;
    }
  }

  syncLayout() {
    if (!this.nativeMap || this.provider !== 'native') return;

    if (this.layoutSyncTimer) {
      clearTimeout(this.layoutSyncTimer);
      this.layoutSyncTimer = null;
    }

    this.layoutSyncTimer = setTimeout(() => {
      this.layoutSyncTimer = null;
      this.syncNativeBounds();
      void this.setCenter(this.lastCenter.lat, this.lastCenter.lng, true);
    }, 110);
  }

  refreshLayout(durationMs = LAYOUT_STABILIZER_MS) {
    if (!this.nativeMap || this.provider !== 'native') return;
    this.syncNativeBounds();
    this.syncLayout();
    this.startLayoutStabilizer(durationMs);
  }

  async openInGoogleMaps(options: OpenInGoogleMapsOptions): Promise<boolean> {
    const routePath = options.path?.length ? options.path : this.routePath;
    const point = { lat: options.latitude, lng: options.longitude };
    const label = options.label || 'FlexoraMind';

    const routeUrl = routePath.length > 1 ? this.buildDirectionsUrl(routePath) : null;
    const placeUrl = this.buildPlaceUrl(point, label);

    const intentUrl = routePath.length > 1
      ? `google.navigation:q=${point.lat},${point.lng}&mode=w`
      : `geo:${point.lat},${point.lng}?q=${point.lat},${point.lng}(${encodeURIComponent(label)})`;

    if (this.openExternalUrl(intentUrl)) {
      return true;
    }

    return this.openExternalUrl(routeUrl || placeUrl);
  }

  async destroy() {
    this.clearLayoutSync();
    if (this.layoutSyncTimer) {
      clearTimeout(this.layoutSyncTimer);
      this.layoutSyncTimer = null;
    }
    await this.destroyMapInstance();
    this.provider = 'none';
    this.lifecycle = 'idle';
    this.lastError = null;
  }

  private async initializeMapInternal(): Promise<MapInitResult> {
    this.lifecycle = 'initializing';
    this.lastError = null;

    if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') {
      return this.failMapInit('ANDROID_ONLY_FEATURE');
    }

    if (!this.nativeContainer) {
      return this.failMapInit('NATIVE_CONTAINER_MISSING');
    }

    try {
      await this.ensureContainerReady(this.nativeContainer);
    } catch {
      return this.failMapInit('NATIVE_CONTAINER_INVALID');
    }

    await this.destroyMapInstance();

    let lastError: unknown = null;

    for (let attempt = 0; attempt < MAP_INIT_RETRY_DELAYS_MS.length; attempt += 1) {
      const delay = MAP_INIT_RETRY_DELAYS_MS[attempt];
      if (delay > 0) {
        await sleep(delay);
      }

      try {
        this.nativeMap = await GoogleMap.create({
          id: this.mapId,
          element: this.nativeContainer,
          apiKey: this.apiKey,
          forceCreate: true,
          config: {
            center: this.lastCenter,
            zoom: this.lastZoom,
          },
        });

        this.provider = 'native';
        this.lifecycle = 'ready';
        this.attachLayoutSync();

        // Immediately sync bounds before anything else — first call after create is critical
        this.syncNativeBounds();

        this.refreshLayout(LAYOUT_STABILIZER_MS);
        await this.setCenter(this.lastCenter.lat, this.lastCenter.lng, true);

        // Schedule a post-create burst to ensure the native view is correctly positioned.
        // The Android Maps SDK often needs several sync calls in the first ~2s after creation.
        for (const delay of POST_CREATE_SYNC_DELAYS_MS) {
          setTimeout(() => {
            if (this.provider === 'native' && this.nativeMap) {
              this.syncNativeBounds();
            }
          }, delay);
        }

        if (this.userMarkerPoint) {
          await this.updateUserMarker(this.userMarkerPoint.lat, this.userMarkerPoint.lng);
        }
        if (this.routePath.length > 1) {
          await this.drawRoute(this.routePath);
        }

        return {
          provider: this.provider,
          lifecycle: this.lifecycle,
        };
      } catch (error) {
        lastError = error;
        console.warn('[MapService] Map init attempt failed.', {
          attempt: attempt + 1,
          error,
        });
        await this.destroyMapInstance();
      }
    }

    return this.failMapInit(this.buildMapInitReason(lastError), lastError);
  }

  private failMapInit(reason: string, error?: unknown): MapInitResult {
    this.provider = 'none';
    this.lifecycle = 'error';
    this.lastError = reason;
    if (error) {
      console.error('[MapService] Native map init failed.', { reason, error });
    }
    return {
      provider: this.provider,
      lifecycle: this.lifecycle,
      reason,
    };
  }

  private async ensureContainerReady(element: HTMLElement) {
    const startedAt = Date.now();
    let stableSamples = 0;
    let lastRect: DOMRect | null = null;

    while (Date.now() - startedAt < this.containerReadyTimeoutMs) {
      if (!element.isConnected) {
        stableSamples = 0;
        lastRect = null;
        await sleep(70);
        continue;
      }

      const style = window.getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      const visible = style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
      const sized = rect.width >= CONTAINER_MIN_SIZE_PX && rect.height >= CONTAINER_MIN_SIZE_PX;

      if (visible && sized) {
        if (!lastRect) {
          lastRect = rect;
          stableSamples = 0;
        } else {
          const stable =
            Math.abs(lastRect.x - rect.x) <= CONTAINER_STABLE_DELTA_PX &&
            Math.abs(lastRect.y - rect.y) <= CONTAINER_STABLE_DELTA_PX &&
            Math.abs(lastRect.width - rect.width) <= CONTAINER_STABLE_DELTA_PX &&
            Math.abs(lastRect.height - rect.height) <= CONTAINER_STABLE_DELTA_PX;

          stableSamples = stable ? stableSamples + 1 : 0;
          lastRect = rect;

          if (stableSamples >= CONTAINER_STABLE_SAMPLES) {
            return;
          }
        }
      } else {
        stableSamples = 0;
        lastRect = null;
      }

      await sleep(70);
    }

    throw new Error('NATIVE_CONTAINER_INVALID');
  }

  private attachLayoutSync() {
    this.clearLayoutSync();

    if (typeof window === 'undefined') return;

    const handleSync = () => this.syncLayout();
    window.addEventListener('resize', handleSync);
    window.addEventListener('scroll', handleSync, true);
    window.addEventListener('orientationchange', handleSync);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && this.nativeContainer) {
      observer = new ResizeObserver(() => this.syncLayout());
      observer.observe(this.nativeContainer);
    }

    this.startLayoutStabilizer(LAYOUT_STABILIZER_MS);

    this.detachLayoutSync = () => {
      window.removeEventListener('resize', handleSync);
      window.removeEventListener('scroll', handleSync, true);
      window.removeEventListener('orientationchange', handleSync);
      observer?.disconnect();
      this.stopLayoutStabilizer();
    };
  }

  private clearLayoutSync() {
    this.detachLayoutSync?.();
    this.detachLayoutSync = null;
    this.stopLayoutStabilizer();
  }

  private syncNativeBounds() {
    if (!this.nativeMap || !this.nativeContainer || this.provider !== 'native') return;

    try {
      this.nativeMap.handleScrollEvent();
    } catch (error) {
      console.warn('[MapService] Failed to sync native bounds.', error);
    }
  }

  private startLayoutStabilizer(durationMs: number) {
    if (typeof window === 'undefined') return;
    if (!this.nativeContainer || !this.nativeMap || this.provider !== 'native') return;

    this.stopLayoutStabilizer();

    let previousRect = this.nativeContainer.getBoundingClientRect();
    const endAt = Date.now() + durationMs;

    const tick = () => {
      if (!this.nativeContainer || !this.nativeMap || this.provider !== 'native') {
        this.layoutStabilizerRaf = null;
        return;
      }

      const rect = this.nativeContainer.getBoundingClientRect();
      const moved =
        Math.abs(previousRect.x - rect.x) > CONTAINER_STABLE_DELTA_PX ||
        Math.abs(previousRect.y - rect.y) > CONTAINER_STABLE_DELTA_PX ||
        Math.abs(previousRect.width - rect.width) > CONTAINER_STABLE_DELTA_PX ||
        Math.abs(previousRect.height - rect.height) > CONTAINER_STABLE_DELTA_PX;

      if (moved) {
        previousRect = rect;
        this.syncNativeBounds();
      }

      if (Date.now() < endAt) {
        this.layoutStabilizerRaf = window.requestAnimationFrame(tick);
      } else {
        this.layoutStabilizerRaf = null;
      }
    };

    this.layoutStabilizerRaf = window.requestAnimationFrame(tick);
  }

  private stopLayoutStabilizer() {
    if (this.layoutStabilizerRaf === null || typeof window === 'undefined') return;
    window.cancelAnimationFrame(this.layoutStabilizerRaf);
    this.layoutStabilizerRaf = null;
  }

  private async destroyMapInstance() {
    if (!this.nativeMap) return;

    await this.nativeMap.destroy().catch(() => undefined);
    this.nativeMap = null;
    this.nativeMarkerId = null;
    this.nativePolylineId = null;
  }

  private buildPlaceUrl(point: LatLng, label: string) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${point.lat},${point.lng} (${label})`)}`;
  }

  private buildDirectionsUrl(path: LatLng[]) {
    const sampled = this.samplePath(path, 12);
    const origin = sampled[0];
    const destination = sampled[sampled.length - 1];
    const waypoints = sampled
      .slice(1, -1)
      .map((point) => `${point.lat},${point.lng}`)
      .join('|');

    const params = new URLSearchParams({
      api: '1',
      origin: `${origin.lat},${origin.lng}`,
      destination: `${destination.lat},${destination.lng}`,
      travelmode: 'walking',
    });

    if (waypoints) {
      params.set('waypoints', waypoints);
    }

    return `https://www.google.com/maps/dir/?${params.toString()}`;
  }

  private samplePath(path: LatLng[], maxPoints: number) {
    if (path.length <= maxPoints) return path;

    const sampled: LatLng[] = [path[0]];
    const step = (path.length - 1) / (maxPoints - 1);

    for (let index = 1; index < maxPoints - 1; index += 1) {
      sampled.push(path[Math.round(index * step)]);
    }

    sampled.push(path[path.length - 1]);
    return sampled;
  }

  private openExternalUrl(url: string) {
    if (typeof window === 'undefined') return false;

    try {
      const opened = window.open(url, '_blank', 'noopener,noreferrer');
      if (opened) {
        opened.opener = null;
        return true;
      }
    } catch {
      // ignore
    }

    try {
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return true;
    } catch {
      return false;
    }
  }

  private buildMapInitReason(error: unknown) {
    const raw = String((error as any)?.message || error || 'NATIVE_MAP_INIT_FAILED').trim();
    const normalized = raw.toLowerCase();

    if (!this.apiKey) {
      return 'API_KEY_INVALID_OR_MISSING';
    }
    if (normalized.includes('google map is not available')) {
      return 'GOOGLE_MAP_NOT_AVAILABLE';
    }
    if (normalized.includes('authorization') || normalized.includes('request_denied')) {
      return 'API_KEY_INVALID_OR_MISSING';
    }
    if (normalized.includes('api key') || normalized.includes('api_key')) {
      return 'API_KEY_INVALID_OR_MISSING';
    }
    if (normalized.includes('container') || normalized.includes('width') || normalized.includes('height')) {
      return 'NATIVE_CONTAINER_INVALID';
    }

    return 'NATIVE_MAP_INIT_FAILED';
  }
}
