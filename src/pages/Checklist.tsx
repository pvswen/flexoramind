import { useAppContext, DayData } from '../context/AppContext';
import { useTimerContext } from '../context/TimerContext';
import { useSoundContext } from '../context/SoundContext';
import { MODULES, TOTAL_TASKS } from '../constants';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from '../components/CardGlow';
import React, { useState, useRef, useMemo } from 'react';
import { Maximize2, X, Info, Play, Pause, RotateCcw, Sparkles, Zap, Trophy, Flame, BicepsFlexed, Lightbulb, Star, CheckCircle2, Quote, Target, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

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
  const [activeModuleIdx, setActiveModuleIdx] = useState(0);
  const [selectedTask, setSelectedTask] = useState<{ name: string; idx: number } | null>(null);
  const [isImmersive, setIsImmersive] = useState(false);
  const pomodoroRef = useRef<HTMLDivElement>(null);

  const today = useMemo(() => new Date(), []);
  const daysInMonth = useMemo(() => new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate(), [today]);
  const startDate = useMemo(() => new Date(state.startDate ? state.startDate + 'T00:00:00' : today.toISOString()), [state.startDate, today]);
  const currentDay = useMemo(() => {
    const diffTime = Math.abs(today.getTime() - startDate.getTime());
    return Math.min(daysInMonth, Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1);
  }, [today, startDate, daysInMonth]);

  const dayKey = useMemo(() => String(currentDay), [currentDay]);
  const dayData = useMemo(() => (state.days[dayKey] as DayData) || { tasks: new Array(TOTAL_TASKS).fill(false), completed: false }, [state.days, dayKey]);
  const doneCount = useMemo(() => dayData.tasks.filter(Boolean).length, [dayData.tasks]);
  const pct = useMemo(() => TOTAL_TASKS > 0 ? Math.round((doneCount / TOTAL_TASKS) * 100) : 0, [doneCount]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleToggle = (idx: number) => {
    const wasDone = dayData.tasks[idx];
    toggleTask(currentDay, idx);
    if (!wasDone) {
      playSound('SUCCESS');
      awardXP(10, 'Tarefa concluída');
    } else {
      awardXP(-10, 'Tarefa desmarcada');
    }
  };

  const scrollToPomodoro = () => {
    if (pomodoroRef.current) pomodoroRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const activeModule = useMemo(() => MODULES[activeModuleIdx] || MODULES[0], [activeModuleIdx]);
  const startIdx = useMemo(() => MODULES.slice(0, activeModuleIdx).reduce((acc, mod) => acc + mod.tasks.length, 0), [activeModuleIdx]);
  const modTasks = useMemo(() => dayData.tasks.slice(startIdx, startIdx + activeModule.tasks.length), [dayData.tasks, startIdx, activeModule.tasks.length]);
  const modDone = useMemo(() => modTasks.filter(Boolean).length, [modTasks]);
  const modPct = useMemo(() => activeModule.tasks.length > 0 ? Math.round((modDone / activeModule.tasks.length) * 100) : 0, [modDone, activeModule.tasks.length]);

  const statusLabel = pct === 100
    ? <span className="flex items-center gap-1">Dia completo! <Trophy size={10} className="inline text-gd" /></span>
    : pct > 50
      ? <span className="flex items-center gap-1">Metade do caminho! <Flame size={10} className="inline text-[#3A86FF]" /></span>
      : <span className="flex items-center gap-1">Vamos começar! <BicepsFlexed size={10} className="inline text-gd" /></span>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.15 }}
      className={cn(
        'phys-page flex flex-col w-full max-w-full',
        !isImmersive && 'h-full overflow-hidden',
        isImmersive && 'fixed inset-0 z-[100] bg-sb p-3 sm:p-6 overflow-y-auto md:p-12 transition-all duration-500 space-y-4 sm:space-y-6'
      )}
    >
      {/* Immersive close */}
      {isImmersive && (
        <button
          onClick={() => { playSound('UI'); setIsImmersive(false); }}
          className="absolute top-4 right-4 sm:top-6 sm:right-6 text-white/60 hover:text-white transition-all"
        >
          <X size={28} />
        </button>
      )}

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      {!isEmbedded && (
        <div className="flex flex-col gap-4 sm:gap-6 pt-2 sm:pt-4 mb-4">

          {/* Progress pill - NOW FULL WIDTH FOR BETTER VISUAL HIERARCHY */}
          {!isImmersive && (
            <div className={cn(glassCardClass, 'relative overflow-hidden flex flex-col gap-3 p-5 rounded-3xl w-full border-gd/10')}>
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-gd to-gl" />
              <CardGlow />
              <div className="relative z-10 flex flex-col w-full">
                <div className="flex justify-between items-end mb-2.5">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] font-black text-gd uppercase tracking-[3px] flex items-center gap-1.5">
                      Dashboard Diário
                    </span>
                    <h4 className="text-sm font-black text-dk dark:text-white leading-none mt-1">Sua Consistência</h4>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-serif font-black text-gd leading-none">{pct}%</span>
                    <span className="text-[9px] font-bold text-gr dark:text-white/40 uppercase">Concluído</span>
                  </div>
                </div>
                
                <div className="w-full h-3 bg-black/8 dark:bg-white/8 rounded-full overflow-hidden mb-2 shadow-inner">
                  <div
                    className="h-full rounded-full transition-all duration-1000 bg-gradient-to-r from-gd to-gl relative overflow-hidden"
                    style={{ width: `${pct}%` }}
                  >
                    <div className="absolute top-0 right-0 bottom-0 w-8 bg-white/30 blur-[4px] -skew-x-12 animate-[shimmer_2s_infinite]" />
                  </div>
                </div>
                
                <div className="flex justify-between items-center px-1">
                  <span className="text-[10px] text-gr dark:text-white/50 font-semibold">{statusLabel}</span>
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-black/5 dark:bg-white/5 rounded-full border border-black/5 dark:border-white/10">
                    <CheckCircle2 size={10} className="text-gd" />
                    <span className="text-[10px] font-black text-dk dark:text-white">{doneCount} de {TOTAL_TASKS}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Module Tabs ─────────────────────────────────────────────────────── */}
      {/* ── Module Tabs ─────────────────────────────────────────────────────── */}
      <div className="relative mb-6 sm:mb-8 mt-2 -mx-4 px-4 sm:-mx-0 sm:px-0">
        <div className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-4 pt-1 no-scrollbar sm:flex-wrap lg:flex-nowrap">
          {MODULES.map((m, i) => (
            <button
              key={m.id}
              onClick={() => { playSound('UI'); setActiveModuleIdx(i); }}
              className={cn(
                'relative px-5 sm:px-4 py-3 rounded-2xl text-[10px] sm:text-xs font-black whitespace-nowrap transition-all border flex items-center justify-center gap-2 shrink-0 group',
                activeModuleIdx === i
                  ? 'bg-gd text-white border-white/30 shadow-xl shadow-gd/30 -translate-y-0.5 scale-[1.03] ring-1 ring-white/10'
                  : isImmersive
                    ? 'bg-white/5 border-white/25 text-white/50 hover:bg-white/10 hover:border-white/40'
                    : 'bg-white/5 dark:bg-white/3 border-white/15 text-gr dark:text-white/50 hover:border-gd/40 hover:bg-white/10 shadow-sm'
              )}
            >
              {activeModuleIdx === i && (
                <div className="absolute inset-0 bg-gradient-to-r from-white/15 to-transparent pointer-events-none" />
              )}
              <span className={cn('text-base sm:text-lg transition-transform group-hover:scale-110 duration-300', activeModuleIdx === i ? 'scale-110' : '')}>{m.icon}</span>
              <span className="relative z-10">{m.title}</span>
            </button>
          ))}
        </div>
        {/* Edge fade gradient for horizontal scroll visibility */}
        <div className="absolute right-0 top-0 bottom-4 w-12 bg-gradient-to-l from-sb/20 to-transparent pointer-events-none hidden sm:hidden" />
      </div>

      {/* ── Main Grid ───────────────────────────────────────────────────────── */}
      <div className={cn(
        'w-full max-w-full overflow-hidden',
        !isImmersive && 'flex-1 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 sm:gap-8',
        isImmersive && 'grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 sm:gap-8 pb-10'
      )}>

        {/* ── Task List ─────────────────────────────────────────────────── */}
        <div className={cn(glassCardClass, 'relative overflow-hidden w-full', isImmersive && 'bg-sb border-white/10')}>
          {/* Top accent stripe */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-gd to-gl opacity-80" />
          <CardGlow />
          <div className="relative z-10 p-4 sm:p-5">

            {/* Module header */}
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-lg shadow-sm text-white shrink-0" style={{ backgroundColor: activeModule.color }}>
                  {activeModule.icon}
                </div>
                <div>
                  <h3 className={cn('text-sm font-black', isImmersive ? 'text-white' : 'text-dk dark:text-white')}>{activeModule.title}</h3>
                  <p className={cn('text-[10px] font-medium', isImmersive ? 'text-white/40' : 'text-gr dark:text-white/50')}>
                    {modDone} de {activeModule.tasks.length} tarefas
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black px-3 py-1.5 rounded-full text-gd bg-gd/10 border border-gd/20">
                  {modPct}%
                </span>
                {!isImmersive && (
                  <button
                    onClick={() => { playSound('UI'); setIsImmersive(true); }}
                    className="p-2 rounded-xl transition-all bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-gr dark:text-white/50 hover:text-gd"
                    title="Modo Imersivo"
                  >
                    <Maximize2 size={14} />
                  </button>
                )}
              </div>
            </div>

            {/* Progress bar */}
            <div className="mb-5">
              <div className="h-2 bg-black/5 dark:bg-white/8 rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-700 bg-gradient-to-r from-gd to-gl" style={{ width: `${modPct}%` }} />
              </div>
            </div>

            {/* Tasks */}
            <div className={cn('space-y-2', !isImmersive && 'flex-1 overflow-y-auto')}>
              {activeModule.tasks.map((taskObj, ti) => {
                const globalIdx = startIdx + ti;
                const isDone = dayData.tasks[globalIdx];
                return (
                  <div
                    key={ti}
                    className={cn(
                      'flex items-center gap-3 p-3 sm:p-4 rounded-3xl cursor-pointer transition-all border group relative overflow-hidden',
                      isDone
                        ? isImmersive ? 'bg-gd/20 border-gd/30' : 'bg-gd/8 dark:bg-gd/15 border-gd/25'
                        : isImmersive ? 'bg-white/5 border-white/20 hover:bg-white/10' : 'bg-black/3 dark:bg-white/3 border-white/15 hover:border-gd/20 hover:bg-white'
                    )}
                    onClick={() => {
                      playSound('UI');
                      if (taskObj.actionTab && setActiveTab) setActiveTab(taskObj.actionTab);
                      else handleToggle(globalIdx);
                    }}
                  >
                    {/* Checkbox */}
                    <div className={cn(
                      'w-5 h-5 sm:w-6 sm:h-6 border-2 rounded-lg flex items-center justify-center shrink-0 transition-all',
                      isDone ? 'bg-gd border-gd' : isImmersive ? 'border-white/20' : 'border-black/15 dark:border-white/20'
                    )}>
                      {isDone && <CheckCircle2 size={13} className="text-white" />}
                    </div>

                    {/* Label */}
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span className="text-lg shrink-0">{taskObj.icon}</span>
                      <span className={cn(
                        'text-[12px] font-medium leading-tight truncate',
                        isDone
                          ? 'line-through opacity-40 text-dk dark:text-white'
                          : isImmersive ? 'text-white' : 'text-dk dark:text-white'
                      )}>
                        {taskObj.text}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={(e) => { e.stopPropagation(); playSound('UI'); setSelectedTask({ name: taskObj.text, idx: globalIdx }); }}
                        className={cn(
                          'p-1.5 rounded-xl transition-all opacity-0 group-hover:opacity-100',
                          isImmersive ? 'bg-white/10 text-white/60 hover:text-white' : 'bg-black/5 dark:bg-white/8 text-gr hover:text-gd'
                        )}
                      >
                        <Info size={13} />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); updatePomodoro({ running: true, time: 25 * 60, phase: 'focus', taskName: taskObj.text }); scrollToPomodoro(); }}
                        className="p-1.5 rounded-xl bg-gd/15 border border-gd/20 text-gd hover:bg-gd hover:text-white transition-all"
                      >
                        <Play size={13} fill="currentColor" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Sidebar ───────────────────────────────────────────────────────── */}
        <div className="space-y-4 min-w-0 w-full overflow-x-hidden">

          {/* Pomodoro */}
          <div id="pomodoro-timer-card" ref={pomodoroRef} className={cn(glassCardClass, 'relative overflow-hidden w-full flex flex-col items-center', isImmersive ? 'bg-sb border-white/10 text-white' : '')}>
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-gd to-gl opacity-70" />
            <CardGlow />
            <div className="relative z-10 w-full flex flex-col items-center p-4 sm:p-5">

              {/* Header */}
              <div className="w-full flex items-center justify-between mb-5">
                <div className="flex items-center gap-2 text-[10px] font-black tracking-[2.5px] uppercase text-gd bg-gd/10 px-3 py-1.5 rounded-full border border-gd/20">
                  <Zap size={11} className="text-gd" />
                  <span>Modo Foco</span>
                </div>
                {pomodoro.running && (
                  <span className="flex h-2.5 w-2.5 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
                  </span>
                )}
              </div>

              {/* SVG ring timer */}
              <div className="relative w-44 h-44 sm:w-52 sm:h-52 mb-5 flex items-center justify-center">
                <svg width="100%" height="100%" viewBox="0 0 200 200" className="-rotate-90 absolute inset-0">
                  <defs>
                    <linearGradient id="pomodoroGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="var(--theme-gd)" />
                      <stop offset="100%" stopColor="var(--theme-gl)" />
                    </linearGradient>
                  </defs>
                  <circle className={cn('stroke-black/5 dark:stroke-white/5', isImmersive && 'stroke-white/5')} cx="100" cy="100" r="92" fill="none" strokeWidth="6" />
                  <circle
                    className="transition-all duration-500"
                    cx="100" cy="100" r="92" fill="none" strokeWidth="8"
                    stroke="url(#pomodoroGrad)"
                    strokeDasharray={2 * Math.PI * 92}
                    strokeDashoffset={2 * Math.PI * 92 * (1 - pomodoro.time / (pomodoro.phase === 'focus' ? 25 * 60 : 5 * 60))}
                    strokeLinecap="round"
                    style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.15))' }}
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <div className="font-black tabular-nums tracking-tighter text-4xl sm:text-[48px] leading-none text-dk dark:text-white">{formatTime(pomodoro.time)}</div>
                  <div className="text-[9px] font-black tracking-[2.5px] mt-2 text-gd uppercase px-3 py-1 bg-gd/10 rounded-full border border-gd/15">
                    {pomodoro.phase === 'focus' ? 'FOCO ATIVO' : 'PAUSA'}
                  </div>
                </div>
              </div>

              {/* Current task */}
              <div className="w-full bg-black/3 dark:bg-white/5 p-3.5 rounded-2xl mb-4 flex items-center gap-3 border border-black/5 dark:border-white/8">
                <div className="w-8 h-8 rounded-xl bg-gd/10 border border-gd/15 flex items-center justify-center shrink-0">
                  <Lightbulb size={14} className="text-gd" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[9px] uppercase tracking-widest font-bold text-gr dark:text-white/40">Concentrando em</p>
                  <p className="text-xs font-black truncate text-dk dark:text-white">{pomodoro.taskName || 'Nenhuma tarefa'}</p>
                </div>
              </div>

              {/* Controls */}
              <div className="flex gap-2.5 w-full">
                <button
                  onClick={() => { playSound('UI'); updatePomodoro({ running: !pomodoro.running }); }}
                  className="flex-[3] text-white py-3.5 rounded-2xl font-black text-sm transition-all shadow-lg shadow-gd/20 flex items-center justify-center gap-2 bg-gd hover:opacity-90 hover:-translate-y-0.5 active:scale-95"
                >
                  {pomodoro.running ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
                  {pomodoro.running ? 'Pausar' : 'Iniciar'}
                </button>
                <button
                  onClick={() => { playSound('UI'); updatePomodoro({ running: false, time: pomodoro.phase === 'focus' ? 25 * 60 : 5 * 60 }); }}
                  className={cn('flex-1 p-3.5 rounded-2xl transition-all flex items-center justify-center active:scale-95', isImmersive ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-black/5 dark:bg-white/5 border border-black/8 dark:border-white/10 hover:bg-black/10 dark:hover:bg-white/10 text-dk dark:text-white')}
                  title="Reiniciar"
                >
                  <RotateCcw size={18} />
                </button>
              </div>
            </div>
          </div>

          {/* Resumo do Dia */}
          {!isImmersive && (
            <div className={cn(glassCardClass, 'relative overflow-hidden w-full')}>
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-gd to-gl opacity-60" />
              <CardGlow />
              <div className="relative z-10 p-4 sm:p-5">
                <div className="text-[10px] font-bold tracking-[2.5px] uppercase mb-4 flex items-center gap-2 text-gd">
                  <Sparkles size={12} /> ✦ Resumo do Dia
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-black/3 dark:bg-white/3 border border-black/5 dark:border-white/8">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-xl bg-gd/10 flex items-center justify-center">
                        <CheckCircle2 size={13} className="text-gd" />
                      </div>
                      <span className="text-xs font-black text-dk dark:text-white/80 uppercase tracking-wide">Concluídas</span>
                    </div>
                    <span className="text-sm font-black text-dk dark:text-white">{doneCount} / {TOTAL_TASKS}</span>
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-black/3 dark:bg-white/3 border border-black/5 dark:border-white/8">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-xl bg-gd/10 flex items-center justify-center">
                        <Trophy size={13} className="text-gd" />
                      </div>
                      <span className="text-[10px] font-black text-dk dark:text-white/80 uppercase tracking-wide">
                        XP de Força
                      </span>
                    </div>
                    <span className="text-sm font-black text-gd flex items-center gap-1">
                      +{doneCount * 10} <Zap size={13} fill="currentColor" />
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-black/5 dark:border-white/5">
                  <p className="text-[11px] flex gap-2 items-start text-gr dark:text-white/50 italic leading-relaxed font-medium">
                    <Quote size={13} className="text-gd shrink-0 mt-0.5 opacity-40" />
                    "A constância e o sucesso nada mais são que a soma de pequenos esforços repetidos dia após dia."
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Task Details Modal ─────────────────────────────────────────────── */}
      <AnimatePresence>
        {selectedTask && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              className="relative bg-dk dark:bg-sb rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-white/10"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-gd to-gl" />

              {/* Modal header */}
              <div className="p-5 flex justify-between items-center border-b border-black/5 dark:border-white/8">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-gd/10 border border-gd/20 flex items-center justify-center">
                    <Lightbulb size={15} className="text-gd" />
                  </div>
                  <h3 className="text-sm font-black text-dk dark:text-white">Detalhes da Tarefa</h3>
                </div>
                <button onClick={() => { playSound('UI'); setSelectedTask(null); }} className="p-2 rounded-xl bg-black/5 dark:bg-white/5 text-gr hover:text-dk dark:hover:text-white transition-all">
                  <X size={18} />
                </button>
              </div>

              {/* Modal body */}
              <div className="p-5 space-y-4">
                <div className="p-4 bg-black/3 dark:bg-white/3 rounded-2xl border border-black/5 dark:border-white/8">
                  <h4 className="text-sm font-black text-dk dark:text-white mb-1.5">{selectedTask.name}</h4>
                  <p className="text-[11px] text-gr dark:text-white/60 leading-relaxed">
                    Esta tarefa é fundamental para construir o hábito de {activeModule.title.toLowerCase()}.
                    Tente realizá-la com atenção plena e foco total.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-black/3 dark:bg-white/3 border border-black/5 dark:border-white/8">
                    <div className="text-[9px] font-black text-gd uppercase tracking-[2px] mb-2">Recompensa</div>
                    <div className="text-base font-black text-gd flex items-center gap-1.5">10 XP <Zap size={15} fill="currentColor" /></div>
                  </div>
                  <div className="p-4 rounded-2xl bg-black/3 dark:bg-white/3 border border-black/5 dark:border-white/8">
                    <div className="text-[9px] font-black text-gd uppercase tracking-[2px] mb-2">Dificuldade</div>
                    <div className="text-base font-black text-dk dark:text-white flex items-center gap-1.5">Média <Star size={15} className="text-yellow-400" /></div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h5 className="text-[10px] font-black text-dk dark:text-white uppercase tracking-wider">Como realizar:</h5>
                  {[
                    'Prepare o ambiente para evitar distrações.',
                    'Use o Pomodoro (25 min) se for uma tarefa longa.',
                    'Ao finalizar, marque no checklist para ganhar XP.',
                  ].map((step, i) => (
                    <div key={i} className="flex gap-3 items-start">
                      <span className="text-gd font-black text-xs shrink-0">{i + 1}.</span>
                      <span className="text-xs text-gr dark:text-white/60 leading-relaxed">{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Modal footer */}
              <div className="p-5 bg-black/3 dark:bg-white/3 border-t border-black/5 dark:border-white/8 flex gap-3">
                <button
                  onClick={() => { playSound('UI'); handleToggle(selectedTask.idx); setSelectedTask(null); }}
                  className="flex-1 bg-gd text-white py-3 rounded-2xl font-black text-xs shadow-lg shadow-gd/20 hover:opacity-90 hover:scale-[1.01] transition-all"
                >
                  {dayData.tasks[selectedTask.idx] ? 'Desmarcar' : 'Concluir Agora'}
                </button>
                <button
                  onClick={() => { playSound('UI'); updatePomodoro({ running: true, time: 25 * 60, phase: 'focus', taskName: selectedTask.name }); setSelectedTask(null); scrollToPomodoro(); }}
                  className="flex-1 bg-black/5 dark:bg-white/5 border border-gd/30 text-gd py-3 rounded-2xl font-black text-xs hover:bg-gd/10 transition-all"
                >
                  Iniciar Foco
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
});
