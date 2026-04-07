import type { LatLng, TrackingPoint } from './types';

export type TrackPointResult = {
  accepted: boolean;
  distanceAdded: number;
  point: TrackingPoint | null;
  reason?: 'duplicate' | 'noise' | 'spike';
};

type AddPointOptions = {
  countDistance?: boolean;
  force?: boolean;
};

type TrackServiceOptions = {
  minSegmentMeters?: number;
  maxSegmentMeters?: number;
  maxReasonableSpeedMps?: number;
  smoothingAlpha?: number;
  duplicateThresholdMeters?: number;
};

const EARTH_RADIUS_METERS = 6371000;

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}

function haversineMeters(a: LatLng, b: LatLng) {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);

  const hav =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLng / 2) * Math.sin(dLng / 2) * Math.cos(lat1) * Math.cos(lat2);
  const arc = 2 * Math.atan2(Math.sqrt(hav), Math.sqrt(1 - hav));

  return EARTH_RADIUS_METERS * arc;
}

function smoothPoint(previous: TrackingPoint, next: TrackingPoint, alpha: number): TrackingPoint {
  return {
    lat: previous.lat + (next.lat - previous.lat) * alpha,
    lng: previous.lng + (next.lng - previous.lng) * alpha,
    timestamp: next.timestamp,
  };
}

export class TrackService {
  private readonly minSegmentMeters: number;
  private readonly maxSegmentMeters: number;
  private readonly maxReasonableSpeedMps: number;
  private readonly smoothingAlpha: number;
  private readonly duplicateThresholdMeters: number;

  private points: TrackingPoint[] = [];
  private distanceMeters = 0;

  constructor(options: TrackServiceOptions = {}) {
    this.minSegmentMeters = options.minSegmentMeters ?? 3;
    this.maxSegmentMeters = options.maxSegmentMeters ?? 120;
    this.maxReasonableSpeedMps = options.maxReasonableSpeedMps ?? 12;
    this.smoothingAlpha = options.smoothingAlpha ?? 0.35;
    this.duplicateThresholdMeters = options.duplicateThresholdMeters ?? 1.2;
  }

  addPoint(lat: number, lng: number, timestamp: number, options: AddPointOptions = {}): TrackPointResult {
    const countDistance = options.countDistance !== false;
    const force = options.force === true;

    const nextPoint: TrackingPoint = { lat, lng, timestamp };
    const previous = this.points[this.points.length - 1];

    if (!previous) {
      this.points = [nextPoint];
      return { accepted: true, distanceAdded: 0, point: nextPoint };
    }

    const elapsedSeconds = Math.max(1, (nextPoint.timestamp - previous.timestamp) / 1000);
    const rawDistance = haversineMeters(previous, nextPoint);

    if (!force && rawDistance <= this.duplicateThresholdMeters) {
      return { accepted: false, distanceAdded: 0, point: null, reason: 'duplicate' };
    }

    const dynamicMaxSegment = Math.max(this.maxSegmentMeters, elapsedSeconds * this.maxReasonableSpeedMps);
    if (!force && rawDistance > dynamicMaxSegment) {
      return { accepted: false, distanceAdded: 0, point: null, reason: 'spike' };
    }

    const filteredPoint = smoothPoint(previous, nextPoint, this.smoothingAlpha);
    const filteredDistance = haversineMeters(previous, filteredPoint);

    if (!force && countDistance && filteredDistance < this.minSegmentMeters) {
      return { accepted: false, distanceAdded: 0, point: null, reason: 'noise' };
    }

    if (!countDistance) {
      this.points[this.points.length - 1] = filteredPoint;
      return { accepted: true, distanceAdded: 0, point: filteredPoint };
    }

    this.points.push(filteredPoint);
    this.distanceMeters += filteredDistance;
    return { accepted: true, distanceAdded: filteredDistance, point: filteredPoint };
  }

  getPath(): LatLng[] {
    return this.points.map((point) => ({ lat: point.lat, lng: point.lng }));
  }

  getDistance() {
    return this.distanceMeters;
  }

  getPace(durationSeconds?: number): number | null {
    if (this.distanceMeters < 25) return null;

    let totalDurationSeconds = durationSeconds ?? 0;
    if (totalDurationSeconds <= 0 && this.points.length > 1) {
      const first = this.points[0];
      const last = this.points[this.points.length - 1];
      totalDurationSeconds = Math.max(0, (last.timestamp - first.timestamp) / 1000);
    }
    if (totalDurationSeconds <= 0) return null;

    const distanceKm = this.distanceMeters / 1000;
    return totalDurationSeconds / distanceKm;
  }

  getLastPoint(): LatLng | null {
    const last = this.points[this.points.length - 1];
    return last ? { lat: last.lat, lng: last.lng } : null;
  }

  clear() {
    this.points = [];
    this.distanceMeters = 0;
  }
}
