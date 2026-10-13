import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Capacitor } from '@capacitor/core';
import { cancelTimerAlert, scheduleTimerAlert, send } from '../services/notificationService';

export interface PomodoroState {
  running: boolean;
  time: number;
  phase: 'focus' | 'break';
  taskName: string;
}

export interface SelfCareTimerState {
  running: boolean;
  time: number;
}

export interface WorkoutTimerState {
  running: boolean;
  time: number;
  isCountdown?: boolean;
}

interface TimerContextType {
  pomodoro: PomodoroState;
  selfCareTimer: SelfCareTimerState;
  workoutTimer: WorkoutTimerState;
  updatePomodoro: (pomodoro: Partial<PomodoroState>) => void;
  updateSelfCareTimer: (timer: Partial<SelfCareTimerState>) => void;
  updateWorkoutTimer: (timer: Partial<WorkoutTimerState>) => void;
}

type TimerKind = 'pomodoro' | 'selfCare' | 'workout';
/** Momento (relógio de parede) em que o timer voltou a correr e o valor que ele tinha nesse instante. */
interface Anchor { at: number; time: number }
interface StoredTimers {
  pomodoro: PomodoroState;
  selfCare: SelfCareTimerState;
  workout: WorkoutTimerState;
  anchors: Partial<Record<TimerKind, Anchor>>;
}

const STORAGE_KEY = 'flexoramind:timers';
const DEFAULT_POMODORO: PomodoroState = { running: false, time: 25 * 60, phase: 'focus', taskName: '' };
const DEFAULT_SELF_CARE: SelfCareTimerState = { running: false, time: 0 };
const DEFAULT_WORKOUT: WorkoutTimerState = { running: false, time: 0 };

const ALERTS = {
  pomodoroFocus: { title: 'Pomodoro concluído', body: 'Hora de uma pausa de 5 minutos.' },
  pomodoroBreak: { title: 'Pausa encerrada', body: 'Pronto para outro bloco de foco?' },
  selfCare: { title: 'Meditação concluída', body: 'Sua sessão terminou. Respire e volte com calma.' },
  workout: { title: 'Descanso encerrado', body: 'Hora da próxima série.' },
};

function readStored(): StoredTimers | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredTimers;
    if (!parsed || typeof parsed !== 'object' || !parsed.pomodoro || !parsed.selfCare || !parsed.workout) return null;
    return { ...parsed, anchors: parsed.anchors || {} };
  } catch {
    return null;
  }
}

const PomodoroContext = createContext<Pick<TimerContextType, 'pomodoro' | 'updatePomodoro'> | undefined>(undefined);
const SelfCareContext = createContext<Pick<TimerContextType, 'selfCareTimer' | 'updateSelfCareTimer'> | undefined>(undefined);
const WorkoutTimerContext = createContext<Pick<TimerContextType, 'workoutTimer' | 'updateWorkoutTimer'> | undefined>(undefined);

/**
 * Timers calculados pelo horário de início, não pela soma de ticks: com o celular bloqueado o navegador
 * quase não roda o intervalo, e o limite antigo de 60 s por tick fazia 10 minutos virarem 1 (B8).
 * O estado fica salvo no aparelho, então fechar e reabrir o app não perde a contagem, e o fim
 * de cada contagem regressiva gera um aviso (agendado no app nativo; na web, quando a aba está oculta).
 * Cada timer tem o próprio contexto, para que um segundo de Pomodoro não redesenhe Treinos e Meditação.
 */
