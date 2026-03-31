import { useAppContext, DayData } from '../context/AppContext';
import { useTimerContext } from '../context/TimerContext';
import { useSoundContext } from '../context/SoundContext';
import { MODULES, TOTAL_TASKS } from '../constants';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from '../components/CardGlow';
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Maximize2, X, Info, Play, Pause, RotateCcw, Sparkles, Zap, Trophy, Flame, BicepsFlexed, Lightbulb, Star, CheckCircle2, Quote } from 'lucide-react';
import { motion } from 'motion/react';

export const Checklist = React.memo(function Checklist({ 
  setActiveTab, 
  isEmbedded = false 
}: { 
  setActiveTab?: (tab: string) => void,
  isEmbedded?: boolean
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
      awardXP(10, 'Tarefa concluída', state.appMode);
    } else {
      awardXP(-10, 'Tarefa desmarcada', state.appMode);
    }
  };

  const scrollToPomodoro = () => {
    if (pomodoroRef.current) {
      pomodoroRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const activeModule = useMemo(() => MODULES[activeModuleIdx] || MODULES[0], [activeModuleIdx]);
  const startIdx = useMemo(() => MODULES.slice(0, activeModuleIdx).reduce((acc, mod) => acc + mod.tasks.length, 0), [activeModuleIdx]);
  const modTasks = useMemo(() => dayData.tasks.slice(startIdx, startIdx + activeModule.tasks.length), [dayData.tasks, startIdx, activeModule.tasks.length]);
  const modDone = useMemo(() => modTasks.filter(Boolean).length, [modTasks]);
  const modPct = useMemo(() => activeModule.tasks.length > 0 ? Math.round((modDone / activeModule.tasks.length) * 100) : 0, [modDone, activeModule.tasks.length]);



  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.15 }}
      className={cn(
        "flex flex-col w-full max-w-full",
        !isImmersive && "h-full overflow-hidden",
        isImmersive && "fixed inset-0 z-[100] bg-sb p-3 sm:p-6 overflow-y-auto md:p-12 transition-all duration-500 space-y-4 sm:space-y-6"
      )}
    >
      {isImmersive && (
        <button 
          onClick={() => { playSound('UI'); setIsImmersive(false); }}
          className="absolute top-4 right-4 sm:top-6 sm:right-6 text-white/60 hover:text-white transition-all"
        >
          <X size={28} className="sm:w-8 sm:h-8" />
        </button>
      )}

      {!isEmbedded && (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="pr-10 sm:pr-0">
          <h1 className={cn("text-[clamp(22px,3vw,28px)] font-serif font-black leading-tight tracking-tight flex items-center gap-2 sm:gap-3", isImmersive ? "text-white" : "text-dk dark:text-white")}>
            <Sparkles className="text-gd shrink-0" size={24} />
            {state.appMode === 'mental' ? 'Rotina Diária' : 'Visão Diária'}
          </h1>
          <p className="text-[11px] sm:text-xs text-gr dark:text-white/60 font-medium mt-1">Concentre-se no processo diário de sua evolução.</p>
        </div>
        {!isImmersive && (
          <div className={cn(glassCardClass, "flex flex-col justify-center gap-2 p-3 px-5 rounded-2xl w-full sm:w-auto max-w-[400px] sm:max-w-[300px] mx-auto sm:mx-0 bg-white/60 dark:bg-white/5 border border-gd/10")}>
            <CardGlow />
            <div className="relative z-10 flex flex-col w-full">
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-[10px] font-bold text-gr uppercase tracking-wider flex items-center gap-1">
                  <Sparkles size={12} className="text-gd" /> Progresso do Dia
                </span>
                <span className="text-[11px] font-black text-gd">{pct}%</span>
              </div>
              <div className="w-full h-2.5 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden shadow-inner">
                <div 
                  className="h-full rounded-full transition-all duration-1000 bg-gradient-to-r from-gd to-gl relative overflow-hidden" 
                  style={{ width: `${pct}%` }}
                >
                  <div className="absolute top-0 right-0 bottom-0 w-4 bg-white/30 blur-[2px] -skew-x-12 animate-[shimmer_2s_infinite]" />
                </div>
              </div>
              <div className="flex justify-between items-center mt-1.5">
                <span className="text-[9px] text-gr/80 dark:text-white/40 font-medium flex items-center gap-1">
                  {pct === 100 ? <span>Dia finalizado! <Trophy size={10} className="inline text-gd" /></span> : pct > 50 ? <span>Metade do caminho! <Flame size={10} className="inline text-orange-500" /></span> : <span>Vamos começar! <BicepsFlexed size={10} className="inline text-blue-500" /></span>}
                </span>
                <span className="text-[10px] font-bold text-dk dark:text-white">{doneCount} de {TOTAL_TASKS}</span>
              </div>
            </div>
          </div>
        )}
      </div>
      )}

      {/* Module Navigation - Optimized for Mobile (No Scroll) */}
      <div className="grid grid-cols-3 sm:flex sm:flex-nowrap items-center justify-start gap-2 w-full max-w-full pb-2 px-1 mt-5 sm:mt-0">
        {MODULES.map((m, i) => (
          <button
            key={m.id}
            onClick={() => {
              playSound('UI');
              setActiveModuleIdx(i);
            }}
            className={cn(
              "px-2 py-2 rounded-xl text-[10px] sm:text-xs font-bold whitespace-nowrap transition-all border-2 flex items-center justify-center sm:justify-start gap-1 sm:gap-1.5 shrink-0",
              activeModuleIdx === i 
                ? "bg-gd border-gd text-white shadow-md scale-105"
                : isImmersive 
                  ? "bg-white/5 border-transparent text-white/40 hover:bg-white/10" 
                  : "bg-white/40 dark:bg-white/5 border-transparent text-gr dark:text-gray-400 hover:bg-white/60 dark:hover:bg-white/10 hover:text-dk dark:hover:text-white"
            )}
          >
            <span className="text-xs sm:text-base">{m.icon}</span>
            <span className="truncate">{m.title}</span>
          </button>
        ))}
      </div>

      <div className={cn(
        "w-full max-w-full overflow-hidden",
        !isImmersive && "flex-1 grid grid-cols-1 lg:grid-cols-[220px_1fr_280px] gap-2 sm:gap-4",
        isImmersive && "grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6"
      )}>
        <div className="lg:col-span-2 space-y-4 sm:space-y-6 min-w-0 w-full overflow-x-hidden">
          <div className={cn(glassCardClass, "p-3 sm:p-6 overflow-hidden w-full", isImmersive && "bg-sb border-white/10")}>
            <CardGlow />
            <div className="relative z-10">
              <div className="flex flex-col items-center justify-center gap-2 mb-5 sm:mb-6 pb-4 border-b border-cd/20 dark:border-white/10 text-center">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-lg sm:text-xl shadow-sm text-white" style={{ backgroundColor: activeModule.color }}>
                  {activeModule.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className={cn("text-xs sm:text-sm font-bold truncate", isImmersive ? "text-white" : "text-dk dark:text-white")}>{activeModule.title}</h3>
                  <p className={cn("text-[9px] sm:text-[10px] font-medium", isImmersive ? "text-white/40" : "text-gr dark:text-gray-400")}>{activeModule.tasks.length} tarefas</p>
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                  <span className="text-[10px] sm:text-xs font-bold px-2 sm:px-3 py-1 rounded-full whitespace-nowrap text-gd bg-gd/20">
                    {modDone}/{activeModule.tasks.length}
                  </span>
                  {!isImmersive && (
                    <button 
                      onClick={() => { playSound('UI'); setIsImmersive(true); }}
                      className="p-1.5 sm:p-2 rounded-lg transition-all bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-gr dark:text-gray-400 hover:text-dk dark:hover:text-white"
                      title="Modo Imersivo"
                    >
                      <Maximize2 size={14} className="sm:w-4 sm:h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className={cn("space-y-2", !isImmersive && "flex-1 overflow-y-auto")}>
                {activeModule.tasks.map((taskObj, ti) => {
                  const globalIdx = startIdx + ti;
                  const isDone = dayData.tasks[globalIdx];
                  return (
                    <div 
                      key={ti}
                      className={cn(
                        "flex items-center gap-3 sm:gap-4 p-3 sm:p-3.5 rounded-2xl cursor-pointer transition-all border-2",
                        isDone 
                          ? isImmersive ? "bg-gd/20 border-gd/40" : "bg-gd/10 dark:bg-gd/20 border-gd/30 dark:border-gd/50"
                          : isImmersive ? "bg-white/5 border-transparent hover:bg-white/10" : "bg-white/40 dark:bg-white/5 border-transparent hover:bg-white/60 dark:hover:bg-white/10 hover:border-black/10 dark:hover:border-white/20"
                      )}
                      onClick={() => {
                        playSound('UI');
                        if (taskObj.actionTab && setActiveTab) {
                          setActiveTab(taskObj.actionTab);
                        } else {
                          handleToggle(globalIdx);
                        }
                      }}
                    >
                      <div className={cn(
                        "w-5 h-5 sm:w-6 sm:h-6 border-2 rounded-lg flex items-center justify-center shrink-0 transition-all text-[10px] sm:text-xs text-white",
                        isDone ? "bg-gd border-gd" : isImmersive ? "border-white/20" : "border-black/20 dark:border-white/20"
                      )}>
                        {isDone && '✓'}
                      </div>
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <span className="text-lg shrink-0">{taskObj.icon}</span>
                        <span className={cn(
                          "text-[11px] sm:text-[12px] font-medium leading-tight truncate",
                          isDone 
                            ? isImmersive ? "line-through opacity-50 text-white" : "line-through opacity-50 text-dk dark:text-white" 
                            : isImmersive ? "text-white" : "text-dk dark:text-white"
                        )}>
                          {taskObj.text}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            playSound('UI');
                            setSelectedTask({ name: taskObj.text, idx: globalIdx });
                          }}
                          className={cn(
                            "p-1.5 sm:p-2 rounded-lg transition-all",
                            isImmersive ? "bg-white/10 text-white/60 hover:text-white" : "bg-black/5 dark:bg-white/10 text-gr dark:text-gray-400 hover:text-dk dark:hover:text-white"
                          )}
                        >
                          <Info size={14} className="sm:w-4 sm:h-4" />
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            updatePomodoro({ running: true, time: 25 * 60, phase: 'focus', taskName: taskObj.text });
                            scrollToPomodoro();
                          }}
                          className="text-white p-1.5 sm:p-2 rounded-lg transition-all shadow-sm bg-gd hover:bg-gm"
                        >
                          <Play size={14} className="sm:w-4 sm:h-4" fill="currentColor" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider mb-2 text-gm">
                  <span>Progresso do Módulo</span>
                  <span>{modPct}%</span>
                </div>
                <div className="h-2 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700 bg-gradient-to-r from-gd to-gl" style={{ width: `${modPct}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4 sm:space-y-6 min-w-0 w-full overflow-x-hidden">
          {/* Pomodoro Timer Widget */}
          <div id="pomodoro-timer-card" ref={pomodoroRef} className={cn(glassCardClass, "p-4 sm:p-6 overflow-hidden w-full flex flex-col items-center", isImmersive ? "bg-sb border-white/10 text-white" : "text-dk dark:text-white")}>
            <CardGlow />
            <div className="relative z-10 w-full flex flex-col items-center">
              <div className="w-full flex items-center justify-between mb-6">
                 <div className="flex items-center gap-2 text-[10px] font-bold tracking-[2.5px] uppercase text-gl bg-gl/10 px-3 py-1.5 rounded-full border border-gl/20 shadow-inner">
                   <Zap size={12} className="text-gl" />
                   <span>Modo Foco</span>
                 </div>
                 {pomodoro.running && <span className="flex h-2.5 w-2.5 relative"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500 shadow-sm shadow-red-500/50"></span></span>}
              </div>
              
              <div className="relative w-48 h-48 sm:w-56 sm:h-56 mb-6 flex items-center justify-center">
                <svg width="100%" height="100%" viewBox="0 0 200 200" className="-rotate-90 absolute inset-0">
                  <defs>
                    <linearGradient id="pomodoroGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="var(--theme-gd)" />
                      <stop offset="100%" stopColor="var(--theme-gl)" />
                    </linearGradient>
                  </defs>
                  <circle className={cn("stroke-black/5 dark:stroke-white/5 transition-all duration-300", isImmersive && "stroke-white/5")} cx="100" cy="100" r="92" fill="none" strokeWidth="6" />
                  <circle 
                    className="transition-all duration-500" 
                    cx="100" cy="100" r="92" fill="none" strokeWidth="8" 
                    stroke="url(#pomodoroGrad)"
                    strokeDasharray={2 * Math.PI * 92}
                    strokeDashoffset={2 * Math.PI * 92 * (1 - pomodoro.time / (pomodoro.phase === 'focus' ? 25 * 60 : 5 * 60))}
                    strokeLinecap="round"
                    style={{ filter: 'drop-shadow(0 4px 6px rgba(var(--gd-rgb), 0.2))' }}
                  />
                </svg>
                <div className="absolute flex flex-col items-center justify-center">
                  <div className="font-serif font-black tabular-nums tracking-tighter text-4xl sm:text-[48px] leading-none mb-1 text-dk dark:text-white drop-shadow-sm">{formatTime(pomodoro.time)}</div>
                  <div className="text-[9px] sm:text-[10px] font-black tracking-[3px] mt-1 text-gd uppercase px-3 py-1 bg-gd/10 rounded-full">{pomodoro.phase === 'focus' ? 'FOCO ATIVO' : 'PAUSA'}</div>
                </div>
              </div>

              <div className="w-full bg-black/5 dark:bg-white/5 p-3 rounded-2xl mb-6 flex items-center gap-3 border border-black/5 dark:border-white/5 shadow-inner">
                <div className="w-8 h-8 rounded-full bg-white dark:bg-black/20 flex items-center justify-center shadow-sm shrink-0">
                  <Lightbulb size={14} className="text-gd" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className={cn("text-[9px] uppercase tracking-widest font-bold", isImmersive ? "text-white/40" : "text-gr dark:text-gray-400")}>Concentrando em</p>
                  <p className="text-xs sm:text-sm font-bold truncate text-dk dark:text-white/90">{pomodoro.taskName || 'Nenhuma tarefa atrelada'}</p>
                </div>
              </div>

              <div className="flex gap-3 w-full">
                <button 
                  onClick={() => { playSound('UI'); updatePomodoro({ running: !pomodoro.running }); }}
                  className="flex-[3] text-white py-3.5 sm:py-4 rounded-xl sm:rounded-2xl font-black text-sm transition-all shadow-md flex items-center justify-center gap-2 bg-gradient-to-r from-gd to-gm hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:scale-95"
                >
                  {pomodoro.running ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
                  {pomodoro.running ? 'Pausar Relógio' : 'Iniciar Relógio'}
                </button>
                <button 
                  onClick={() => { playSound('UI'); updatePomodoro({ running: false, time: pomodoro.phase === 'focus' ? 25 * 60 : 5 * 60 }); }}
                  className={cn("flex-1 p-3.5 sm:p-4 rounded-xl sm:rounded-2xl transition-all flex items-center justify-center active:scale-95", isImmersive ? "bg-white/10 hover:bg-white/20 text-white" : "bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 hover:bg-black/10 dark:hover:bg-white/10 text-dk dark:text-white")}
                  title="Reiniciar tempo"
                >
                  <RotateCcw size={18} />
                </button>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          {!isImmersive && (
            <div className={cn(glassCardClass, "p-4 sm:p-6 overflow-hidden w-full bg-gradient-to-br from-gd/5 to-gm/5 border border-gl/10")}>
              <CardGlow />
              <div className="relative z-10 flex flex-col h-full justify-between">
                <div>
                  <div className="flex items-center justify-center gap-2 text-[10px] font-bold tracking-[2.5px] uppercase mb-5 text-gm">
                    <Sparkles size={14} className="text-gd" /> Resumo do Dia
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between bg-white/60 dark:bg-black/20 p-3 rounded-2xl border border-white/40 dark:border-white/5 shadow-[inset_0_2px_10px_rgba(0,0,0,0.02)]">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-gm/10 flex items-center justify-center">
                          <CheckCircle2 size={12} className="text-gm" />
                        </div>
                        <span className="text-xs font-black text-dk dark:text-white/80 uppercase">Concluídas</span>
                      </div>
                      <span className="text-sm font-black text-dk dark:text-white">{doneCount} / {TOTAL_TASKS}</span>
                    </div>
                    
                    <div className="flex items-center justify-between bg-white/60 dark:bg-black/20 p-3 rounded-2xl border border-white/40 dark:border-white/5 shadow-[inset_0_2px_10px_rgba(0,0,0,0.02)]">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-gd/10 flex items-center justify-center">
                           <Trophy size={12} className="text-gd" />
                        </div>
                        <span className="text-[10px] sm:text-xs font-black text-dk dark:text-white/80 uppercase">
                          {state.appMode === 'physical' ? 'XP de Força' : 'XP de Paz'} Hoje
                        </span>
                      </div>
                      <span className="text-sm font-black text-gd flex items-center gap-1">+{doneCount * 10} <Zap size={14} fill="currentColor" /></span>
                    </div>
                  </div>
                </div>
                
                <div className="mt-5 pt-4 border-t border-black/5 dark:border-white/5">
                  <p className="text-[11px] flex gap-2 sm:gap-3 items-start text-gr dark:text-white/60 italic leading-relaxed font-medium">
                    <Quote size={14} className="text-gm shrink-0 mt-0.5 opacity-50" />
                    "A constância e o sucesso nada mais são que a soma de pequenos esforços que você repetiu dia após dia."
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Task Details Modal */}
      {selectedTask && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/60 dark:bg-sb/60 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-sb rounded-r shadow-shl w-full max-w-lg overflow-hidden border border-black/10 dark:border-white/10"
          >
            <div className="p-6 border-b border-black/10 dark:border-white/10 flex justify-between items-center">
              <h3 className="text-base font-serif font-bold text-dk dark:text-white">Detalhes da Tarefa</h3>
              <button onClick={() => { playSound('UI'); setSelectedTask(null); }} className="text-gr dark:text-gray-400 hover:text-dk dark:hover:text-white transition-all">
                <X size={24} />
              </button>
            </div>
            <div className="p-8 space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-black/5 dark:bg-white/10 rounded-2xl flex items-center justify-center text-gd shrink-0 shadow-sm">
                  <Lightbulb size={24} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-dk dark:text-white mb-1">{selectedTask.name}</h4>
                  <p className="text-xs text-gr dark:text-gray-400 leading-relaxed">
                    Esta tarefa é fundamental para construir o hábito de {activeModule.title.toLowerCase()}. 
                    Tente realizá-la com atenção plena e foco total.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-black/5 dark:bg-white/5 rounded-2xl">
                  <div className="text-[10px] font-bold text-gm uppercase tracking-wider mb-1">Recompensa</div>
                  <div className="text-base font-serif font-bold text-gd flex items-center gap-1">10 XP <Zap size={16} /></div>
                </div>
                <div className="p-4 bg-black/5 dark:bg-white/5 rounded-2xl">
                  <div className="text-[10px] font-bold text-gm uppercase tracking-wider mb-1">Dificuldade</div>
                  <div className="text-base font-serif font-bold text-dk dark:text-white flex items-center gap-2">Média <Star size={16} className="text-yellow-500" /></div>
                </div>
              </div>

              <div className="space-y-3">
                <h5 className="text-xs font-bold text-dk dark:text-white uppercase tracking-wider">Como realizar:</h5>
                <ul className="space-y-1">
                  <li className="flex gap-2 text-xs text-gr dark:text-gray-400">
                    <span className="text-gd font-bold">1.</span> Prepare o ambiente para evitar distrações.
                  </li>
                  <li className="flex gap-2 text-xs text-gr dark:text-gray-400">
                    <span className="text-gd font-bold">2.</span> Use o Pomodoro (25 min) se for uma tarefa longa.
                  </li>
                  <li className="flex gap-2 text-xs text-gr dark:text-gray-400">
                    <span className="text-gd font-bold">3.</span> Ao finalizar, marque no checklist para ganhar XP.
                  </li>
                </ul>
              </div>
            </div>
            <div className="p-6 bg-black/5 dark:bg-white/5 flex gap-3">
              <button 
                onClick={() => {
                  playSound('UI');
                  handleToggle(selectedTask.idx);
                  setSelectedTask(null);
                }}
                className="flex-1 bg-gd hover:bg-gm text-white py-2 rounded-xl font-bold text-xs transition-all shadow-md"
              >
                {dayData.tasks[selectedTask.idx] ? 'Desmarcar' : 'Concluir Agora'}
              </button>
              <button 
                onClick={() => {
                  playSound('UI');
                  updatePomodoro({ running: true, time: 25 * 60, phase: 'focus', taskName: selectedTask.name });
                  setSelectedTask(null);
                  scrollToPomodoro();
                }}
                className="flex-1 bg-white/40 dark:bg-white/10 border-2 border-transparent hover:border-gd hover:text-gd text-dk dark:text-white py-2 rounded-xl font-bold text-xs transition-all"
              >
                Iniciar Foco
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
});
