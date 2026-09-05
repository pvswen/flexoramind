import { useLocalDateKey } from '../hooks/useLocalDateKey';
import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Zap, Droplets, BookOpen, Dumbbell, Moon, Smile, Footprints, Scale, Trophy, type LucideIcon } from 'lucide-react';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from './CardGlow';
import { useAppContext, DayData } from '../context/AppContext';
import { useSoundContext } from '../context/SoundContext';
import { triggerHaptic } from '../utils/haptic';
import { TOTAL_TASKS } from '../data/core/tasks';

interface DailyMission {
  id: string;
  icon: LucideIcon;
  title: string;
  desc: string;
  xp: number;
  check: (state: any, todayKey: string, todayDate: string, currentDay: number) => boolean;
}

const MISSIONS_POOL: DailyMission[] = [
  {
    id: 'dm_hydration',
    icon: Droplets,
    title: 'Hidrate-se',
    desc: 'Beba 1.5L+ hoje',
    xp: 15,
    check: (state, _k, todayDate) => (state.dailyCheckins?.[todayDate]?.hydration ?? 0) >= 1500,
  },
  {
    id: 'dm_diary',
    icon: BookOpen,
    title: 'Escreva no diário',
    desc: 'Registre uma entrada hoje',
    xp: 10,
    check: (state, _k, _d, currentDay) => !!state.diary[String(currentDay)],
  },
  {
    id: 'dm_workout',
    icon: Dumbbell,
    title: 'Treine hoje',
    desc: 'Complete qualquer treino',
    xp: 20,
    check: (state, _k, _d, currentDay) => (state.workouts?.[String(currentDay)]?.length ?? 0) > 0,
  },
  {
    id: 'dm_routine_50',
    icon: CheckCircle2,
    title: 'Meio caminho',
    desc: 'Complete 50% da rotina',
    xp: 20,
    check: (state, _k, _d, currentDay) => {
      const d = state.days?.[String(currentDay)] as DayData | undefined;
      return ((d?.tasks?.filter(Boolean).length ?? 0) / TOTAL_TASKS) >= 0.5;
    },
  },
  {
    id: 'dm_sleep',
    icon: Moon,
    title: 'Registre o sono',
    desc: 'Anote quanto dormiu',
    xp: 10,
    check: (state, _k, todayDate) => !!(state.dailyCheckins?.[todayDate]?.sleepHours),
  },
  {
    id: 'dm_mood',
    icon: Smile,
    title: 'Registro de humor',
    desc: 'Registre como está se sentindo',
    xp: 10,
    check: (state, _k, todayDate) => !!(state.dailyCheckins?.[todayDate]?.mood),
  },
  {
    id: 'dm_steps_3k',
    icon: Footprints,
    title: '3.000 passos',
    desc: 'Registre 3000+ passos',
    xp: 15,
    check: (state, _k, todayDate) => (state.dailyCheckins?.[todayDate]?.steps ?? 0) >= 3000,
  },
  {
    id: 'dm_weight',
    icon: Scale,
    title: 'Pese-se',
    desc: 'Registre seu peso de hoje',
    xp: 10,
    check: (state, _k, todayDate) => !!(state.dailyCheckins?.[todayDate]?.weight),
  },
  {
    id: 'dm_routine_full',
    icon: Trophy,
    title: 'Rotina completa',
    desc: 'Complete 100% das tarefas',
    xp: 30,
    check: (state, _k, _d, currentDay) => !!(state.days?.[String(currentDay)] as DayData | undefined)?.completed,
  },
];

function pickDailyMissions(dateStr: string): DailyMission[] {
  let seed = 0;
  for (let i = 0; i < dateStr.length; i++) seed = (seed * 31 + dateStr.charCodeAt(i)) | 0;
  const indices: number[] = [];
  let s = Math.abs(seed);
  while (indices.length < 3) {
    const idx = s % MISSIONS_POOL.length;
    if (!indices.includes(idx)) indices.push(idx);
    s = (s * 1664525 + 1013904223) | 0;
    s = Math.abs(s);
  }
  return indices.map((i) => MISSIONS_POOL[i]);
}

interface DailyMissionsProps {
  currentDay: number;
}

