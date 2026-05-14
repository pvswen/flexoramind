import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Activity, BookOpen, Brain, CheckCircle2, Pause, Play, Sparkles, Square, Wind } from 'lucide-react';
import { cn, glassCardClass } from '../../lib/utils';
import { pageTransition } from '../../lib/motion';
import { CardGlow } from '../../components/CardGlow';
import { PageHero } from '../../components/PageHero';
import { useAppContext } from '../../context/AppContext';
import { useTimerContext } from '../../context/TimerContext';

const A = {
  text: 'text-gd',
  bg: 'bg-gd',
  bgLt: 'bg-gd/10',
  border: 'border-gd/30',
  grad: 'from-gd to-gm',
};

const SL = ({ icon: Icon, label }: { icon: React.ElementType; label: string }) => (
  <div className={`text-[10px] font-bold tracking-[2.5px] uppercase mb-4 flex items-center gap-2 ${A.text}`}>
    <Icon size={13} /> ✦ {label}
  </div>
);

const BREATH_TECHS = [
  {
    id: 'coerencia',
    label: 'Coerência',
    sub: '5s inspire / 5s expire',
    phases: [
      { name: 'Inspire', dur: 5, scale: 1 },
      { name: 'Expire', dur: 5, scale: 0 },
    ],
  },
  {
    id: 'box',
    label: 'Box 4-4-4-4',
    sub: '4s cada fase',
    phases: [
      { name: 'Inspire', dur: 4, scale: 1 },
      { name: 'Segure', dur: 4, scale: 1 },
      { name: 'Expire', dur: 4, scale: 0 },
      { name: 'Segure', dur: 4, scale: 0 },
    ],
  },
  {
    id: '478',
    label: '4-7-8',
    sub: 'Relaxamento profundo',
    phases: [
      { name: 'Inspire', dur: 4, scale: 1 },
      { name: 'Segure', dur: 7, scale: 1 },
      { name: 'Expire', dur: 8, scale: 0 },
    ],
  },
];

const QUICK_SESSIONS = [
  {
    id: 'ansiedade',
    title: 'Acalmar ansiedade',
    time: 120,
    desc: 'Respiração + foco no corpo para reduzir aceleração mental.',
    icon: Wind,
  },
  {
    id: 'foco',
    title: 'Voltar ao foco',
    time: 180,
    desc: 'Pausa guiada para limpar ruído e retomar produtividade.',
    icon: Brain,
  },
  {
    id: 'pausa',
    title: 'Pausa restauradora',
    time: 300,
    desc: 'Respire, relaxe e recupere energia em alguns minutos.',
    icon: Activity,
  },
];

