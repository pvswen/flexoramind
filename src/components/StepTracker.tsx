import React from 'react';
import { motion } from 'motion/react';
import { Activity, Footprints, Pause, Play, RotateCcw, ShieldAlert, Smartphone } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from './CardGlow';

const MOBILE_UA_PATTERN = /Android|iPhone|iPad|iPod|IEMobile|Opera Mini|Windows Phone/i;
const LOW_PASS_ALPHA = 0.9;
const SMOOTH_ALPHA = 0.45;
const NOISE_ALPHA = 0.92;
const PEAK_THRESHOLD_BASE = 0.9;
const VALLEY_THRESHOLD_BASE = 0.55;
const DYNAMIC_PEAK_GAIN = 1.3;
const MAX_DYNAMIC_BOOST = 0.85;
const MIN_STEP_INTERVAL_MS = 330;
const MAX_STEP_INTERVAL_MS = 1900;
const MIN_PEAK_TO_VALLEY_MS = 80;
const MAX_PEAK_TO_VALLEY_MS = 420;
const MIN_PEAK_SEPARATION_MS = 140;
const DAILY_GOAL = 6000;

type MotionPermissionState = 'unknown' | 'granted' | 'denied' | 'unsupported';

function getTodayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function detectMobileDevice() {
  if (typeof window === 'undefined') return false;
  const byUA = MOBILE_UA_PATTERN.test(navigator.userAgent);
  const byTouch = navigator.maxTouchPoints > 1 && window.matchMedia('(pointer: coarse)').matches;
  return byUA || byTouch;
}

type StepTrackerProps = {
  embedded?: boolean;
  hideControls?: boolean;
  onTrackingChange?: (tracking: boolean) => void;
};

export type StepTrackerHandle = {
  startTracking: () => Promise<boolean>;
  stopTracking: (message?: string) => void;
  reset: () => void;
  isTracking: () => boolean;
  getSteps: () => number;
};

