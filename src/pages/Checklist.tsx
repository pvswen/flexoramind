import React, { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { pageTransition } from '../lib/motion';
import {
  ArrowUpRight,
  CheckCircle2,
  Circle,
  Clock3,
  Flame,
  Info,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  TimerReset,
  X,
  Zap,
} from 'lucide-react';
import { useAppContext, DayData } from '../context/AppContext';
import { useTimerContext } from '../context/TimerContext';
import { useSoundContext } from '../context/SoundContext';
import { MODULES, TOTAL_TASKS } from '../constants';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from '../components/CardGlow';
import { triggerHaptic } from '../utils/haptic';
import { getJourneyDay } from '../utils/journey';
import { calculateStreak, calculateTaskProgress } from '../utils/gamification';

type RoutineTask = {
  text: string;
  icon: React.ReactNode;
  actionTab?: string;
};

type RoutineModule = {
  id: string;
  title: string;
  color: string;
  icon: React.ReactNode;
  tasks: RoutineTask[];
};

type SelectedTask = {
  idx: number;
  text: string;
  moduleTitle: string;
  actionTab?: string;
};

const ROUTINE_MODULES = MODULES as RoutineModule[];

const FOCUS_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

export const Checklist = React.memo(function Checklist({
  setActiveTab,
  isEmbedded = false,
}: {
  setActiveTab?: (tab: string) => void;
  isEmbedded?: boolean;
}) {
  const { state, toggleTask, awardXP } = useAppContext();
  const { pomodoro, updatePomodoro } = useTimerContext();
  const { playSound } = useSoundContext();

  const focusCardRef = useRef<HTMLDivElement>(null);
  const [activeModuleIdx, setActiveModuleIdx] = useState(0);
  const [selectedTask, setSelectedTask] = useState<SelectedTask | null>(null);
  const [statusFilter, setStatusFilter] = useState<'todas' | 'pendentes' | 'feitas'>('todas');

  const currentDay = useMemo(() => getJourneyDay(state.startDate), [state.startDate]);

  const dayKey = String(currentDay);
  const dayData = useMemo(
    () => (state.days[dayKey] as DayData) || { tasks: new Array(TOTAL_TASKS).fill(false), completed: false },
    [state.days, dayKey]
  );

  const doneCount = useMemo(() => dayData.tasks.filter(Boolean).length, [dayData.tasks]);
  const pct = useMemo(() => calculateTaskProgress(dayData.tasks), [dayData.tasks]);

  const streak = useMemo(() => calculateStreak(state.days, currentDay), [currentDay, state.days]);

  const activeModule = ROUTINE_MODULES[activeModuleIdx] || ROUTINE_MODULES[0];

  const activeModuleStart = useMemo(
    () => ROUTINE_MODULES.slice(0, activeModuleIdx).reduce((sum, item) => sum + item.tasks.length, 0),
    [activeModuleIdx]
  );

  const activeModuleDone = useMemo(() => {
    const tasks = dayData.tasks.slice(activeModuleStart, activeModuleStart + activeModule.tasks.length);
    return tasks.filter(Boolean).length;
  }, [dayData.tasks, activeModuleStart, activeModule.tasks.length]);

  const activeModulePct = useMemo(
    () => (activeModule.tasks.length ? Math.round((activeModuleDone / activeModule.tasks.length) * 100) : 0),
    [activeModuleDone, activeModule.tasks.length]
  );

  const moduleBreakdown = useMemo(() => {
    let cursor = 0;
    return ROUTINE_MODULES.map((moduleItem) => {
      const localTasks = dayData.tasks.slice(cursor, cursor + moduleItem.tasks.length);
      const done = localTasks.filter(Boolean).length;
      cursor += moduleItem.tasks.length;
      return {
        id: moduleItem.id,
        title: moduleItem.title,
        done,
        total: moduleItem.tasks.length,
        pct: moduleItem.tasks.length ? Math.round((done / moduleItem.tasks.length) * 100) : 0,
      };
    });
  }, [dayData.tasks]);

  const focusDuration = pomodoro.phase === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS;
  const safePomodoroTime = Math.max(0, Math.min(pomodoro.time, focusDuration));
  const progress = ((focusDuration - safePomodoroTime) / focusDuration) * 100;

  const timerText = useMemo(() => {
    const m = Math.floor(safePomodoroTime / 60);
    const s = safePomodoroTime % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }, [safePomodoroTime]);

  const statusLabel = pct === 100
    ? 'Rotina concluída com sucesso'
    : pct >= 65
      ? 'Dia muito consistente'
      : pct >= 35
        ? 'Bom ritmo até aqui'
        : 'Hora de ganhar tração';

  const handleToggle = (idx: number) => {
    const wasDone = Boolean(dayData.tasks[idx]);
    toggleTask(currentDay, idx);
    if (wasDone) {
      triggerHaptic('light');
      playSound('UI');
      awardXP(-10, 'Tarefa desmarcada');
      return;
    }
    triggerHaptic('light');
    playSound('SUCCESS');
    awardXP(10, 'Tarefa concluída');
  };

  const handleStartFocus = (taskName: string) => {
    updatePomodoro({ running: true, phase: 'focus', time: FOCUS_SECONDS, taskName });
    focusCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleTaskNavigate = (actionTab?: string) => {
    if (!actionTab || !setActiveTab) return;
    playSound('UI');
    setActiveTab(actionTab);
  };

  const handleResetPomodoro = () => {
    updatePomodoro({ running: false, time: focusDuration });
  };

  const handleSwapPhase = () => {
    const nextPhase = pomodoro.phase === 'focus' ? 'break' : 'focus';
    updatePomodoro({
      running: false,
      phase: nextPhase,
      time: nextPhase === 'focus' ? FOCUS_SECONDS : BREAK_SECONDS,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={pageTransition}
      className={cn('phys-page', !isEmbedded && 'app-page-spacing app-page-stack')}
    >
      {/* Banner Pomodoro Ativo — Fase 2.4 */}
      <AnimatePresence>
        {pomodoro.running && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="flex items-center gap-3 rounded-2xl border border-gd/30 bg-gd/10 px-4 py-3"
          >
            <div className="relative shrink-0">
              <div className="w-2.5 h-2.5 rounded-full bg-gd animate-pulse" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gd">Foco ativo — {timerText}</p>
              <p className="text-[11px] text-gr dark:text-white/60 truncate">{pomodoro.taskName || 'Pomodoro em andamento'}</p>
            </div>
            <button
              type="button"
              onClick={() => updatePomodoro({ running: !pomodoro.running })}
              className="shrink-0 rounded-xl border border-gd/25 bg-gd/10 px-3 py-1.5 text-[11px] font-black text-gd hover:bg-gd/20 transition-colors select-none active:scale-95"
            >
              {pomodoro.running ? 'Pausar' : 'Retomar'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <section className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-6')}>
        <CardGlow />
        <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-gd to-gm opacity-75" />
        <div className="absolute inset-0 pointer-events-none bg-linear-to-br from-gd/10 via-transparent to-gl/10" />

        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-gd/20 bg-gd/10 px-3 py-1 text-[10px] uppercase tracking-[0.18em] font-black text-gd">
                <Sparkles size={11} />
                Rotina do Dia
              </p>
              <h2 className="mt-1 font-serif text-xl sm:text-2xl font-black text-dk dark:text-white">Painel de consistência</h2>
            </div>
            <div className="rounded-2xl border border-gd/25 bg-gd/10 px-3 py-2 text-right">
              <p className="text-[10px] uppercase tracking-[0.14em] font-black text-gd">Concluído</p>
              <p className="text-2xl font-black text-dk dark:text-white leading-none">{pct}%</p>
            </div>
          </div>

          {/* Barra de Energia do Dia — Fase 2.1 */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-[0.16em] text-gr dark:text-white/50">Energia do dia</span>
              <span className={cn(
                'text-[10px] font-black',
                pct === 100 ? 'text-gd' : pct >= 67 ? 'text-emerald-400' : pct >= 34 ? 'text-yellow-400' : 'text-orange-400'
              )}>
                {pct === 100 ? '🎉 Rotina completa!' : pct >= 67 ? '⚡ Quase lá!' : pct >= 34 ? '🔥 Bom ritmo!' : '💪 Começando...'}
              </span>
            </div>
            <div className="h-3.5 rounded-full bg-black/8 dark:bg-white/10 overflow-hidden relative">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
                className={cn(
                  'h-full rounded-full transition-colors',
                  pct === 100
                    ? 'bg-linear-to-r from-gd via-gm to-gl'
                    : pct >= 67
                      ? 'bg-linear-to-r from-emerald-500 to-gd'
                      : pct >= 34
                        ? 'bg-linear-to-r from-yellow-400 to-gd'
                        : 'bg-linear-to-r from-orange-400 to-gd/70'
                )}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-black/4 dark:bg-white/5 p-3">
              <p className="text-[9px] uppercase tracking-[0.14em] font-black text-gr dark:text-white/50">Tarefas feitas</p>
              <p className="mt-1 text-lg font-black text-dk dark:text-white">{doneCount}/{TOTAL_TASKS}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/4 dark:bg-white/5 p-3">
              <p className="text-[9px] uppercase tracking-[0.14em] font-black text-gr dark:text-white/50">Sequência</p>
              <p className="mt-1 flex items-center gap-1 text-lg font-black text-dk dark:text-white">
                {streak}
                <Flame size={14} className="text-gd" />
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/4 dark:bg-white/5 p-3">
              <p className="text-[9px] uppercase tracking-[0.14em] font-black text-gr dark:text-white/50">Módulo ativo</p>
              <p className="mt-1 text-sm font-black text-dk dark:text-white line-clamp-1">{activeModule.title}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/4 dark:bg-white/5 p-3">
              <p className="text-[9px] uppercase tracking-[0.14em] font-black text-gr dark:text-white/50">Status</p>
              <p className="mt-1 text-sm font-black text-gd line-clamp-2">{statusLabel}</p>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          {ROUTINE_MODULES.map((moduleItem, idx) => {
            const isActive = idx === activeModuleIdx;
            const itemBreakdown = moduleBreakdown.find((item) => item.id === moduleItem.id);
            return (
              <button
                key={moduleItem.id}
                type="button"
                onClick={() => {
                  playSound('UI');
                  setActiveModuleIdx(idx);
                }}
                className={cn(
                  'min-w-0 rounded-2xl border px-3 py-3 text-left transition-all sm:min-w-[150px] sm:shrink-0 sm:px-4',
                  isActive
                    ? 'border-gd/45 bg-gd/12 shadow-[0_12px_24px_rgba(37,99,235,0.2)]'
                    : 'border-white/10 bg-black/3 dark:bg-white/4 hover:border-gd/25'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base" style={{ color: moduleItem.color }}>{moduleItem.icon}</span>
                  <span className={cn('text-[10px] font-black', isActive ? 'text-gd' : 'text-gr dark:text-white/50')}>
                    {itemBreakdown?.pct ?? 0}%
                  </span>
                </div>
                <p className={cn('mt-1 text-xs font-black', isActive ? 'text-dk dark:text-white' : 'text-gr dark:text-white/70')}>
                  {moduleItem.title}
                </p>
                <p className="text-[10px] text-gr dark:text-white/45 mt-0.5">
                  {itemBreakdown?.done ?? 0}/{itemBreakdown?.total ?? moduleItem.tasks.length}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_330px]">
        <div className={cn(glassCardClass, 'relative overflow-hidden')}>
          <div className="absolute top-0 left-0 right-0 h-1 bg-linear-to-r from-gd to-gl" />
          <CardGlow />

          <div className="relative z-10 p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="h-10 w-10 shrink-0 rounded-2xl flex items-center justify-center text-white"
                  style={{ backgroundColor: activeModule.color }}
                >
                  {activeModule.icon}
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-black text-dk dark:text-white line-clamp-1">{activeModule.title}</h3>
                  <p className="text-[11px] text-gr dark:text-white/50">{activeModuleDone} de {activeModule.tasks.length} tarefas concluídas</p>
                </div>
              </div>

              <span className="shrink-0 rounded-full border border-gd/25 bg-gd/12 px-3 py-1 text-[10px] font-black text-gd">
                {activeModulePct}%
              </span>
            </div>

            <div className="mb-4 h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-linear-to-r from-gd to-gl transition-all duration-700"
                style={{ width: `${activeModulePct}%` }}
              />
            </div>

            {/* Filtros rápidos em pílulas */}
            <div className="mb-3.5 flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {([
                { id: 'todas', label: 'Todas', count: activeModule.tasks.length },
                { id: 'pendentes', label: 'Pendentes', count: activeModule.tasks.length - activeModuleDone },
                { id: 'feitas', label: 'Concluídas', count: activeModuleDone },
              ] as const).map((tab) => {
                const active = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic('light');
                      playSound('UI');
                      setStatusFilter(tab.id);
                    }}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] font-black transition-all shrink-0 select-none active:scale-95',
                      active
                        ? 'bg-gd text-white shadow-xs'
                        : 'border border-white/10 bg-black/4 dark:bg-white/5 text-gr dark:text-white/60 hover:border-gd/25'
                    )}
                  >
                    <span>{tab.label}</span>
                    <span className={cn(
                      'rounded-full px-1.5 py-0.2 text-[9px] font-bold',
                      active ? 'bg-white/20 text-white' : 'bg-black/8 dark:bg-white/10 text-gr dark:text-white/60'
                    )}>
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5">
              {activeModule.tasks
                .map((task, taskIndex) => {
                  const globalIdx = activeModuleStart + taskIndex;
                  const done = Boolean(dayData.tasks[globalIdx]);
                  return { task, taskIndex, globalIdx, done };
                })
                .filter(({ done }) => {
                  if (statusFilter === 'pendentes') return !done;
                  if (statusFilter === 'feitas') return done;
                  return true;
                })
                .map(({ task, taskIndex, globalIdx, done }) => {
                  return (
                  <article
                    key={`${activeModule.id}-${taskIndex}`}
                    className={cn(
                      'group rounded-2xl border p-3 sm:p-3.5 transition-all',
                      done
                        ? 'border-gd/30 bg-gd/10'
                        : 'border-white/10 bg-black/3 dark:bg-white/4 hover:border-gd/20'
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleToggle(globalIdx)}
                        className="shrink-0"
                        aria-label={done ? 'Desmarcar tarefa' : 'Concluir tarefa'}
                      >
                        {done ? (
                          <CheckCircle2 size={20} className="text-gd" />
                        ) : (
                          <Circle size={20} className="text-gr dark:text-white/45" />
                        )}
                      </button>

                      <div className="min-w-0 flex-1">
                        <p className={cn(
                          'text-[13px] leading-tight',
                          done
                            ? 'line-through text-gr dark:text-white/45'
                            : 'font-semibold text-dk dark:text-white'
                        )}>
                          {task.text}
                        </p>
                        {task.actionTab ? (
                          <p className="mt-1 text-[10px] uppercase tracking-[0.12em] font-bold text-gd/75">Atalho disponível</p>
                        ) : null}
                      </div>

                      <div className="shrink-0 flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setSelectedTask({ idx: globalIdx, text: task.text, moduleTitle: activeModule.title, actionTab: task.actionTab })}
                          className="rounded-lg border border-white/12 bg-black/6 dark:bg-white/8 p-1.5 text-gr hover:text-gd transition-colors"
                          aria-label="Detalhes da tarefa"
                        >
                          <Info size={13} />
                        </button>

                        {task.actionTab ? (
                          <button
                            type="button"
                            onClick={() => handleTaskNavigate(task.actionTab)}
                            className="rounded-lg border border-gd/25 bg-gd/10 p-1.5 text-gd hover:bg-gd hover:text-white transition-colors"
                            aria-label="Abrir tela relacionada"
                          >
                            <ArrowUpRight size={13} />
                          </button>
                        ) : null}

                        <button
                          type="button"
                          onClick={() => handleStartFocus(task.text)}
                          className="rounded-lg border border-gd/25 bg-gd/10 p-1.5 text-gd hover:bg-gd hover:text-white transition-colors"
                          aria-label="Iniciar foco na tarefa"
                        >
                          <Play size={13} fill="currentColor" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
              {activeModule.tasks.filter((_, taskIndex) => {
                const globalIdx = activeModuleStart + taskIndex;
                const done = Boolean(dayData.tasks[globalIdx]);
                if (statusFilter === 'pendentes') return !done;
                if (statusFilter === 'feitas') return done;
                return true;
              }).length === 0 && (
                <div className="py-8 text-center text-gr dark:text-white/50 text-xs font-semibold">
                  {statusFilter === 'pendentes' ? '🎉 Nenhuma tarefa pendente neste módulo!' : 'Nenhuma tarefa concluída neste módulo ainda.'}
                </div>
              )}
            </div>

            {/* Painel festivo ao completar módulo — Fase 2.5 */}
            <AnimatePresence>
              {activeModulePct === 100 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="mt-3 flex items-center gap-3 rounded-2xl border border-gd/30 bg-gd/10 px-4 py-3"
                >
                  <span className="text-xl">🎉</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-black text-gd">{activeModule.title} concluído!</p>
                    <p className="text-[11px] text-gr dark:text-white/55">Módulo 100% completo. Bora pro próximo!</p>
                  </div>
                  {activeModuleIdx < ROUTINE_MODULES.length - 1 && (
                    <button
                      type="button"
                      onClick={() => { playSound('UI'); setActiveModuleIdx(activeModuleIdx + 1); }}
                      className="shrink-0 rounded-xl bg-gd px-3 py-1.5 text-[11px] font-black text-white shadow-sm active:scale-95 select-none"
                    >
                      Próximo
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="space-y-5">
          <div ref={focusCardRef} className={cn(glassCardClass, 'relative overflow-hidden p-4 sm:p-5')}>
            <CardGlow />
            <div className="absolute top-0 left-0 right-0 h-1 bg-linear-to-r from-gd to-gl" />

            <div className="relative z-10">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-gd/25 bg-gd/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-gd">
                  <Zap size={11} />
                  Modo foco
                </span>
                <button
                  type="button"
                  onClick={handleSwapPhase}
                  className="rounded-lg border border-white/12 bg-black/6 dark:bg-white/8 p-1.5 text-gr hover:text-gd transition-colors"
                  title="Alternar foco/pausa"
                >
                  <TimerReset size={14} />
                </button>
              </div>

              <div className="mt-5 flex items-center justify-center">
                <div className="relative h-44 w-44">
                  <svg viewBox="0 0 180 180" className="h-full w-full -rotate-90">
                    <circle cx="90" cy="90" r="72" fill="none" stroke="rgba(148,163,184,0.18)" strokeWidth="10" />
                    <circle
                      cx="90"
                      cy="90"
                      r="72"
                      fill="none"
                      stroke="url(#routinePomodoro)"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 72}
                      strokeDashoffset={2 * Math.PI * 72 * (1 - progress / 100)}
                    />
                    <defs>
                      <linearGradient id="routinePomodoro" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="var(--theme-gd)" />
                        <stop offset="100%" stopColor="var(--theme-gl)" />
                      </linearGradient>
                    </defs>
                  </svg>

                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <p className="text-4xl font-black tabular-nums text-dk dark:text-white">{timerText}</p>
                    <p className="mt-1 text-[10px] font-black uppercase tracking-[0.12em] text-gd">
                      {pomodoro.phase === 'focus' ? 'Foco ativo' : 'Pausa'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-white/10 bg-black/4 dark:bg-white/6 p-3">
                <p className="text-[10px] uppercase tracking-[0.13em] font-black text-gr dark:text-white/50">Concentrando em</p>
                <p className="mt-1 text-sm font-bold text-dk dark:text-white line-clamp-2">{pomodoro.taskName || 'Nenhuma tarefa definida'}</p>
              </div>

              <div className="mt-4 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => updatePomodoro({ running: !pomodoro.running })}
                  className="flex-1 rounded-2xl bg-gd py-3 text-sm font-black text-white shadow-[0_14px_26px_rgba(37,99,235,0.25)] hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                >
                  {pomodoro.running ? <Pause size={15} /> : <Play size={15} fill="currentColor" />}
                  {pomodoro.running ? 'Pausar' : 'Iniciar'}
                </button>
                <button
                  type="button"
                  onClick={handleResetPomodoro}
                  className="rounded-2xl border border-white/12 bg-black/6 dark:bg-white/8 px-4 text-gr hover:text-gd transition-colors"
                  title="Reiniciar tempo"
                >
                  <RotateCcw size={16} />
                </button>
              </div>
            </div>
          </div>

          <div className={cn(glassCardClass, 'relative overflow-hidden p-4 sm:p-5')}>
            <CardGlow />
            <div className="absolute top-0 left-0 right-0 h-1 bg-linear-to-r from-gd to-gl" />

            <div className="relative z-10">
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] font-black text-gd">
                <Sparkles size={12} />
                Resumo da rotina
              </div>

              <div className="mt-4 space-y-2.5">
                {moduleBreakdown.map((item) => (
                  <div key={item.id} className="rounded-2xl border border-white/10 bg-black/4 dark:bg-white/5 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-black text-dk dark:text-white">{item.title}</p>
                      <span className="text-[10px] font-black text-gd">{item.done}/{item.total}</span>
                    </div>
                    <div className="mt-2 h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                      <div className="h-full rounded-full bg-linear-to-r from-gd to-gl" style={{ width: `${item.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-2xl border border-gd/20 bg-gd/8 p-3.5">
                <p className="flex items-start gap-2 text-[11px] leading-relaxed text-gr dark:text-white/60 italic">
                  <Target size={13} className="mt-0.5 shrink-0 text-gd" />
                  Consistência diária supera intensidade isolada. Complete o que for possível hoje e avance amanhã.
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 bg-black/4 dark:bg-white/6 px-3 py-2.5">
                <span className="text-[11px] font-black text-dk dark:text-white flex items-center gap-2">
                  <Zap size={13} className="text-gd" />
                  XP previsto hoje
                </span>
                <span className="text-sm font-black text-gd">+{doneCount * 10}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {selectedTask && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/60 dark:bg-black/70 backdrop-blur-sm p-4 flex items-center justify-center"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="w-full max-w-md rounded-3xl border border-black/10 dark:border-white/10 bg-cr dark:bg-sb shadow-2xl overflow-hidden"
            >
              <div className="h-1 bg-linear-to-r from-gd to-gl" />
              <div className="p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.14em] font-black text-gd">Detalhes da tarefa</p>
                    <h4 className="mt-1 text-sm font-black text-white">{selectedTask.moduleTitle}</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedTask(null)}
                    className="rounded-lg border border-white/12 bg-white/6 p-1.5 text-white/70 hover:text-white transition-colors"
                    aria-label="Fechar modal"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-3.5">
                  <p className="text-sm font-semibold text-white leading-relaxed">{selectedTask.text}</p>
                  <p className="mt-2 text-[11px] text-white/60 flex items-center gap-1.5">
                    <Clock3 size={12} className="text-gd" />
                    A recompensa por tarefa concluída é de 10 XP.
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => {
                      handleToggle(selectedTask.idx);
                      setSelectedTask(null);
                    }}
                    className="rounded-2xl bg-gd px-3 py-3 text-xs font-black text-white hover:opacity-90 transition-opacity"
                  >
                    {dayData.tasks[selectedTask.idx] ? 'Desmarcar tarefa' : 'Concluir agora'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      handleStartFocus(selectedTask.text);
                      setSelectedTask(null);
                    }}
                    className="rounded-2xl border border-gd/30 bg-gd/10 px-3 py-3 text-xs font-black text-gd hover:bg-gd/20 transition-colors"
                  >
                    Iniciar foco
                  </button>

                  {selectedTask.actionTab ? (
                    <button
                      type="button"
                      onClick={() => {
                        handleTaskNavigate(selectedTask.actionTab);
                        setSelectedTask(null);
                      }}
                      className="sm:col-span-2 rounded-2xl border border-white/12 bg-white/6 px-3 py-3 text-xs font-black text-white hover:bg-white/10 transition-colors"
                    >
                      Abrir tela relacionada
                    </button>
                  ) : null}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
});
