import React, { useMemo, useState } from 'react';
import { useAppContext, DayData } from '../context/AppContext';
import { LEVELS, MISSIONS, TOTAL_TASKS, BADGES } from '../constants';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from '../components/CardGlow';
import { motion, AnimatePresence } from 'motion/react';
import {
  Trophy,
  Flame,
  CheckCircle2,
  Heart,
  Book,
  CalendarDays,
  Droplets,
  TrendingUp,
  Sparkles,
  Star,
  ChevronRight,
  Target,
  Footprints,
  Shield,
  Info,
  Award,
} from 'lucide-react';
import { StrengthXPIcon, SerenityXPIcon } from '../components/Icons';
import { useSoundContext } from '../context/SoundContext';
import { triggerHaptic } from '../utils/haptic';

type MissionItem = {
  id: string;
  title: string;
  desc: string;
  target: number;
  xp: number;
};

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { y: 14, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.28 } },
};

export const XPPage = React.memo(({
  setActiveTab,
  setActiveSubTab,
}: {
  setActiveTab: (id: string) => void;
  setActiveSubTab: (id: string | null) => void;
}) => {
  const { state, awardStreakShield } = useAppContext();
  const { playSound } = useSoundContext();
  const [showShieldInfo, setShowShieldInfo] = useState(false);
  const shields = Math.min(3, state.streakShields ?? 0);

  const unlockedBadges = state.customization?.unlockedBadges || [];
  const nextBadgeToUnlock = useMemo(() => {
    return BADGES.find((b) => !unlockedBadges.includes(b.id)) || null;
  }, [unlockedBadges]);

  const handleRedeemShield = () => {
    triggerHaptic('success');
    playSound('SUCCESS');
    awardStreakShield();
  };

  const totalXP = state.xp || 0;
  const xpPhysical = state.xpPhysical || 0;
  const xpMental = state.xpMental || 0;

  const lIdx = useMemo(() => {
    for (let i = LEVELS.length - 1; i >= 0; i--) {
      if (totalXP >= LEVELS[i].min) return i;
    }
    return 0;
  }, [totalXP]);

  const lv = LEVELS[lIdx];
  const lN = LEVELS[Math.min(lIdx + 1, LEVELS.length - 1)];
  const xpIn = totalXP - lv.min;
  const xpNeed = lN.min - lv.min;
  const xpPct = xpNeed > 0 ? Math.min(100, Math.round((xpIn / xpNeed) * 100)) : 100;

  const today = useMemo(() => new Date(), []);
  const startDate = useMemo(() => new Date(state.startDate + 'T00:00:00'), [state.startDate]);
  const daysInMonth = useMemo(
    () => new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate(),
    [today]
  );
  const currentDay = useMemo(() => {
    const diff = Math.abs(today.getTime() - startDate.getTime());
    return Math.min(daysInMonth, Math.floor(diff / 86400000) + 1);
  }, [today, startDate, daysInMonth]);

  const streak = useMemo(() => {
    let currentStreak = 0;
    for (let d = currentDay; d >= 1; d--) {
      if (state.days[String(d)]?.completed) currentStreak++;
      else break;
    }
    return currentStreak;
  }, [currentDay, state.days]);

  const dayData = useMemo(
    () =>
      (state.days[String(currentDay)] as DayData) || {
        tasks: new Array(24).fill(false),
        completed: false,
      },
    [state.days, currentDay]
  );

  const todayPct = useMemo(
    () => Math.round((dayData.tasks.filter(Boolean).length / TOTAL_TASKS) * 100),
    [dayData.tasks]
  );

  const totalDaysCompleted = useMemo(
    () => (Object.values(state.days) as DayData[]).filter((day) => day.completed).length,
    [state.days]
  );

  const openAgendaHistory = () => {
    setActiveSubTab('xp-historico');
    setActiveTab('calendario');
  };

  const missionProgress = (mission: MissionItem): number => {
    if (mission.id === 'w1') return (Object.values(state.days) as DayData[]).filter((day) => day.completed).length;
    if (mission.id === 'w2') return (Object.values(state.days) as DayData[]).filter((day) => day.mood > 0).length;
    if (mission.id === 'w3') return Object.keys(state.diary).length;
    if (mission.id === 'w4') {
      let waterChecks = 0;
      (Object.values(state.days) as DayData[]).forEach((day) => {
        if (day.tasks?.[4]) waterChecks++;
      });
      return waterChecks;
    }
    if (mission.id === 'w5') {
      return (Object.values(state.dailyCheckins || {}) as Array<{ steps?: number }>).reduce(
        (maxSteps, checkin) => Math.max(maxSteps, checkin.steps || 0),
        0
      );
    }
    return 0;
  };

  const completedMissions = MISSIONS.filter((mission) => {
    const progress = missionProgress(mission as MissionItem);
    return progress >= mission.target;
  }).length;

  const getMissionIcon = (id: string) => {
    if (id === 'w1') return <CheckCircle2 size={16} />;
    if (id === 'w2') return <Heart size={16} />;
    if (id === 'w3') return <Book size={16} />;
    if (id === 'w4') return <Droplets size={16} />;
    if (id === 'w5') return <Footprints size={16} />;
    return <Star size={16} />;
  };

  const quickStats = [
    {
      label: 'Sequência',
      value: streak,
      helper: streak === 1 ? 'dia seguido' : 'dias seguidos',
      icon: <Flame size={18} />,
      tone: 'text-gd bg-gd/12 border-gd/35',
      onClick: () => setActiveTab('calendario'),
    },
    {
      label: 'Hoje',
      value: `${todayPct}%`,
      helper: 'rotina completa',
      icon: <CheckCircle2 size={18} />,
      tone: 'text-gm bg-gm/12 border-gm/35',
      onClick: () => setActiveTab('checklist'),
    },
    {
      label: 'Dias 100%',
      value: totalDaysCompleted,
      helper: 'dias concluídos',
      icon: <Target size={18} />,
      tone: 'text-[#3A86FF] bg-[#3A86FF]/12 border-[#3A86FF]/35',
      onClick: () => setActiveTab('calendario'),
    },
    {
      label: 'Missões',
      value: `${completedMissions}/${MISSIONS.length}`,
      helper: 'já concluídas',
      icon: <Sparkles size={18} />,
      tone: 'text-gd bg-gd/12 border-gd/35',
    },
  ];

  const renderLevelIcon = (icon: React.ReactNode, size: number) => {
    if (!React.isValidElement(icon)) return null;
    return React.cloneElement(icon as React.ReactElement<{ size?: number }>, { size });
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="app-page-spacing app-page-stack"
    >
      <motion.section variants={itemVariants} className={cn(glassCardClass, 'relative overflow-hidden app-card-comfortable')}>
        <CardGlow />
        <div className="absolute inset-0 bg-linear-to-br from-gd/10 via-transparent to-gm/8 pointer-events-none" />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-gd/30 bg-gd/12 px-3 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-gd">
              <Trophy size={12} />
              Progresso FlexoraMind
            </div>
            <div>
              <h1 className="font-serif text-2xl sm:text-3xl font-black text-dk dark:text-white">Seu painel de evolução</h1>
              <p className="mt-1 max-w-[62ch] text-[12px] leading-relaxed text-gr dark:text-white/60">
                Acompanhe nível, pontos, consistência, missões e indicadores semanais em uma visão única.
              </p>
            </div>

            <div className={cn(
              'rounded-3xl border p-4 sm:p-5 transition-all relative overflow-hidden',
              xpPct >= 85 && xpNeed > 0
                ? 'border-gd/60 bg-gd/[0.08] shadow-lg shadow-gd/15 ring-2 ring-gd/40 animate-pulse'
                : 'border-white/10 bg-black/5 dark:bg-white/5'
            )}>
              {xpPct >= 85 && xpNeed > 0 && (
                <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-gd text-white text-[9px] font-black uppercase tracking-wider shadow-sm">
                  ⚡ Quase lá!
                </span>
              )}
              <div className="flex items-start gap-4">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-gd/35 bg-gd/12 text-gd">
                  {renderLevelIcon(lv.icon, 44)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] uppercase tracking-[0.16em] font-black text-gd">Nível atual</p>
                  <h2 className="font-serif text-xl sm:text-2xl font-black text-dk dark:text-white">{lv.name}</h2>
                  <p className="text-[11px] text-gr dark:text-white/60 mt-1">{lv.desc}</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="rounded-2xl border border-white/10 bg-black/6 dark:bg-white/6 p-3">
                  <p className="text-[9px] uppercase tracking-[0.14em] font-black text-gr dark:text-white/55">Pontos totais</p>
                  <p className="text-2xl font-black font-serif text-dk dark:text-white mt-1">{totalXP}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/6 dark:bg-white/6 p-3">
                  <p className="text-[9px] uppercase tracking-[0.14em] font-black text-gr dark:text-white/55">Força</p>
                  <p className="mt-1 flex items-center gap-1.5 text-2xl font-black font-serif text-dk dark:text-white">
                    <span className="text-gm"><StrengthXPIcon /></span>
                    {xpPhysical}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/6 dark:bg-white/6 p-3">
                  <p className="text-[9px] uppercase tracking-[0.14em] font-black text-gr dark:text-white/55">Mente</p>
                  <p className="mt-1 flex items-center gap-1.5 text-2xl font-black font-serif text-dk dark:text-white">
                    <span className="text-gd"><SerenityXPIcon /></span>
                    {xpMental}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] uppercase tracking-[0.13em] font-black text-gr dark:text-white/55">
                    Próximo nível: <span className="text-gd">{lN.name}</span>
                  </p>
                  <p className="text-[11px] font-black text-gd">{xpPct}%</p>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${xpPct}%` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    className="h-full rounded-full bg-linear-to-r from-gd via-gm to-gl"
                  />
                </div>
                <p className="text-[10px] text-gr dark:text-white/60 text-right">
                  {xpNeed > 0 ? (
                    <>
                      Faltam <span className="font-black text-gd">{Math.max(0, xpNeed - xpIn)} pontos</span> para {lN.name}
                    </>
                  ) : (
                    <>Nível máximo alcançado</>
                  )}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 self-start">
            {quickStats.map((stat) => (
              <button
                key={stat.label}
                onClick={stat.onClick}
                className={cn(
                  glassCardClass,
                  'relative overflow-hidden p-4 text-left transition-all select-none',
                  stat.onClick ? 'cursor-pointer hover:-translate-y-1 hover:shadow-lg active:scale-95' : 'cursor-default'
                )}
              >
                <CardGlow />
                <div className="relative z-10">
                  <div className={cn('inline-flex items-center justify-center rounded-xl border p-2', stat.tone)}>
                    {stat.icon}
                  </div>
                  <p className="mt-3 text-2xl font-black font-serif text-dk dark:text-white leading-none">{stat.value}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.12em] font-black text-gd">{stat.label}</p>
                  <p className="text-[10px] text-gr dark:text-white/60 mt-0.5">{stat.helper}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Streak Shields — Fase 8.3 */}
      <motion.section variants={itemVariants} className={cn(glassCardClass, 'relative overflow-hidden app-card-compact')}>
        <CardGlow />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-gd/35 bg-gd/12 p-2 text-gd">
                <Shield size={16} />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-serif text-base font-black text-dk dark:text-white">Escudos de Sequência</h3>
                  <button
                    type="button"
                    onClick={() => { triggerHaptic('light'); setShowShieldInfo((v) => !v); }}
                    className="p-1 rounded-lg text-gr/60 hover:text-gd transition-colors"
                    aria-label="Como funcionam os escudos"
                  >
                    <Info size={14} />
                  </button>
                </div>
                <p className="text-[10px] uppercase tracking-[0.14em] font-bold text-gr dark:text-white/55">
                  Protege contra dias perdidos
                </p>
              </div>
            </div>
            <span className="text-[10px] font-black text-gd bg-gd/10 px-2.5 py-1 rounded-full">{shields}/3</span>
          </div>

          {/* Popover Explicativo de Escudos — Fase 8.3 */}
          <AnimatePresence>
            {showShieldInfo && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4 overflow-hidden rounded-2xl border border-gd/25 bg-gd/8 p-3.5 space-y-2 text-[11px] text-gr dark:text-white/65"
              >
                <p className="font-bold text-gd text-xs">🛡️ Como funcionam os Escudos de Sequência:</p>
                <p>• <strong>Proteção Automática:</strong> Se você não registrar atividade em um dia, 1 escudo é consumido e sua sequência não zera.</p>
                <p>• <strong>Conquista Contínua:</strong> Você ganha 1 escudo a cada 7 dias de sequência ininterrupta.</p>
                <p>• <strong>Limite Máximo:</strong> Você pode acumular até 3 escudos simultâneos.</p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center gap-3 mb-4">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.1 }}
                className={cn(
                  'flex-1 flex flex-col items-center gap-1 p-3 rounded-2xl border transition-all',
                  i < shields
                    ? 'bg-gd/10 border-gd/30 text-gd'
                    : 'bg-black/3 dark:bg-white/3 border-black/5 dark:border-white/8 text-gr/30'
                )}
              >
                <Shield size={24} strokeWidth={i < shields ? 2 : 1} />
                <span className="text-[9px] font-black uppercase">{i < shields ? 'Ativo' : 'Vazio'}</span>
              </motion.div>
            ))}
          </div>

          <p className="text-[11px] text-gr dark:text-white/55 leading-relaxed">
            Ganhe escudos completando <span className="font-black text-gd">7 dias seguidos</span>. Cada escudo protege sua sequência por um dia perdido — sem zerar do zero.
          </p>

          {streak >= 7 && shields < 3 && (
            <button
              onClick={handleRedeemShield}
              className="mt-3 w-full py-2.5 rounded-xl bg-linear-to-r from-gd to-gm text-white text-xs font-black shadow-md shadow-gd/20 active:scale-95 transition-all select-none hover:opacity-95"
            >
              ✨ Resgatar escudo de sequência ({streak} dias)
            </button>
          )}
        </div>
      </motion.section>

      {/* Próximo Badge a Desbloquear — Fase 8.2 */}
      {nextBadgeToUnlock && (
        <motion.section variants={itemVariants} className={cn(glassCardClass, 'relative overflow-hidden p-4 sm:p-5')}>
          <CardGlow />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 flex items-center justify-center shrink-0 opacity-60">
                {nextBadgeToUnlock.icon('#888')}
              </div>
              <div>
                <span className="text-[9px] font-black uppercase tracking-[2px] text-gd">Próxima Conquista</span>
                <h4 className="text-sm font-black text-dk dark:text-white">{nextBadgeToUnlock.name}</h4>
                <p className="text-xs text-gr dark:text-white/55 mt-0.5">{nextBadgeToUnlock.desc}</p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('perfil')}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gd/10 hover:bg-gd/15 text-gd text-xs font-black transition-all active:scale-95 select-none shrink-0"
            >
              <Award size={14} />
              Ver Badges
            </button>
          </div>
        </motion.section>
      )}

      <motion.section variants={itemVariants} className="grid grid-cols-1 xl:grid-cols-[1.35fr_1fr] gap-5">
        <div className={cn(glassCardClass, 'relative overflow-hidden app-card-default')}>
          <CardGlow />
          <div className="relative z-10">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl border border-gd/35 bg-gd/12 p-2 text-gd">
                <TrendingUp size={16} />
              </div>
              <div>
                <h3 className="font-serif text-lg font-black text-dk dark:text-white">Roadmap de evolução</h3>
                <p className="text-[10px] uppercase tracking-[0.14em] font-bold text-gr dark:text-white/55">
                  Sua progressão de níveis
                </p>
              </div>
            </div>

            <div className="relative space-y-3 before:absolute before:left-[17px] before:top-4 before:h-[calc(100%-34px)] before:w-0.5 before:bg-linear-to-b before:from-gd/55 before:to-transparent">
              {LEVELS.map((level, index) => {
                const isCurrent = index === lIdx;
                const isPast = index < lIdx;
                return (
                  <article
                    key={level.name}
                    className={cn(
                      'relative flex items-start gap-3 rounded-2xl border p-3 transition-all',
                      isCurrent
                        ? 'border-gd/35 bg-gd/10'
                        : isPast
                          ? 'border-gd/20 bg-black/4 dark:bg-white/4'
                          : 'border-white/10 bg-black/3 dark:bg-white/3 opacity-65'
                    )}
                  >
                    <div
                      className={cn(
                        'z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border',
                        isCurrent
                          ? 'border-gd bg-gd text-white'
                          : isPast
                            ? 'border-gd/40 bg-gd/15 text-gd'
                            : 'border-white/15 bg-black/5 dark:bg-white/5 text-gr'
                      )}
                    >
                      {renderLevelIcon(level.icon, 15)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className={cn('text-sm font-black', isCurrent ? 'text-gd' : 'text-dk dark:text-white')}>
                          {level.name}
                        </p>
                        <span className="rounded-full border border-white/10 bg-black/5 dark:bg-white/5 px-2 py-0.5 text-[9px] font-bold text-gr dark:text-white/55">
                          {level.min === 0 ? '0' : `${level.min}+`} XP
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-gr dark:text-white/60">{level.desc}</p>
                      {isCurrent && (
                        <p className="mt-1 text-[10px] font-black uppercase tracking-[0.12em] text-gd">
                          Você está aqui
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>

        <div className={cn(glassCardClass, 'relative overflow-hidden app-card-default')}>
          <CardGlow />
          <div className="relative z-10">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl border border-gm/35 bg-gm/12 p-2 text-gm">
                <Sparkles size={16} />
              </div>
              <div>
                <h3 className="font-serif text-lg font-black text-dk dark:text-white">Missões</h3>
                <p className="text-[10px] uppercase tracking-[0.14em] font-bold text-gr dark:text-white/55">
                  Complete para ganhar pontos extras
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {MISSIONS.map((mission) => {
                const progress = missionProgress(mission as MissionItem);
                const done = progress >= mission.target;
                const percentage = Math.min(100, Math.round((progress / mission.target) * 100));
                return (
                  <article
                    key={mission.id}
                    className={cn(
                      'rounded-2xl border p-3 transition-all',
                      done ? 'border-gd/30 bg-gd/10' : 'border-white/10 bg-black/3 dark:bg-white/3'
                    )}
                  >
                    <div className="flex items-start gap-2.5">
                      <div
                        className={cn(
                          'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border',
                          done ? 'border-gd bg-gd text-white' : 'border-white/15 bg-black/5 dark:bg-white/5 text-gr'
                        )}
                      >
                        {done ? <CheckCircle2 size={15} /> : getMissionIcon(mission.id)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-[13px] font-black text-dk dark:text-white leading-tight">{mission.title}</h4>
                          <span
                            className={cn(
                              'rounded-full px-2 py-0.5 text-[9px] font-black shrink-0',
                              done ? 'bg-gd text-white' : 'bg-gd/15 text-gd'
                            )}
                          >
                            {done ? 'Concluída' : `+${mission.xp} XP`}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-gr dark:text-white/60">{mission.desc}</p>
                        <div className="mt-2 flex items-center gap-2">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${percentage}%` }}
                              transition={{ duration: 0.8, ease: 'easeOut' }}
                              className={cn('h-full rounded-full', done ? 'bg-gd' : 'bg-linear-to-r from-gd to-gm')}
                            />
                          </div>
                          <span className="text-[10px] font-black text-gd min-w-[34px] text-right">
                            {progress}/{mission.target}
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </motion.section>

      <motion.section variants={itemVariants} className={cn(glassCardClass, 'relative overflow-hidden app-card-default')}>
        <CardGlow />
        <div className="relative z-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="rounded-xl border border-[#3A86FF]/35 bg-[#3A86FF]/12 p-2 text-[#3A86FF]">
                <CalendarDays size={16} />
              </div>
              <div>
                <h3 className="font-serif text-lg font-black text-dk dark:text-white">Histórico na Agenda</h3>
                <p className="mt-1 max-w-[58ch] text-[12px] leading-relaxed text-gr dark:text-white/60">
                  Dados semanais, check-ins, sono, humor e dias concluídos ficam reunidos na Agenda.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={openAgendaHistory}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gd px-4 py-3 text-sm font-black text-white shadow-lg shadow-gd/20 transition hover:opacity-90"
            >
              Abrir Agenda
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </motion.section>

      <motion.div variants={itemVariants} className="mx-auto max-w-lg border-t border-black/5 pt-3 text-center dark:border-white/5">
        <Sparkles size={14} className="mx-auto mb-2 text-gd opacity-30" />
        <p className="font-serif text-[13px] italic leading-relaxed text-gr dark:text-white/40">
          "Consistência é o segredo que os campeões guardam."
        </p>
      </motion.div>
    </motion.div>
  );
});