export const MeditacaoPage = React.memo(() => {
  const { state, saveDiary, awardXP } = useAppContext();
  const { selfCareTimer, updateSelfCareTimer } = useTimerContext();

  const today = new Date();
  const startDate = useMemo(() => new Date(state.startDate + 'T00:00:00'), [state.startDate]);
  const currentDay = useMemo(() => {
    const s = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
    const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    return Math.floor((t.getTime() - s.getTime()) / 86400000) + 1;
  }, [today, startDate]);

  const [breathTechIdx, setBreathTechIdx] = useState(0);
  const [selectedQuickSessionId, setSelectedQuickSessionId] = useState<string | null>(null);
  const breathRef = useRef({ phaseIdx: 0, elapsed: 0 });
  const [breathDisplay, setBreathDisplay] = useState({ phaseIdx: 0, elapsed: 0 });

  useEffect(() => {
    if (!selfCareTimer.running) {
      breathRef.current = { phaseIdx: 0, elapsed: 0 };
      setBreathDisplay({ phaseIdx: 0, elapsed: 0 });
      return;
    }

    const iv = setInterval(() => {
      const tech = BREATH_TECHS[breathTechIdx];
      const { phaseIdx, elapsed } = breathRef.current;
      const phase = tech.phases[phaseIdx];
      const next = elapsed + 1;

      if (next >= phase.dur) {
        breathRef.current = { phaseIdx: (phaseIdx + 1) % tech.phases.length, elapsed: 0 };
      } else {
        breathRef.current = { phaseIdx, elapsed: next };
      }

      setBreathDisplay({ ...breathRef.current });
    }, 1000);

    return () => clearInterval(iv);
  }, [selfCareTimer.running, breathTechIdx]);

  const currentTech = BREATH_TECHS[breathTechIdx];
  const currentPhase = currentTech.phases[breathDisplay.phaseIdx];
  const breathScale = currentPhase?.scale ?? 0;

  const handleStopPractice = () => {
    const time = selfCareTimer.time;
    updateSelfCareTimer({ running: false, time: 0 });

    if (time > 0) {
      const ex = state.diary[String(currentDay)] || { text: '', mood: 0, energy: 0, tags: [], wc: 0, ts: Date.now() };
      const sourceLabel = selectedQuickSessionId
        ? QUICK_SESSIONS.find((s) => s.id === selectedQuickSessionId)?.title || 'Sessão guiada'
        : `Respiração ${currentTech.label}`;
      saveDiary(currentDay, {
        ...ex,
        text: ex.text ? `${ex.text}\n\n[Prática: ${sourceLabel} (${time}s)]` : `[Prática: ${sourceLabel} (${time}s)]`,
        ts: Date.now(),
      });
      awardXP(15, 'Prática de meditação', 'mental');
    }

    setSelectedQuickSessionId(null);
  };
  const selectedQuickSession = selectedQuickSessionId
    ? QUICK_SESSIONS.find((session) => session.id === selectedQuickSessionId)
    : null;
  const timerLabel = selfCareTimer.time > 0
    ? `${Math.floor(selfCareTimer.time / 60)}:${String(selfCareTimer.time % 60).padStart(2, '0')}`
    : '0:00';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={pageTransition}
      className="app-page-spacing app-page-stack overflow-x-hidden"
    >
      <PageHero
        eyebrow="Meditação"
        title="Pausa guiada"
        description="Use sessões rápidas e respiração ritmada para regular o corpo antes de seguir para a próxima tarefa."
        icon={Sparkles}
        metrics={[
          { icon: Play, label: 'Timer', value: timerLabel, helper: selfCareTimer.running ? 'em andamento' : 'pronto para iniciar' },
          { icon: Wind, label: 'Técnica', value: currentTech.label, helper: currentTech.sub },
          { icon: Activity, label: 'Fase', value: currentPhase?.name || 'Preparar', helper: selectedQuickSession?.title || 'Ritual livre' },
          { icon: Brain, label: 'Jornada', value: `Dia ${currentDay}`, helper: 'registro mental' },
        ]}
      />

      <div className={cn(glassCardClass, 'relative overflow-hidden p-4 sm:p-5')}>
        <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-60`} />
        <CardGlow />
        <div className="relative z-10">
          <SL icon={Sparkles} label="Meditação e Respiração" />
          <p className="text-xs text-gr dark:text-white/60">
            Faça pausas guiadas para regular o sistema nervoso, recuperar foco e reduzir sobrecarga ao longo do dia.
          </p>
        </div>
      </div>

      <div className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
        <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-60`} />
        <CardGlow />
        <div className="relative z-10">
          <SL icon={BookOpen} label="Sessões Rápidas" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {QUICK_SESSIONS.map((session) => {
              const isSelected = selectedQuickSessionId === session.id;
              return (
                <button
                  key={session.id}
                  onClick={() => {
                    setSelectedQuickSessionId(session.id);
                    updateSelfCareTimer({ running: false, time: session.time });
                  }}
                  className={cn(
                    'rounded-2xl border p-3 text-left transition-all',
                    isSelected
                      ? 'border-gd/35 bg-gd/10 shadow-sm'
                      : 'border-black/5 dark:border-white/8 bg-black/2 dark:bg-white/2 hover:border-gd/25'
                  )}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <session.icon size={14} className={A.text} />
                    <p className="text-[11px] font-black text-dk dark:text-white">{session.title}</p>
                  </div>
                  <p className="text-[10px] text-gr dark:text-white/55 leading-relaxed">{session.desc}</p>
                  <p className="mt-2 text-[10px] font-black text-gd">{session.time / 60} min</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
        <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-60`} />
        <CardGlow />
        <div className="relative z-10">
          <SL icon={Wind} label="Ritual de Respiração" />

          <div className="flex flex-wrap gap-2 mb-5">
            {BREATH_TECHS.map((tech, i) => (
              <button
                key={tech.id}
                onClick={() => {
                  setBreathTechIdx(i);
                  setSelectedQuickSessionId(null);
                  updateSelfCareTimer({ running: false, time: 0 });
                }}
                className={cn(
                  'flex-1 min-w-[85px] px-3 py-2 rounded-xl text-[11px] font-black border transition-all',
                  breathTechIdx === i
                    ? 'bg-gd text-white border-gd shadow-md shadow-gd/20'
                    : 'bg-black/3 dark:bg-white/3 border-white/10 text-gr dark:text-white/60 hover:border-gd/30'
                )}
              >
                <div>{tech.label}</div>
                <div className="text-[9px] font-medium opacity-70">{tech.sub}</div>
              </button>
            ))}
          </div>

          <div className="flex flex-col items-center gap-5 py-2">
            <div className="relative w-44 h-44 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-4 border-gd/10" />
              <motion.div
                animate={{ scale: selfCareTimer.running ? (breathScale ? 1.6 : 1.0) : 1.0 }}
                transition={{ duration: currentPhase?.dur ?? 5, ease: 'easeInOut' }}
                className="w-24 h-24 rounded-full bg-linear-to-br from-gd to-gm opacity-70 blur-sm"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
                <span className="text-2xl font-black tabular-nums text-dk dark:text-white">
                  {Math.floor(selfCareTimer.time / 60)}:{String(selfCareTimer.time % 60).padStart(2, '0')}
                </span>
                {selfCareTimer.running && (
                  <span className={`text-[11px] font-black ${A.text}`}>
                    {currentPhase?.name}
                  </span>
                )}
              </div>
            </div>

            <div className="flex gap-2">
              {[60, 180, 300].map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setSelectedQuickSessionId(null);
                    updateSelfCareTimer({ running: false, time: s });
                  }}
                  className={cn(
                    'px-4 py-2 rounded-xl text-[11px] font-black border transition-all',
                    selfCareTimer.time === s && !selfCareTimer.running
                      ? 'bg-gd text-white border-gd shadow-sm'
                      : 'bg-black/3 dark:bg-white/3 border-white/10 text-gr dark:text-white/60'
                  )}
                >
                  {s / 60} min
                </button>
              ))}
            </div>

            <div className="flex gap-3 w-full">
              <button
                onClick={() => {
                  if (!selfCareTimer.running && selfCareTimer.time === 0) updateSelfCareTimer({ running: true, time: 60 });
                  else updateSelfCareTimer({ running: !selfCareTimer.running });
                }}
                className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-gd text-white rounded-2xl font-black shadow-lg shadow-gd/25 hover:opacity-90 transition-all active:scale-[0.98]"
              >
                {selfCareTimer.running ? <Pause size={18} /> : <Play size={18} />}
                {selfCareTimer.running ? 'Pausar' : selfCareTimer.time === 0 ? 'Iniciar' : 'Retomar'}
              </button>
              {(selfCareTimer.time > 0 || selfCareTimer.running) && (
                <button
                  onClick={handleStopPractice}
                  aria-label="Parar prática"
                  className="px-5 py-3.5 bg-red-500/90 text-white rounded-2xl font-black shadow-sm hover:opacity-90 transition-all"
                >
                  <Square size={18} />
                </button>
              )}
            </div>
            <p className="text-[10px] text-gr dark:text-white/40 text-center">
              {selfCareTimer.running
                ? `${currentPhase?.name} — ciclo ${breathDisplay.phaseIdx + 1} de ${currentTech.phases.length}`
                : 'Inspire quando o círculo expandir, expire quando contrair.'}
            </p>
          </div>
        </div>
      </div>

      <div className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
        <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-50`} />
        <CardGlow />
        <div className="relative z-10 flex items-start gap-3">
          <div className={`w-10 h-10 rounded-xl ${A.bgLt} ${A.text} flex items-center justify-center shrink-0`}>
            <CheckCircle2 size={16} />
          </div>
          <div>
            <p className="text-sm font-black text-dk dark:text-white mb-1">Evolução desta etapa</p>
            <p className="text-xs text-gr dark:text-white/60 leading-relaxed">
              Esta primeira versão já separa meditação como página dedicada. Próximos incrementos: biblioteca por objetivo,
              favoritos e trilhas guiadas.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
});
