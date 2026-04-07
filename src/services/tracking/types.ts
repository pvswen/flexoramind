export type LatLng = {
  lat: number;
  lng: number;
};

export type TrackingPoint = LatLng & {
  timestamp: number;
};

export type BackgroundTrackingMode = 'pause' | 'continue';
