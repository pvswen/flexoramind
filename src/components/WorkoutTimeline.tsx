import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Dumbbell, Clock, Weight, ChevronDown, ChevronUp, Trophy, Zap } from 'lucide-react';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from './CardGlow';
import { useAppContext, WorkoutSession } from '../context/AppContext';

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s > 0 ? s + 's' : ''}`.trim() : `${s}s`;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' });
}

function formatVolume(kg: number): string {
  return kg >= 1000 ? `${(kg / 1000).toFixed(1)}t` : `${kg}kg`;
}

const SessionCard = React.memo(({ session, isFirst }: { session: WorkoutSession; isFirst: boolean }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="relative pl-8"
    >
      {/* Timeline dot */}
      <div className={cn(
        'absolute left-0 top-4 w-4 h-4 rounded-full border-2 flex items-center justify-center',
        isFirst ? 'bg-gd border-gd shadow-lg shadow-gd/30' : 'bg-black/10 dark:bg-white/10 border-gd/30'
      )}>
        {isFirst && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
      </div>

      {/* Card */}
      <div className={cn(glassCardClass, 'relative overflow-hidden p-4')}>
        <CardGlow />
        <div className="relative z-10">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-bold text-gd uppercase tracking-widest mb-0.5">
                {formatDate(session.date)}
              </p>
              <h3 className="text-sm font-black text-dk dark:text-white truncate">{session.workoutTitle}</h3>
            </div>
            {isFirst && (
              <span className="shrink-0 text-[9px] font-black bg-gd/10 text-gd border border-gd/20 px-2 py-0.5 rounded-full">
                Último
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 mb-3">
            {[
              { icon: <Clock size={12} />, value: formatDuration(session.duration) },
              { icon: <Weight size={12} />, value: formatVolume(session.totalVolume) },
              { icon: <Dumbbell size={12} />, value: `${session.totalSets} sets` },
            ].map((s, i) => (
              <div key={i} className="flex items-center gap-1 text-[11px] text-gr dark:text-white/60 font-bold">
                <span className="text-gd">{s.icon}</span>
                {s.value}
              </div>
            ))}
          </div>

          {session.exercises.length > 0 && (
            <>
              <button
                onClick={() => setExpanded((p) => !p)}
                className="flex items-center gap-1 text-[10px] font-black text-gr hover:text-gd transition-colors"
                aria-label={expanded ? 'Recolher exercícios' : 'Ver exercícios'}
              >
                {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                {expanded ? 'Recolher' : `${session.exercises.length} exercícios`}
              </button>

              <AnimatePresence>
                {expanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: 'easeInOut' }}
                    className="overflow-hidden"
                  >
                    <div className="mt-2 space-y-1.5">
                      {session.exercises.map((ex, i) => (
                        <div key={i} className="flex items-center justify-between text-[11px] py-1.5 border-b border-black/5 dark:border-white/5 last:border-0">
                          <span className="font-bold text-dk dark:text-white truncate flex-1 mr-2">{ex.name}</span>
                          <span className="shrink-0 text-gr font-bold">{ex.sets.length}× sets</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
});

SessionCard.displayName = 'SessionCard';

interface WorkoutTimelineProps {
  limit?: number;
}

export const WorkoutTimeline = React.memo(({ limit = 10 }: WorkoutTimelineProps) => {
  const { state } = useAppContext();

  const sessions = useMemo(() => {
    const history: WorkoutSession[] = state.workoutHistory || [];
    return [...history].sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit);
  }, [state.workoutHistory, limit]);

  const totalVolume = useMemo(
    () => sessions.reduce((s, w) => s + w.totalVolume, 0),
    [sessions]
  );

  if (sessions.length === 0) {
    return (
      <div className={cn(glassCardClass, 'relative overflow-hidden p-6 flex flex-col items-center justify-center text-center gap-3')}>
        <CardGlow />
        <div className="w-12 h-12 rounded-2xl bg-gd/10 text-gd flex items-center justify-center">
          <Dumbbell size={22} />
        </div>
        <div>
          <p className="text-sm font-bold text-dk dark:text-white">Nenhum treino registrado</p>
          <p className="text-[11px] text-gr mt-1">Complete um treino para ver seu histórico aqui</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary chips */}
      <div className="flex gap-2 flex-wrap">
        {[
          { icon: <Trophy size={13} />, label: `${sessions.length} treinos`, color: 'text-gd bg-gd/10 border-gd/20' },
          { icon: <Zap size={13} />, label: `${formatVolume(totalVolume)} volume`, color: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20' },
        ].map((c, i) => (
          <div key={i} className={cn('flex items-center gap-1.5 text-[11px] font-black px-3 py-1.5 rounded-full border', c.color)}>
            {c.icon} {c.label}
          </div>
        ))}
      </div>

      {/* Timeline line */}
      <div className="relative">
        <div className="absolute left-[7px] top-0 bottom-0 w-0.5 bg-linear-to-b from-gd/40 to-transparent" />
        <div className="space-y-3">
          {sessions.map((session, i) => (
            <SessionCard key={session.id} session={session} isFirst={i === 0} />
          ))}
        </div>
      </div>
    </div>
  );
});

WorkoutTimeline.displayName = 'WorkoutTimeline';
