import type { LatLng, TrackingPoint } from './types';

export type TrackPointRejectReason =
  | 'duplicate'
  | 'noise'
  | 'spike'
  | 'invalid_timestamp'
  | 'poor_accuracy';

export type TrackPointResult = {
  accepted: boolean;
  distanceAdded: number;
  point: TrackingPoint | null;
  reason?: TrackPointRejectReason;
};

type AddPointOptions = {
  countDistance?: boolean;
  force?: boolean;
  accuracy?: number;
};

type TrackServiceOptions = {
  minSegmentMeters?: number;
  duplicateThresholdMeters?: number;
  maxReasonableSpeedMps?: number;
  smoothingAlpha?: number;
  maxAcceptedAccuracyMeters?: number;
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

  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLng / 2) * Math.sin(dLng / 2) * Math.cos(lat1) * Math.cos(lat2);

  return 2 * EARTH_RADIUS_METERS * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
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
  private readonly duplicateThresholdMeters: number;
  private readonly maxReasonableSpeedMps: number;
  private readonly smoothingAlpha: number;
  private readonly maxAcceptedAccuracyMeters: number;

  private points: TrackingPoint[] = [];
  private distanceMeters = 0;

  constructor(options: TrackServiceOptions = {}) {
    this.minSegmentMeters = options.minSegmentMeters ?? 2.8;
    this.duplicateThresholdMeters = options.duplicateThresholdMeters ?? 1.2;
    this.maxReasonableSpeedMps = options.maxReasonableSpeedMps ?? 8.5;
    this.smoothingAlpha = options.smoothingAlpha ?? 0.34;
    this.maxAcceptedAccuracyMeters = options.maxAcceptedAccuracyMeters ?? 70;
  }

  addPoint(lat: number, lng: number, timestamp: number, options: AddPointOptions = {}): TrackPointResult {
    const force = options.force === true;
    const countDistance = options.countDistance !== false;
    const accuracy = Number.isFinite(options.accuracy) ? Number(options.accuracy) : null;

    const nextPoint: TrackingPoint = { lat, lng, timestamp };
    const previous = this.points[this.points.length - 1];

    if (!previous) {
      this.points = [nextPoint];
      return { accepted: true, distanceAdded: 0, point: nextPoint };
    }

    const elapsedMs = nextPoint.timestamp - previous.timestamp;
    if (!force && elapsedMs < 0) {
      return { accepted: false, distanceAdded: 0, point: null, reason: 'invalid_timestamp' };
    }

    if (!force && accuracy !== null && accuracy > this.maxAcceptedAccuracyMeters) {
      return { accepted: false, distanceAdded: 0, point: null, reason: 'poor_accuracy' };
    }

    const rawDistance = haversineMeters(previous, nextPoint);

    const duplicateThreshold = accuracy !== null
      ? Math.max(this.duplicateThresholdMeters, Math.min(accuracy * 0.08, 4))
      : this.duplicateThresholdMeters;

    if (!force && rawDistance < duplicateThreshold) {
      return { accepted: false, distanceAdded: 0, point: null, reason: 'duplicate' };
    }

    const elapsedSeconds = Math.max(1, elapsedMs / 1000);
    const maxDistanceBySpeed = Math.max(140, elapsedSeconds * this.maxReasonableSpeedMps);
    if (!force && rawDistance > maxDistanceBySpeed) {
      return { accepted: false, distanceAdded: 0, point: null, reason: 'spike' };
    }

    const filteredPoint = smoothPoint(previous, nextPoint, this.smoothingAlpha);
    const filteredDistance = haversineMeters(previous, filteredPoint);

    const minSegment = accuracy !== null
      ? Math.max(this.minSegmentMeters, Math.min(accuracy * 0.25, 8))
      : this.minSegmentMeters;

    if (!force && countDistance && filteredDistance < minSegment) {
      return { accepted: false, distanceAdded: 0, point: null, reason: 'noise' };
    }

    this.points.push(filteredPoint);

    if (countDistance) {
      this.distanceMeters += filteredDistance;
    }

    return {
      accepted: true,
      distanceAdded: countDistance ? filteredDistance : 0,
      point: filteredPoint,
    };
  }

  getPath(): LatLng[] {
    return this.points.map((point) => ({ lat: point.lat, lng: point.lng }));
  }

  getDistance() {
    return this.distanceMeters;
  }

  getDuration() {
    if (this.points.length < 2) return 0;

    const first = this.points[0];
    const last = this.points[this.points.length - 1];
    return Math.max(0, Math.round((last.timestamp - first.timestamp) / 1000));
  }

  getPace(durationSeconds?: number): number | null {
    if (this.distanceMeters < 25) {
      return null;
    }

    const duration = durationSeconds ?? this.getDuration();
    if (duration <= 0) {
      return null;
    }

    const distanceKm = this.distanceMeters / 1000;
    return duration / distanceKm;
  }

  getLastPoint(): LatLng | null {
    const last = this.points[this.points.length - 1];
    if (!last) return null;

    return { lat: last.lat, lng: last.lng };
  }

  clear() {
    this.points = [];
    this.distanceMeters = 0;
  }
}