export function TimerProvider({ children }: { children: React.ReactNode }) {
  const stored = useRef<StoredTimers | null | undefined>(undefined);
  if (stored.current === undefined) stored.current = typeof window === 'undefined' ? null : readStored();

  const [pomodoro, setPomodoro] = useState<PomodoroState>(() => stored.current?.pomodoro || DEFAULT_POMODORO);
  const [selfCareTimer, setSelfCareTimer] = useState<SelfCareTimerState>(() => stored.current?.selfCare || DEFAULT_SELF_CARE);
  const [workoutTimer, setWorkoutTimer] = useState<WorkoutTimerState>(() => stored.current?.workout || DEFAULT_WORKOUT);

  const pomodoroRef = useRef(pomodoro);
  const selfCareRef = useRef(selfCareTimer);
  const workoutRef = useRef(workoutTimer);
  const anchors = useRef<Partial<Record<TimerKind, Anchor>>>(stored.current?.anchors || {});

  const persist = React.useCallback(() => {
    try {
      const payload: StoredTimers = { pomodoro: pomodoroRef.current, selfCare: selfCareRef.current, workout: workoutRef.current, anchors: anchors.current };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch { /* modo privado: o timer continua só em memória */ }
  }, []);

  const notifyEnd = React.useCallback((kind: TimerKind, alert: { title: string; body: string }, at: number) => {
    // No app nativo o aviso já foi agendado; na web só faz sentido com a aba fora de vista.
    if (Capacitor.isNativePlatform() || typeof document === 'undefined' || document.visibilityState === 'visible') return;
    void send({ key: `timer:${kind}:${at}`, title: alert.title, body: alert.body }, { scope: 'timers', sound: true, vibrate: [200, 100, 200] });
  }, []);

  const arm = React.useCallback((kind: TimerKind, running: boolean, time: number, countdown: boolean, alert: { title: string; body: string }) => {
    if (running) {
      anchors.current[kind] = { at: Date.now(), time };
      if (countdown && time > 0) void scheduleTimerAlert(kind, new Date(Date.now() + time * 1000), alert.title, alert.body);
    } else {
      delete anchors.current[kind];
      void cancelTimerAlert(kind);
    }
  }, []);

  const tick = React.useCallback(() => {
    const now = Date.now();
    let changed = false;

    const pomodoroAnchor = anchors.current.pomodoro;
    const p = pomodoroRef.current;
    if (p.running && pomodoroAnchor) {
      const remaining = pomodoroAnchor.time - Math.floor((now - pomodoroAnchor.at) / 1000);
      let next: PomodoroState;
      if (remaining > 0) next = remaining === p.time ? p : { ...p, time: remaining };
      else {
        const endedAt = pomodoroAnchor.at + pomodoroAnchor.time * 1000;
        notifyEnd('pomodoro', p.phase === 'focus' ? ALERTS.pomodoroFocus : ALERTS.pomodoroBreak, endedAt);
        delete anchors.current.pomodoro;
        next = p.phase === 'focus'
          ? { ...p, running: false, time: 5 * 60, phase: 'break' }
          : { ...p, running: false, time: 25 * 60, phase: 'focus' };
      }
      if (next !== p) { pomodoroRef.current = next; setPomodoro(next); changed = changed || !next.running; }
    }

    const selfCareAnchor = anchors.current.selfCare;
    const s = selfCareRef.current;
    if (s.running && selfCareAnchor) {
      const remaining = selfCareAnchor.time - Math.floor((now - selfCareAnchor.at) / 1000);
      let next: SelfCareTimerState;
      if (remaining > 0) next = remaining === s.time ? s : { ...s, time: remaining };
      else {
        notifyEnd('selfCare', ALERTS.selfCare, selfCareAnchor.at + selfCareAnchor.time * 1000);
        delete anchors.current.selfCare;
        next = { ...s, running: false, time: 0 };
      }
      if (next !== s) { selfCareRef.current = next; setSelfCareTimer(next); changed = changed || !next.running; }
    }

    const workoutAnchor = anchors.current.workout;
    const w = workoutRef.current;
    if (w.running && workoutAnchor) {
      const elapsed = Math.floor((now - workoutAnchor.at) / 1000);
      let next: WorkoutTimerState;
      if (w.isCountdown) {
        const remaining = workoutAnchor.time - elapsed;
        if (remaining > 0) next = remaining === w.time ? w : { ...w, time: remaining };
        else {
          notifyEnd('workout', ALERTS.workout, workoutAnchor.at + workoutAnchor.time * 1000);
          delete anchors.current.workout;
          next = { ...w, running: false, time: 0 };
        }
      } else {
        const total = workoutAnchor.time + elapsed;
        next = total === w.time ? w : { ...w, time: total };
      }
      if (next !== w) { workoutRef.current = next; setWorkoutTimer(next); changed = changed || !next.running; }
    }

    if (changed) persist();
  }, [notifyEnd, persist]);

  useEffect(() => {
    // Timers que estavam correndo quando o app foi fechado: sem âncora (dados antigos), recomeçam daqui.
    for (const [kind, ref] of [['pomodoro', pomodoroRef], ['selfCare', selfCareRef], ['workout', workoutRef]] as const) {
      if (ref.current.running && !anchors.current[kind]) anchors.current[kind] = { at: Date.now(), time: ref.current.time };
    }
    tick();
    const interval = setInterval(tick, 1000);
    const onVisible = () => { if (document.visibilityState === 'visible') tick(); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', tick);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', tick);
    };
  }, [tick]);

  const updatePomodoro = React.useCallback((updates: Partial<PomodoroState>) => {
    const next = { ...pomodoroRef.current, ...updates };
    pomodoroRef.current = next;
    setPomodoro(next);
    arm('pomodoro', next.running, next.time, true, next.phase === 'focus' ? ALERTS.pomodoroFocus : ALERTS.pomodoroBreak);
    persist();
  }, [arm, persist]);

  const updateSelfCareTimer = React.useCallback((updates: Partial<SelfCareTimerState>) => {
    const next = { ...selfCareRef.current, ...updates };
    selfCareRef.current = next;
    setSelfCareTimer(next);
    arm('selfCare', next.running, next.time, true, ALERTS.selfCare);
    persist();
  }, [arm, persist]);

  const updateWorkoutTimer = React.useCallback((updates: Partial<WorkoutTimerState>) => {
    const next = { ...workoutRef.current, ...updates };
    workoutRef.current = next;
    setWorkoutTimer(next);
    arm('workout', next.running, next.time, !!next.isCountdown, ALERTS.workout);
    persist();
  }, [arm, persist]);

  const pomodoroValue = React.useMemo(() => ({ pomodoro, updatePomodoro }), [pomodoro, updatePomodoro]);
  const selfCareValue = React.useMemo(() => ({ selfCareTimer, updateSelfCareTimer }), [selfCareTimer, updateSelfCareTimer]);
  const workoutValue = React.useMemo(() => ({ workoutTimer, updateWorkoutTimer }), [workoutTimer, updateWorkoutTimer]);

  return (
    <PomodoroContext.Provider value={pomodoroValue}>
      <SelfCareContext.Provider value={selfCareValue}>
        <WorkoutTimerContext.Provider value={workoutValue}>
          {children}
        </WorkoutTimerContext.Provider>
      </SelfCareContext.Provider>
    </PomodoroContext.Provider>
  );
}

function required<T>(value: T | undefined): T {
  if (!value) throw new Error('useTimerContext must be used within a TimerProvider');
  return value;
}

export const usePomodoro = () => required(useContext(PomodoroContext));
export const useSelfCareTimer = () => required(useContext(SelfCareContext));
export const useWorkoutTimer = () => required(useContext(WorkoutTimerContext));

/** Compatível com o uso antigo; prefira os hooks específicos para não redesenhar a tela a cada segundo. */
export const useTimerContext = (): TimerContextType => ({
  ...usePomodoro(),
  ...useSelfCareTimer(),
  ...useWorkoutTimer(),
});
