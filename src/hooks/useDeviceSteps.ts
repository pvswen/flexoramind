import React from 'react';
import { localDateKey } from '../utils/dateKey';
import { useLocalDateKey } from './useLocalDateKey';

// ─── Mobile detection (DeviceMotion-capable browsers) ───────────────────────
// True on Android & iOS mobile web; false on desktops
export function isMobileWebDevice(): boolean {
  if (typeof window === 'undefined') return false;
  // Capacitor native is handled separately — here we target mobile browsers
  const ua = navigator.userAgent || '';
  const isMobileUA = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  // DeviceMotionEvent support is the gate — all modern mobile browsers support it
  const hasMotion = 'DeviceMotionEvent' in window;
  return isMobileUA && hasMotion;
}

// ─── Pedometer constants ────────────────────────────────────────────────────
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

import { useAppContext } from '../context/AppContext';

function getTodayKey() {
  return localDateKey();
}

export type UseDeviceStepsApi = {
  isTracking: boolean;
  steps: number;
  statusText: string;
  isMobileWeb: boolean;
  startTracking: () => Promise<boolean>;
  stopTracking: (msg?: string) => void;
  resetSteps: () => void;
};

export function useDeviceSteps(): UseDeviceStepsApi {
  const { state, saveCheckin } = useAppContext();
  const todayKey = useLocalDateKey();
  const dayRef = React.useRef(todayKey);
  const checkinsRef = React.useRef(state.dailyCheckins);
  checkinsRef.current = state.dailyCheckins;
  const [steps, setSteps] = React.useState(() => state.dailyCheckins?.[getTodayKey()]?.steps || 0);
  const [isTracking, setIsTracking] = React.useState(false);
  const [statusText, setStatusText] = React.useState('Aguardando início…');

  // Refs for stable access inside event handlers
  const isTrackingRef = React.useRef(false);
  const bgModeRef = React.useRef(state.settings.stepTrackingBackgroundMode);
  React.useEffect(() => { isTrackingRef.current = isTracking; }, [isTracking]);
  React.useEffect(() => { bgModeRef.current = state.settings.stepTrackingBackgroundMode; }, [state.settings.stepTrackingBackgroundMode]);

  // signal processing refs
  const gravityRef = React.useRef(9.81);
  const smoothRef = React.useRef(0);
  const noiseRef = React.useRef(0.2);
  const awaitValleyRef = React.useRef(false);
  const peakAtRef = React.useRef(0);
  const strideStreakRef = React.useRef(0);
  const lastStepAtRef = React.useRef(0);
  const stepsRef = React.useRef(steps);

  React.useEffect(() => { stepsRef.current = steps; }, [steps]);

  const persistSteps = React.useCallback(
    (n: number) => saveCheckin({ date: dayRef.current, steps: n }),
    [saveCheckin],
  );

  const rollOver = React.useCallback(() => {
    const nextDay = localDateKey();
    if (dayRef.current === nextDay) return;
    saveCheckin({ date: dayRef.current, steps: stepsRef.current });
    dayRef.current = nextDay;
    stepsRef.current = checkinsRef.current?.[nextDay]?.steps || 0;
    strideStreakRef.current = 0;
    lastStepAtRef.current = 0;
    awaitValleyRef.current = false;
    setSteps(stepsRef.current);
  }, [saveCheckin]);

  React.useEffect(rollOver, [rollOver, todayKey]);
  React.useEffect(() => {
    if (!isTracking) {
      const saved = state.dailyCheckins?.[todayKey]?.steps || 0;
      stepsRef.current = saved;
      setSteps(saved);
    }
  }, [state.dailyCheckins, todayKey, isTracking]);

  const registerStep = React.useCallback((amount: number) => {
    rollOver();
    const prev = stepsRef.current;
    const next = prev + amount;
    stepsRef.current = next;
    setSteps(next);
    if (Math.floor(prev / 20) !== Math.floor(next / 20)) persistSteps(next);
  }, [persistSteps, rollOver]);

  const handleMotion = React.useCallback((e: DeviceMotionEvent) => {
    const acc = e.accelerationIncludingGravity;
    if (!acc) return;
    const { x = 0, y = 0, z = 0 } = acc;
    const mag = Math.sqrt((x ?? 0) ** 2 + (y ?? 0) ** 2 + (z ?? 0) ** 2);
    const now = Date.now();

    gravityRef.current = LOW_PASS_ALPHA * gravityRef.current + (1 - LOW_PASS_ALPHA) * mag;
    const linear = mag - gravityRef.current;
    smoothRef.current = SMOOTH_ALPHA * smoothRef.current + (1 - SMOOTH_ALPHA) * linear;
    const sig = smoothRef.current;

    noiseRef.current = NOISE_ALPHA * noiseRef.current + (1 - NOISE_ALPHA) * Math.abs(sig);
    const boost = Math.min(MAX_DYNAMIC_BOOST, noiseRef.current * DYNAMIC_PEAK_GAIN);
    const peakThr = PEAK_THRESHOLD_BASE + boost;
    const valleyThr = VALLEY_THRESHOLD_BASE + boost * 0.5;

    if (!awaitValleyRef.current) {
      if (sig > peakThr && now - peakAtRef.current > MIN_PEAK_SEPARATION_MS) {
        awaitValleyRef.current = true;
        peakAtRef.current = now;
      }
      return;
    }
    const ptv = now - peakAtRef.current;
    if (ptv > MAX_PEAK_TO_VALLEY_MS) { awaitValleyRef.current = false; return; }
    if (ptv < MIN_PEAK_TO_VALLEY_MS || sig > -valleyThr) return;
    awaitValleyRef.current = false;

    if (lastStepAtRef.current) {
      const interval = now - lastStepAtRef.current;
      if (interval < MIN_STEP_INTERVAL_MS) return;
      if (interval > MAX_STEP_INTERVAL_MS) strideStreakRef.current = 0;
    }
    strideStreakRef.current += 1;
    lastStepAtRef.current = now;
    if (strideStreakRef.current === 1) { setStatusText('Calibrando...'); return; }
    registerStep(strideStreakRef.current === 2 ? 2 : 1);
    setStatusText('Rastreando passos');
  }, [registerStep]);

  const stopTracking = React.useCallback((msg?: string) => {
    window.removeEventListener('devicemotion', handleMotion as EventListener);
    setIsTracking(false);
    persistSteps(stepsRef.current);
    setStatusText(msg ?? 'Pausado');
  }, [handleMotion, persistSteps]);

  const startTracking = React.useCallback(async (): Promise<boolean> => {
    if (!('DeviceMotionEvent' in window)) {
      setStatusText('Sensor de movimento não disponível neste dispositivo');
      return false;
    }
    const DM = DeviceMotionEvent as typeof DeviceMotionEvent & {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    // iOS 13+ requires explicit user-gesture permission request
    if (typeof DM.requestPermission === 'function') {
      let res: string;
      try {
        res = await DM.requestPermission();
      } catch {
        res = 'denied';
      }
      if (res !== 'granted') {
        setStatusText('Permissão de sensor negada. Toque em Iniciar novamente e permita o acesso.');
        return false;
      }
    }
    gravityRef.current = 9.81; smoothRef.current = 0; noiseRef.current = 0.2;
    awaitValleyRef.current = false; peakAtRef.current = 0;
    strideStreakRef.current = 0; lastStepAtRef.current = 0;
    window.addEventListener('devicemotion', handleMotion as EventListener, { passive: true });
    setIsTracking(true);
    setStatusText('Iniciando calibragem…');
    return true;
  }, [handleMotion]);

  const resetSteps = React.useCallback(() => {
    if (isTracking) stopTracking();
    setSteps(0);
    persistSteps(0);
    setStatusText('Zerado');
  }, [isTracking, persistSteps, stopTracking]);

  React.useEffect(() => () => {
    window.removeEventListener('devicemotion', handleMotion as EventListener);
    // Salva o que ainda não foi gravado (a gravação normal acontece a cada 20 passos; B22).
    if (isTrackingRef.current) persistSteps(stepsRef.current);
  }, [handleMotion, persistSteps]);

  // Pause/continue tracking based on app visibility (background mode)
  React.useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && bgModeRef.current === 'pause' && isTrackingRef.current) {
        stopTracking('Pausado — app em fundo');
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [stopTracking]);

  const isMobileWeb = React.useMemo(() => isMobileWebDevice(), []);

  return { isTracking, steps, statusText, isMobileWeb, startTracking, stopTracking, resetSteps };
}
