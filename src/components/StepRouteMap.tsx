import React from 'react';
import { Capacitor } from '@capacitor/core';
import { MapPin, Navigation, Play, Route, Square, Timer } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { useLiveTrackingMap } from '../hooks/useLiveTrackingMap';
import { cn, glassCardClass } from '../lib/utils';

const MAP_HEIGHT_PX = 300;

type StepRouteMapProps = {
  embedded?: boolean;
  hideControls?: boolean;
  onTrackingChange?: (tracking: boolean) => void;
};

export type StepRouteMapHandle = {
  startTracking: () => Promise<boolean>;
  stopTracking: () => Promise<void>;
  resetRoute: () => Promise<void>;
  isTracking: () => boolean;
  getError: () => string | null;
};

function formatDuration(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export const StepRouteMap = React.memo(React.forwardRef<StepRouteMapHandle, StepRouteMapProps>(function StepRouteMap(
  { embedded = false, hideControls = false, onTrackingChange }: StepRouteMapProps,
  ref,
) {
  const { state } = useAppContext();
  const backgroundMode = state.settings.stepTrackingBackgroundMode === 'continue' ? 'continue' : 'pause';
  const isNativePlatform = Capacitor.isNativePlatform();

  const {
    setNativeMapHost,
    setFallbackMapHost,
    isMapReady,
    mapLifecycle,
    mapProvider,
    isTracking,
    distanceMeters,
    elapsedSeconds,
    paceLabel,
    lastAccuracy,
    errorText,
    startTracking,
    stopTracking,
    resetRoute,
    getError,
  } = useLiveTrackingMap({
    backgroundMode,
    onTrackingChange,
  });

  const statusLabel = React.useMemo(() => {
    if (mapProvider === 'web' && isNativePlatform) return 'Fallback web';
    if (mapProvider === 'web') return 'Mapa web';
    if (isMapReady) return 'Mapa ativo';
    if (mapLifecycle === 'initializing') return 'Iniciando';
    return 'Pronto';
  }, [isMapReady, isNativePlatform, mapLifecycle, mapProvider]);

  React.useImperativeHandle(ref, () => ({
    startTracking,
    stopTracking,
    resetRoute,
    isTracking: () => isTracking,
    getError,
  }), [getError, isTracking, resetRoute, startTracking, stopTracking]);

  return (
    <div className={cn(embedded ? 'space-y-4' : cn(glassCardClass, 'p-5 md:p-6 space-y-4'))}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="font-serif text-lg font-bold text-dk flex items-center gap-2">
            <Navigation size={18} className="text-gd" />
            Mapa de rota ao vivo
          </h3>
          <p className="text-xs text-gr mt-1">Rastreamento por GPS para visualizar trajeto e distancia real.</p>
        </div>
        <div className="text-[10px] uppercase font-black tracking-wider text-gr">{statusLabel}</div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-cd border border-gl/10 p-3">
          <div className="text-[10px] font-black uppercase tracking-wider text-gr flex items-center gap-1">
            <Route size={12} />
            Distancia
          </div>
          <div className="text-sm md:text-base font-black text-dk mt-1">{(distanceMeters / 1000).toFixed(2)} km</div>
        </div>
        <div className="rounded-xl bg-cd border border-gl/10 p-3">
          <div className="text-[10px] font-black uppercase tracking-wider text-gr flex items-center gap-1">
            <Timer size={12} />
            Duracao
          </div>
          <div className="text-sm md:text-base font-black text-dk mt-1">{formatDuration(elapsedSeconds)}</div>
        </div>
        <div className="rounded-xl bg-cd border border-gl/10 p-3">
          <div className="text-[10px] font-black uppercase tracking-wider text-gr flex items-center gap-1">
            <MapPin size={12} />
            Pace
          </div>
          <div className="text-sm md:text-base font-black text-dk mt-1">{paceLabel}</div>
        </div>
      </div>

      <div className="relative w-full rounded-[16px] overflow-hidden" style={{ height: `${MAP_HEIGHT_PX}px` }}>
        {isNativePlatform ? (
          <capacitor-google-map
            ref={(el) => setNativeMapHost(el as HTMLElement | null)}
            style={{
              display: mapProvider === 'web' ? 'none' : 'block',
              width: '100%',
              height: '100%',
              borderRadius: '16px',
              overflow: 'hidden',
            }}
          />
        ) : null}
        <div
          ref={setFallbackMapHost}
          style={{
            position: 'absolute',
            inset: 0,
            display: 'block',
            visibility: mapProvider === 'web' ? 'visible' : 'hidden',
            opacity: mapProvider === 'web' ? 1 : 0,
            pointerEvents: mapProvider === 'web' ? 'auto' : 'none',
            borderRadius: '16px',
            overflow: 'hidden',
          }}
        />
      </div>

      {!hideControls && (
        <div className="flex flex-wrap gap-2">
          {!isTracking ? (
            <button
              onClick={() => {
                void startTracking();
              }}
              className="px-4 py-2 bg-gd text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:opacity-90"
            >
              <Play size={16} />
              Iniciar rota
            </button>
          ) : (
            <button
              onClick={() => {
                void stopTracking();
              }}
              className="px-4 py-2 bg-gm text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:opacity-90"
            >
              <Square size={14} />
              Parar rota
            </button>
          )}

          <button
            onClick={() => {
              void resetRoute();
            }}
            className="px-4 py-2 bg-cd text-gr border border-gl/10 rounded-xl text-sm font-bold hover:bg-gp"
          >
            Limpar rota
          </button>
        </div>
      )}

      <div className="text-xs text-gr flex flex-wrap gap-x-4 gap-y-1">
        <span>Precisao: {lastAccuracy ? `${lastAccuracy} m` : '--'}</span>
        <span>Atualizacao: a cada ~3s</span>
      </div>

      {errorText && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/5 text-red-500 text-xs font-medium p-3">{errorText}</div>
      )}
    </div>
  );
}));

