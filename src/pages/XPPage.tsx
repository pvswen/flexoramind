import React, { useMemo } from 'react';
import { useAppContext, DayData } from '../context/AppContext';
import { LEVELS, MISSIONS, TOTAL_TASKS } from '../constants';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from '../components/CardGlow';
import { motion } from 'motion/react';
import {
  Trophy,
  Flame,
  CheckCircle2,
  Heart,
  Book,
  Droplets,
  TrendingUp,
  Moon,
  Sparkles,
  Star,
  ChevronRight,
  Target,
  Footprints,
  Shield,
} from 'lucide-react';
import { StrengthXPIcon, SerenityXPIcon } from '../components/Icons';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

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

export const XPPage = React.memo(({ setActiveTab }: { setActiveTab: (id: string) => void }) => {
  const { state, awardStreakShield } = useAppContext();
  const shields = Math.min(3, state.streakShields ?? 0);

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

  const chartData = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - i));
      const key = date.toISOString().split('T')[0];
      const checkin = state.dailyCheckins?.[key] || {};
      const label = date.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
      return {
        day: label.charAt(0).toUpperCase() + label.slice(1),
        humor: Number((checkin as { mood?: number }).mood || 0),
        sono: Number((checkin as { sleepHours?: number }).sleepHours || 0),
      };
    });
  }, [state.dailyCheckins, today]);

  const hasMood = chartData.some((day) => day.humor > 0);
  const hasSleep = chartData.some((day) => day.sono > 0);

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
      className="mx-auto w-full max-w-7xl space-y-6 pb-24 pt-2"
    >
      <motion.section variants={itemVariants} className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-7')}>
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
                Acompanhe nível, XP, consistência, missões e indicadores semanais em uma visão única.
              </p>
            </div>

            <div className="rounded-3xl border border-white/10 bg-black/5 dark:bg-white/5 p-4 sm:p-5">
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
                  <p className="text-[9px] uppercase tracking-[0.14em] font-black text-gr dark:text-white/55">XP total</p>
                  <p className="text-2xl font-black font-serif text-dk dark:text-white mt-1">{totalXP}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/6 dark:bg-white/6 p-3">
                  <p className="text-[9px] uppercase tracking-[0.14em] font-black text-gr dark:text-white/55">XP físico</p>
                  <p className="mt-1 flex items-center gap-1.5 text-2xl font-black font-serif text-dk dark:text-white">
                    <span className="text-gm"><StrengthXPIcon /></span>
                    {xpPhysical}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/6 dark:bg-white/6 p-3">
                  <p className="text-[9px] uppercase tracking-[0.14em] font-black text-gr dark:text-white/55">XP mental</p>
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
                      Faltam <span className="font-black text-gd">{Math.max(0, xpNeed - xpIn)} XP</span> para {lN.name}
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
                  'relative overflow-hidden p-4 text-left transition-all',
                  stat.onClick ? 'cursor-pointer hover:-translate-y-1 hover:shadow-lg' : 'cursor-default'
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

      {/* Streak Shields */}
      <motion.section variants={itemVariants} className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
        <CardGlow />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-gd/35 bg-gd/12 p-2 text-gd">
                <Shield size={16} />
              </div>
              <div>
                <h3 className="font-serif text-base font-black text-dk dark:text-white">Escudos de Sequência</h3>
                <p className="text-[10px] uppercase tracking-[0.14em] font-bold text-gr dark:text-white/55">
                  Protege contra dias perdidos
                </p>
              </div>
            </div>
            <span className="text-[10px] font-black text-gd bg-gd/10 px-2 py-1 rounded-full">{shields}/3</span>
          </div>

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
              onClick={awardStreakShield}
              className="mt-3 w-full py-2.5 rounded-xl bg-linear-to-r from-gd to-gm text-white text-xs font-black"
            >
              ✨ Resgatar escudo de sequência ({streak} dias)
            </button>
          )}
        </div>
      </motion.section>

      <motion.section variants={itemVariants} className="grid grid-cols-1 xl:grid-cols-[1.35fr_1fr] gap-5">
        <div className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-6')}>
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

        <div className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-6')}>
          <CardGlow />
          <div className="relative z-10">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl border border-gm/35 bg-gm/12 p-2 text-gm">
                <Sparkles size={16} />
              </div>
              <div>
                <h3 className="font-serif text-lg font-black text-dk dark:text-white">Missões</h3>
                <p className="text-[10px] uppercase tracking-[0.14em] font-bold text-gr dark:text-white/55">
                  Complete para ganhar XP bônus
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

      <motion.section variants={itemVariants} className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-6')}>
        <CardGlow />
        <div className="relative z-10">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-[#3A86FF]/35 bg-[#3A86FF]/12 p-2 text-[#3A86FF]">
                <TrendingUp size={16} />
              </div>
              <div>
                <h3 className="font-serif text-lg font-black text-dk dark:text-white">Histórico semanal</h3>
                <p className="text-[10px] uppercase tracking-[0.14em] font-bold text-gr dark:text-white/55">
                  Últimos 7 dias de dados
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('mental')}
              className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.1em] text-gd hover:opacity-70 transition-opacity"
            >
              Ver mais
              <ChevronRight size={12} />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-white/10 bg-black/4 dark:bg-white/4 p-4">
              <div className="mb-3 flex items-center gap-2">
                <Heart size={13} className="text-gd" />
                <span className="text-[10px] font-black uppercase tracking-[0.14em] text-gr dark:text-white/55">
                  Humor da semana (1-5)
                </span>
              </div>
              {hasMood ? (
                <ResponsiveContainer width="100%" height={130}>
                  <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -28, bottom: 0 }}>
                    <defs>
                      <linearGradient id="humorGradXP" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--theme-gd)" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="var(--theme-gd)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,128,128,0.08)" />
                    <XAxis dataKey="day" tick={{ fontSize: 9, fill: 'var(--color-gr)' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 5]} tick={{ fontSize: 9, fill: 'var(--color-gr)' }} />
                    <Tooltip
                      contentStyle={{
                        background: 'var(--color-cd)',
                        border: '1px solid var(--theme-gl)',
                        borderRadius: 12,
                        fontSize: 11,
                      }}
                      labelStyle={{ color: 'var(--color-dk)' }}
                    />
                    <Area type="monotone" dataKey="humor" stroke="var(--theme-gd)" strokeWidth={2} fill="url(#humorGradXP)" dot={{ r: 3, fill: 'var(--theme-gd)' }} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-[130px] flex-col items-center justify-center gap-2 rounded-2xl border border-white/10 bg-black/5 dark:bg-white/5">
                  <Heart size={20} className="text-gr/40" />
                  <p className="max-w-[24ch] text-center text-[11px] font-medium text-gr/60">
                    Registre seu humor no Diário para visualizar o gráfico.
                  </p>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/4 dark:bg-white/4 p-4">
              <div className="mb-3 flex items-center gap-2">
                <Moon size={13} className="text-gm" />
                <span className="text-[10px] font-black uppercase tracking-[0.14em] text-gr dark:text-white/55">
                  Sono da semana (horas)
                </span>
              </div>
              {hasSleep ? (
                <ResponsiveContainer width="100%" height={130}>
                  <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -28, bottom: 0 }}>
                    <defs>
                      <linearGradient id="sonoGradXP" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--theme-gm)" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="var(--theme-gm)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(128,128,128,0.08)" />
                    <XAxis dataKey="day" tick={{ fontSize: 9, fill: 'var(--color-gr)' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 12]} tick={{ fontSize: 9, fill: 'var(--color-gr)' }} />
                    <Tooltip
                      contentStyle={{
                        background: 'var(--color-cd)',
                        border: '1px solid var(--theme-gl)',
                        borderRadius: 12,
                        fontSize: 11,
                      }}
                      labelStyle={{ color: 'var(--color-dk)' }}
                      formatter={(value: number) => [`${value}h`, 'Sono']}
                    />
                    <Area type="monotone" dataKey="sono" stroke="var(--theme-gm)" strokeWidth={2} fill="url(#sonoGradXP)" dot={{ r: 3, fill: 'var(--theme-gm)' }} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-[130px] flex-col items-center justify-center gap-2 rounded-2xl border border-white/10 bg-black/5 dark:bg-white/5">
                  <Moon size={20} className="text-gr/40" />
                  <p className="max-w-[24ch] text-center text-[11px] font-medium text-gr/60">
                    Registre seu sono na Agenda para visualizar o gráfico.
                  </p>
                </div>
              )}
            </div>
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