export const StepTracker = React.memo(React.forwardRef<StepTrackerHandle, StepTrackerProps>(function StepTracker(
  { embedded = false, hideControls = false, onTrackingChange }: StepTrackerProps,
  ref,
) {
  const { state, saveCheckin } = useAppContext();
  const configuredBackgroundMode = state.settings.stepTrackingBackgroundMode === 'continue' ? 'continue' : 'pause';
  const backgroundModeRef = React.useRef<'pause' | 'continue'>(configuredBackgroundMode);
  const [todayKey, setTodayKey] = React.useState(getTodayKey);
  const [steps, setSteps] = React.useState(() => state.dailyCheckins?.[getTodayKey()]?.steps || 0);
  const [isTracking, setIsTracking] = React.useState(false);
  const [isMobileDevice, setIsMobileDevice] = React.useState(() => detectMobileDevice());
  const [hasMotionSupport, setHasMotionSupport] = React.useState(() => typeof window !== 'undefined' && 'DeviceMotionEvent' in window);
  const [permissionState, setPermissionState] = React.useState<MotionPermissionState>('unknown');
  const [statusText, setStatusText] = React.useState('Pronto para iniciar');

  const gravityRef = React.useRef(9.81);
  const smoothSignalRef = React.useRef(0);
  const noiseFloorRef = React.useRef(0.2);
  const awaitingValleyRef = React.useRef(false);
  const peakAtRef = React.useRef(0);
  const validStrideStreakRef = React.useRef(0);
  const lastStepAtRef = React.useRef(0);
  const trackedDayRef = React.useRef(todayKey);
  const stepsRef = React.useRef(steps);
  const trackingRef = React.useRef(isTracking);

  const progress = Math.min(100, Math.round((steps / DAILY_GOAL) * 100));

  const persistSteps = React.useCallback(
    (nextSteps: number) => {
      saveCheckin({ date: todayKey, steps: nextSteps });
    },
    [saveCheckin, todayKey],
  );

  const registerSteps = React.useCallback(
    (amount: number) => {
      setSteps((prev) => {
        const next = prev + amount;
        if (Math.floor(prev / 20) !== Math.floor(next / 20)) {
          persistSteps(next);
        }
        return next;
      });
    },
    [persistSteps],
  );

  const handleMotion = React.useCallback(
    (event: DeviceMotionEvent) => {
      const acc = event.accelerationIncludingGravity;
      if (!acc) return;

      const x = acc.x ?? 0;
      const y = acc.y ?? 0;
      const z = acc.z ?? 0;
      const magnitude = Math.sqrt(x * x + y * y + z * z);
      const now = Date.now();

      gravityRef.current = LOW_PASS_ALPHA * gravityRef.current + (1 - LOW_PASS_ALPHA) * magnitude;
      const linear = magnitude - gravityRef.current;
      smoothSignalRef.current = SMOOTH_ALPHA * smoothSignalRef.current + (1 - SMOOTH_ALPHA) * linear;
      const signal = smoothSignalRef.current;

      noiseFloorRef.current = NOISE_ALPHA * noiseFloorRef.current + (1 - NOISE_ALPHA) * Math.abs(signal);

      const dynamicBoost = Math.min(MAX_DYNAMIC_BOOST, noiseFloorRef.current * DYNAMIC_PEAK_GAIN);
      const peakThreshold = PEAK_THRESHOLD_BASE + dynamicBoost;
      const valleyThreshold = VALLEY_THRESHOLD_BASE + dynamicBoost * 0.5;

      if (!awaitingValleyRef.current) {
        if (signal > peakThreshold && now - peakAtRef.current > MIN_PEAK_SEPARATION_MS) {
          awaitingValleyRef.current = true;
          peakAtRef.current = now;
        }
        return;
      }

      const peakToValleyTime = now - peakAtRef.current;
      if (peakToValleyTime > MAX_PEAK_TO_VALLEY_MS) {
        awaitingValleyRef.current = false;
        return;
      }

      if (peakToValleyTime < MIN_PEAK_TO_VALLEY_MS || signal > -valleyThreshold) {
        return;
      }

      awaitingValleyRef.current = false;

      if (lastStepAtRef.current) {
        const interval = now - lastStepAtRef.current;

        if (interval < MIN_STEP_INTERVAL_MS) {
          return;
        }

        if (interval > MAX_STEP_INTERVAL_MS) {
          validStrideStreakRef.current = 0;
        }
      }

      validStrideStreakRef.current += 1;
      lastStepAtRef.current = now;

      // Require at least two valid stride cycles to avoid counting random shakes.
      if (validStrideStreakRef.current === 1) {
        setStatusText('Calibrando... de alguns passos em sequencia');
        return;
      }

      if (validStrideStreakRef.current === 2) {
        registerSteps(2);
      } else {
        registerSteps(1);
      }

      setStatusText('Rastreamento ativo');
    },
    [registerSteps],
  );

  const stopTracking = React.useCallback(
    (message?: string) => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('devicemotion', handleMotion as EventListener);
      }
      setIsTracking(false);
      persistSteps(stepsRef.current);
      setStatusText(message || 'Rastreamento pausado');
    },
    [handleMotion, persistSteps],
  );

  const requestMotionPermission = React.useCallback(async () => {
    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) {
      setPermissionState('unsupported');
      return false;
    }

    const deviceMotion = DeviceMotionEvent as typeof DeviceMotionEvent & {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };

    if (typeof deviceMotion.requestPermission === 'function') {
      try {
        const permission = await deviceMotion.requestPermission();
        if (permission !== 'granted') {
          setPermissionState('denied');
          setStatusText('Permissao de movimento negada');
          return false;
        }
      } catch (_error) {
        setPermissionState('denied');
        setStatusText('Nao foi possivel obter permissao de movimento');
        return false;
      }
    }

    setPermissionState('granted');
    return true;
  }, []);

  const startTracking = React.useCallback(async (): Promise<boolean> => {
    if (!isMobileDevice) {
      setStatusText('Disponivel apenas em dispositivos moveis');
      return false;
    }

    if (!hasMotionSupport) {
      setPermissionState('unsupported');
      setStatusText('Sensor de movimento indisponivel neste aparelho');
      return false;
    }

    const allowed = await requestMotionPermission();
    if (!allowed) return false;

    gravityRef.current = 9.81;
    smoothSignalRef.current = 0;
    noiseFloorRef.current = 0.2;
    awaitingValleyRef.current = false;
    peakAtRef.current = 0;
    validStrideStreakRef.current = 0;
    lastStepAtRef.current = 0;

    window.addEventListener('devicemotion', handleMotion as EventListener, { passive: true });
    setIsTracking(true);
    setStatusText('Calibrando... de alguns passos em sequencia');
    return true;
  }, [handleMotion, hasMotionSupport, isMobileDevice, requestMotionPermission]);

  React.useEffect(() => {
    setIsMobileDevice(detectMobileDevice());
    setHasMotionSupport(typeof window !== 'undefined' && 'DeviceMotionEvent' in window);
  }, []);

  React.useEffect(() => {
    stepsRef.current = steps;
  }, [steps]);

  React.useEffect(() => {
    trackingRef.current = isTracking;
    onTrackingChange?.(isTracking);
  }, [isTracking, onTrackingChange]);

  React.useEffect(() => {
    backgroundModeRef.current = configuredBackgroundMode;
  }, [configuredBackgroundMode]);

  React.useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleVisibilityChange = () => {
      if (document.visibilityState !== 'hidden') return;
      if (!isTracking) return;
      if (backgroundModeRef.current === 'continue') return;
      stopTracking('Rastreamento pausado em segundo plano para economizar bateria.');
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isTracking, stopTracking]);

  React.useEffect(() => {
    const timer = setInterval(() => {
      const key = getTodayKey();
      setTodayKey((prev) => (prev === key ? prev : key));
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  React.useEffect(() => {
    if (!isTracking) {
      setSteps(state.dailyCheckins?.[todayKey]?.steps || 0);
    }
  }, [isTracking, state.dailyCheckins, todayKey]);

  React.useEffect(() => {
    if (trackedDayRef.current === todayKey) return;

    trackedDayRef.current = todayKey;

    if (isTracking) {
      stopTracking('Novo dia detectado. Reinicie para continuar.');
    }

    setSteps(state.dailyCheckins?.[todayKey]?.steps || 0);
  }, [todayKey, isTracking, state.dailyCheckins, stopTracking]);

  React.useEffect(() => {
    const debounce = setTimeout(() => {
      persistSteps(steps);
    }, 3000);
    return () => clearTimeout(debounce);
  }, [persistSteps, steps]);

  React.useEffect(() => {
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('devicemotion', handleMotion as EventListener);
      }
    };
  }, [handleMotion]);

  const resetSteps = React.useCallback(() => {
    if (isTracking) stopTracking();
    setSteps(0);
    persistSteps(0);
    setStatusText('Contagem reiniciada');
  }, [isTracking, persistSteps, stopTracking]);

  React.useImperativeHandle(ref, () => ({
    startTracking,
    stopTracking,
    reset: resetSteps,
    isTracking: () => trackingRef.current,
    getSteps: () => stepsRef.current,
  }), [resetSteps, startTracking, stopTracking]);

  const isDesktopBlocked = !isMobileDevice;
  const hasPermissionError = permissionState === 'denied' || permissionState === 'unsupported';

  return (
    <div
      className={cn(
        embedded
          ? 'flex flex-col gap-5'
          : cn(glassCardClass, 'p-6 flex flex-col gap-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-gd/10'),
      )}
    >
      {!embedded && <CardGlow />}

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className={cn('p-4 rounded-3xl shadow-inner', isDesktopBlocked ? 'bg-red-500/10 text-red-500' : 'bg-gd/10 text-gd')}>
            {isDesktopBlocked ? <ShieldAlert size={30} /> : <Footprints size={30} />}
          </div>
          <div>
            <h3 className="font-serif text-xl font-bold text-dk">Rastreador de Passos</h3>
            <p className="text-sm text-gr font-medium">
              {isDesktopBlocked ? 'Funcao exclusiva para dispositivos moveis.' : `Meta diaria: ${DAILY_GOAL.toLocaleString('pt-BR')} passos`}
            </p>
            <p className={cn('text-xs font-bold mt-1', hasPermissionError ? 'text-red-500' : 'text-gd')}>{statusText}</p>
          </div>
        </div>

        <div className="text-left sm:text-right">
          <div className="text-3xl font-serif font-black text-dk">{steps.toLocaleString('pt-BR')}</div>
          <div className="text-xs font-bold text-gr uppercase tracking-wide">Passos hoje</div>
        </div>
      </div>

      <div className="relative z-10 w-full h-4 bg-gp rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className={cn('h-full transition-all duration-500', progress >= 100 ? 'bg-gm' : 'bg-gd')}
        />
      </div>

      <div className="relative z-10 flex items-center justify-between text-xs font-bold text-gr">
        <span>{progress}% da meta</span>
        <span>{Math.max(0, DAILY_GOAL - steps).toLocaleString('pt-BR')} restantes</span>
      </div>

      {isDesktopBlocked ? (
        <div className="relative z-10 p-4 rounded-2xl border border-red-500/20 bg-red-500/5 text-red-500 text-sm font-medium flex items-center gap-2">
          <Smartphone size={18} />
          Abra o ZenFit no celular para usar o rastreamento de passos.
        </div>
      ) : (!hideControls && (
        <div className="relative z-10 flex flex-wrap gap-2">
          {!isTracking ? (
            <button
              onClick={startTracking}
              className="px-4 py-2 bg-gd text-white text-sm font-bold rounded-xl shadow-sm transition-colors hover:opacity-90 flex items-center gap-2"
            >
              <Play size={16} />
              Iniciar
            </button>
          ) : (
            <button
              onClick={() => stopTracking()}
              className="px-4 py-2 bg-gm text-white text-sm font-bold rounded-xl shadow-sm transition-colors hover:opacity-90 flex items-center gap-2"
            >
              <Pause size={16} />
              Pausar
            </button>
          )}

          <button
            onClick={resetSteps}
            className="px-4 py-2 bg-cd text-gr text-sm font-bold rounded-xl border border-gl/10 transition-colors hover:bg-gp flex items-center gap-2"
          >
            <RotateCcw size={16} />
            Zerar
          </button>
        </div>
      ))}

      {!isDesktopBlocked && !hasMotionSupport && (
        <div className="relative z-10 p-3 rounded-xl bg-yellow-500/10 text-yellow-700 text-xs font-bold flex items-center gap-2">
          <Activity size={14} />
          Este aparelho nao expoe o sensor de movimento no navegador atual.
        </div>
      )}
    </div>
  );
}));