export const DailyMissions = React.memo(({ currentDay }: DailyMissionsProps) => {
  const { state, completeDailyMission, awardXP } = useAppContext();
  const { playSound } = useSoundContext();

  const todayDate = useLocalDateKey();
  const todayKey = useMemo(() => String(currentDay), [currentDay]);

  const missions = useMemo(() => pickDailyMissions(todayDate), [todayDate]);

  const dm = state.dailyMissions;
  const completedToday = useMemo(() => {
    if (!dm || dm.date !== todayDate) return new Set<string>();
    return new Set(dm.completedIds);
  }, [dm, todayDate]);

  const autoCompleted = useMemo(() =>
    new Set(missions.filter((m) => m.check(state, todayKey, todayDate, currentDay)).map((m) => m.id)),
    [missions, state, todayKey, todayDate, currentDay]
  );

  const handleClaim = (mission: DailyMission) => {
    if (completedToday.has(mission.id)) return;
    if (!autoCompleted.has(mission.id)) return;
    playSound('SUCCESS');
    triggerHaptic('success');
    completeDailyMission(mission.id);
    awardXP(mission.xp, `Missão: ${mission.title}`, 'physical');
  };

  const totalXP = missions.reduce((s, m) => s + m.xp, 0);
  const claimedXP = missions.filter((m) => completedToday.has(m.id)).reduce((s, m) => s + m.xp, 0);
  const allDone = missions.every((m) => completedToday.has(m.id));

  return (
    <div className={cn(glassCardClass, 'relative p-5 space-y-4 overflow-hidden')}>
      <CardGlow />
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-yellow-400/15 flex items-center justify-center">
              <Zap size={14} className="text-yellow-400" />
            </div>
            <span className="text-[10px] font-black uppercase tracking-[2.5px] text-yellow-400">
              Missões do Dia
            </span>
          </div>
          <AnimatePresence mode="wait">
            {allDone ? (
              <motion.span
                key="done"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-[10px] font-black text-yellow-400 bg-yellow-400/10 px-2 py-0.5 rounded-full"
              >
                ✨ +{totalXP} XP
              </motion.span>
            ) : (
              <motion.span key="prog" className="text-[10px] text-gr font-bold">
                {claimedXP}/{totalXP} XP
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-2.5 mt-3">
          {missions.map((mission) => {
            const done = completedToday.has(mission.id);
            const ready = autoCompleted.has(mission.id) && !done;
            return (
              <motion.button
                key={mission.id}
                onClick={() => handleClaim(mission)}
                disabled={done || !ready}
                whileTap={ready ? { scale: 0.97 } : undefined}
                className={cn(
                  'w-full flex items-center gap-3 p-3 rounded-2xl border text-left transition-all',
                  done
                    ? 'bg-yellow-400/8 border-yellow-400/20 opacity-70'
                    : ready
                    ? 'bg-yellow-400/10 border-yellow-400/30 hover:bg-yellow-400/15 cursor-pointer'
                    : 'bg-black/3 dark:bg-white/3 border-black/5 dark:border-white/5 opacity-60 cursor-default',
                )}
              >
                <div className={cn(
                  'shrink-0 w-8 h-8 rounded-xl flex items-center justify-center',
                  done ? 'bg-yellow-400/15 text-yellow-400' : ready ? 'bg-yellow-400/10 text-yellow-400' : 'bg-black/5 dark:bg-white/5 text-gr/50'
                )}>
                  <mission.icon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={cn('text-sm font-bold leading-tight', done ? 'text-yellow-400' : 'text-dk dark:text-white')}>
                    {mission.title}
                  </p>
                  <p className="text-[10px] text-gr mt-0.5 truncate">{mission.desc}</p>
                </div>
                <div className="shrink-0">
                  {done ? (
                    <CheckCircle2 size={18} className="text-yellow-400" />
                  ) : ready ? (
                    <span className="text-[10px] font-black text-yellow-400 bg-yellow-400/15 px-2 py-0.5 rounded-lg">
                      +{mission.xp}
                    </span>
                  ) : (
                    <span className="text-[10px] text-gr/60 font-bold">+{mission.xp}</span>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>

        <div className="mt-3 h-1 bg-black/5 dark:bg-white/8 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-linear-to-r from-yellow-400 to-yellow-500 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${(completedToday.size / missions.length) * 100}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        </div>
        <p className="text-[10px] text-gr mt-1.5 text-right">
          {completedToday.size}/{missions.length} missões
        </p>
      </div>
    </div>
  );
});
