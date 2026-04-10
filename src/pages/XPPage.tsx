import React, { useMemo } from 'react';
import { useAppContext, DayData } from '../context/AppContext';
import { LEVELS, MISSIONS, TOTAL_TASKS } from '../constants';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from '../components/CardGlow';
import { motion } from 'motion/react';
import {
  Trophy, Flame, CheckCircle2, Heart, Book, Droplets,
  TrendingUp, Moon, Sparkles, Star, ChevronRight, Zap, Target, Footprints
} from 'lucide-react';
import { StrengthXPIcon, SerenityXPIcon } from '../components/Icons';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const XPPage = React.memo(({ setActiveTab }: { setActiveTab: (id: string) => void }) => {
  const { state } = useAppContext();

  const totalXP = state.xp || 0;
  const xpPhysical = state.xpPhysical || 0;
  const xpMental = state.xpMental || 0;

  // Level calculation based on total XP
  const lIdx = useMemo(() => {
    for (let i = LEVELS.length - 1; i >= 0; i--) if (totalXP >= LEVELS[i].min) return i;
    return 0;
  }, [totalXP]);
  const lv = LEVELS[lIdx];
  const lN = LEVELS[Math.min(lIdx + 1, LEVELS.length - 1)];
  const xpIn = totalXP - lv.min;
  const xpNeed = lN.min - lv.min;
  const xpPct = xpNeed > 0 ? Math.min(100, Math.round((xpIn / xpNeed) * 100)) : 100;

  // Streak & today progress
  const today = useMemo(() => new Date(), []);
  const startDate = useMemo(() => new Date(state.startDate + 'T00:00:00'), [state.startDate]);
  const daysInMonth = useMemo(() => new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate(), [today]);
  const currentDay = useMemo(() => {
    const diff = Math.abs(today.getTime() - startDate.getTime());
    return Math.min(daysInMonth, Math.floor(diff / 86400000) + 1);
  }, [today, startDate, daysInMonth]);

  const streak = useMemo(() => {
    let s = 0;
    for (let d = currentDay; d >= 1; d--) {
      if (state.days[String(d)]?.completed) s++;
      else break;
    }
    return s;
  }, [currentDay, state.days]);

  const dayData = useMemo(() =>
    (state.days[String(currentDay)] as DayData) || { tasks: new Array(24).fill(false), completed: false },
    [state.days, currentDay]
  );
  const todayPct = useMemo(() =>
    Math.round((dayData.tasks.filter(Boolean).length / TOTAL_TASKS) * 100),
    [dayData]
  );

  const totalDaysCompleted = useMemo(() =>
    (Object.values(state.days) as DayData[]).filter(d => d.completed).length,
    [state.days]
  );

  // Chart data
  const chartData = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (6 - i));
      const key = d.toISOString().split('T')[0];
      const checkin = state.dailyCheckins?.[key] || {};
      const label = d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
      return {
        day: label.charAt(0).toUpperCase() + label.slice(1),
        humor: (checkin as any).mood || 0,
        sono: (checkin as any).sleepHours || 0,
      };
    });
  }, [state.dailyCheckins, today]);

  const hasMood = chartData.some(d => d.humor > 0);
  const hasSleep = chartData.some(d => d.sono > 0);

  // Missions
  const getMissionProgress = (m: any): number => {
    if (m.id === 'w1') return (Object.values(state.days) as DayData[]).filter(d => d.completed).length;
    if (m.id === 'w2') return (Object.values(state.days) as DayData[]).filter(d => d.mood > 0).length;
    if (m.id === 'w3') return Object.keys(state.diary).length;
    if (m.id === 'w4') {
      let c = 0;
      (Object.values(state.days) as DayData[]).forEach(d => { if (d.tasks?.[4]) c++; });
      return c;
    }
    if (m.id === 'w5') return (Object.values(state.dailyCheckins || {}) as Array<{ steps?: number }>).reduce((max, checkin) => Math.max(max, checkin.steps || 0), 0);
    return 0;
  };

  const getMissionIcon = (id: string) => {
    switch (id) {
      case 'w1': return <CheckCircle2 size={18} />;
      case 'w2': return <Heart size={18} />;
      case 'w3': return <Book size={18} />;
      case 'w4': return <Droplets size={18} />;
      case 'w5': return <Footprints size={18} />;
      default: return <Star size={18} />;
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } }
  };
  const itemVariants = {
    hidden: { y: 16, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { duration: 0.3 } }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="w-full max-w-7xl mx-auto space-y-8 pb-24 pt-2"
    >
      {/* ── Header ── */}
      <motion.div variants={itemVariants} className="flex flex-col gap-1">
        <h1 className="text-3xl font-black text-dk dark:text-white flex items-center gap-3">
          <Trophy className="text-gd" size={32} />
          Progresso
        </h1>
        <p className="text-gr font-medium">Sua evolução completa no ZenFit</p>
      </motion.div>

      {/* ── Hero: Nível Atual ── */}
      <motion.div variants={itemVariants}>
        <div className={cn(glassCardClass, "p-7 sm:p-9 relative overflow-hidden")}>
          <CardGlow />
          {/* Background radial glow */}
          <div className="absolute inset-0 bg-gradient-to-br from-gd/8 via-transparent to-gm/5 pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-8">
            {/* Level icon + name */}
            <div className="flex flex-col items-center gap-3 shrink-0">
              <div className="w-24 h-24 rounded-3xl bg-gd/10 border-2 border-gd/20 flex items-center justify-center text-gd shadow-xl">
                {React.cloneElement(lv.icon as React.ReactElement<{ size?: number }>, { size: 56 })}
              </div>
              <div className="text-center">
                <div className="text-[10px] font-black tracking-[3px] uppercase text-gd">Nível Atual</div>
                <div className="font-serif text-2xl font-black text-dk dark:text-white">{lv.name}</div>
                <div className="text-[11px] text-gr font-medium mt-0.5">{lv.desc}</div>
              </div>
            </div>

            {/* XP + progress */}
            <div className="flex-1 w-full space-y-6">
              {/* XP Numbers row */}
              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col items-center p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5">
                  <div className="text-2xl font-black font-serif text-dk dark:text-white">{totalXP}</div>
                  <div className="text-[9px] font-bold uppercase tracking-widest text-gd mt-0.5">XP Total</div>
                </div>
                <div className="flex flex-col items-center p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-gm"><StrengthXPIcon /></span>
                    <div className="text-2xl font-black font-serif text-dk dark:text-white">{xpPhysical}</div>
                  </div>
                  <div className="text-[9px] font-bold uppercase tracking-widest text-gm">XP Físico</div>
                </div>
                <div className="flex flex-col items-center p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-gd"><SerenityXPIcon /></span>
                    <div className="text-2xl font-black font-serif text-dk dark:text-white">{xpMental}</div>
                  </div>
                  <div className="text-[9px] font-bold uppercase tracking-widest text-gd">XP Mental</div>
                </div>
              </div>

              {/* Progress to next level */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="text-[11px] font-bold text-gr uppercase tracking-wider">
                    Próximo nível: <span className="text-gd">{lN.name}</span>
                  </div>
                  <div className="text-[11px] font-black text-gd">{xpPct}%</div>
                </div>
                <div className="h-3 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden shadow-inner">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${xpPct}%` }}
                    transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
                    className="h-full rounded-full bg-gradient-to-r from-gd via-gm to-gl"
                  />
                </div>
                <div className="text-[10px] text-gr font-medium text-right">
                  Faltam <span className="font-black text-gd">{Math.max(0, xpNeed - xpIn)} XP</span> para {lN.name}
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Stat Cards ── */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: 'Streak', value: streak, unit: streak === 1 ? 'dia' : 'dias',
            icon: <Flame size={22} />, color: 'text-gd', bg: 'bg-gd/10',
            action: () => setActiveTab('calendario')
          },
          {
            label: 'Hoje', value: `${todayPct}%`, unit: 'completo',
            icon: <CheckCircle2 size={22} />, color: 'text-gm', bg: 'bg-gm/10',
            action: () => setActiveTab('checklist')
          },
          {
            label: 'Dias Batidos', value: totalDaysCompleted, unit: 'dias 100%',
            icon: <Target size={22} />, color: 'text-gd', bg: 'bg-gd/10',
            action: () => setActiveTab('calendario')
          },
          {
            label: 'Missões', value: MISSIONS.filter(m => getMissionProgress(m) >= m.target).length,
            unit: `de ${MISSIONS.length}`, icon: <Star size={22} />, color: 'text-gm', bg: 'bg-gm/10',
            action: undefined
          },
        ].map((s, i) => (
          <motion.div
            key={i}
            onClick={s.action}
            whileHover={s.action ? { y: -3 } : {}}
            className={cn(
              glassCardClass,
              "p-5 flex flex-col gap-2",
              s.action && "cursor-pointer hover:shadow-lg transition-all group"
            )}
          >
            <CardGlow />
            <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center shrink-0", s.bg, s.color)}>
              {s.icon}
            </div>
            <div>
              <div className="text-2xl font-black font-serif text-dk dark:text-white leading-none">{s.value}</div>
              <div className="text-[9px] font-bold uppercase tracking-widest text-gr mt-0.5">{s.unit}</div>
              <div className="text-[10px] font-bold text-gd tracking-wide uppercase mt-1">{s.label}</div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* ── Two-column: Roadmap + Missões ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1.5fr] gap-6">

        {/* Roadmap de Evolução */}
        <motion.div variants={itemVariants}>
          <div className={cn(glassCardClass, "p-6 sm:p-8 h-full")}>
            <div className="flex items-center gap-3 mb-7">
              <div className="w-10 h-10 rounded-2xl bg-gp flex items-center justify-center text-gd">
                <TrendingUp size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-dk dark:text-white">Roadmap de Evolução</h2>
                <p className="text-[10px] text-gr font-medium uppercase tracking-wider">Sua jornada de níveis</p>
              </div>
            </div>

            <div className="relative space-y-4 before:absolute before:left-[19px] before:top-5 before:h-[calc(100%-40px)] before:w-0.5 before:bg-gradient-to-b before:from-gd/60 before:via-gd/20 before:to-transparent">
              {LEVELS.map((l, i) => {
                const isPast = i < lIdx;
                const isCurrent = i === lIdx;
                const isFuture = i > lIdx;
                return (
                  <div
                    key={i}
                    className={cn(
                      "relative flex items-start gap-4 transition-all duration-300",
                      isFuture && "opacity-40"
                    )}
                  >
                    {/* Node */}
                    <div className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center shrink-0 z-10 border-2 transition-all",
                      isCurrent
                        ? "bg-gd text-white border-white dark:border-sb shadow-[0_0_20px_color-mix(in_srgb,var(--theme-gd)_40%,transparent)] scale-110"
                        : isPast
                          ? "bg-gd/10 text-gd border-gd/40"
                          : "bg-white/30 dark:bg-white/5 text-gr border-white/20 dark:border-white/10"
                    )}>
                      {React.cloneElement(l.icon as React.ReactElement<{ size?: number }>, { size: isCurrent ? 20 : 17 })}
                    </div>

                    {/* Card */}
                    <div className={cn(
                      "flex-1 p-4 rounded-2xl border transition-all",
                      isCurrent
                        ? "bg-gradient-to-br from-gd/10 to-gm/5 border-gd/30 shadow-sm"
                        : "bg-black/3 dark:bg-white/3 border-transparent"
                    )}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={cn("text-sm font-black", isCurrent ? "text-gd" : "text-dk dark:text-white")}>
                            {l.name}
                          </span>
                          {isCurrent && (
                            <span className="text-[8px] font-black tracking-widest uppercase px-2 py-0.5 rounded-full bg-gd text-white">
                              VOCÊ ESTÁ AQUI
                            </span>
                          )}
                          {isPast && (
                            <span className="text-[8px] font-black tracking-widest uppercase px-2 py-0.5 rounded-full bg-gd/15 text-gd">
                              ✓ DESBLOQUEADO
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] font-bold text-gr bg-black/5 dark:bg-white/5 px-2 py-0.5 rounded-full whitespace-nowrap">
                          {l.min === 0 ? '0' : `${l.min}+`} XP
                        </span>
                      </div>
                      <p className="text-[11px] text-gr leading-relaxed">{l.desc}</p>
                      {isCurrent && xpNeed > 0 && (
                        <div className="mt-3 pt-3 border-t border-gd/10 space-y-1.5">
                          <div className="flex justify-between text-[9px] font-bold text-gd uppercase tracking-wider">
                            <span>Para {lN.name}</span>
                            <span>{xpPct}%</span>
                          </div>
                          <div className="h-1.5 bg-black/8 dark:bg-white/8 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-gd to-gm rounded-full transition-all duration-1000" style={{ width: `${xpPct}%` }} />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Missões */}
        <motion.div variants={itemVariants}>
          <div className={cn(glassCardClass, "p-6 sm:p-8 h-full")}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-2xl bg-gp flex items-center justify-center text-gd">
                <Sparkles size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-dk dark:text-white">Missões</h2>
                <p className="text-[10px] text-gr font-medium uppercase tracking-wider">Complete e ganhe XP bônus</p>
              </div>
            </div>

            <div className="space-y-3">
              {MISSIONS.map(m => {
                const prog = getMissionProgress(m);
                const done = prog >= m.target;
                const pct = Math.min(100, Math.round((prog / m.target) * 100));
                return (
                  <div
                    key={m.id}
                    className={cn(
                      "flex gap-3.5 p-4 rounded-2xl border-2 transition-all duration-300",
                      done
                        ? "bg-gradient-to-br from-gd/10 to-gm/5 border-gd/25"
                        : "bg-black/3 dark:bg-white/3 border-transparent"
                    )}
                  >
                    {/* Icon */}
                    <div className={cn(
                      "w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border-2 transition-all mt-0.5",
                      done
                        ? "bg-gd border-gd text-white shadow-sm"
                        : "bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 text-gr"
                    )}>
                      {done ? <CheckCircle2 size={17} /> : getMissionIcon(m.id)}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-0.5">
                        <div className="text-[13px] font-bold text-dk dark:text-white leading-tight">{m.title}</div>
                        <span className={cn(
                          "text-[9px] font-black px-2 py-0.5 rounded-full shrink-0",
                          done ? "bg-gd text-white" : "bg-gp text-gd"
                        )}>
                          {done ? '✓ CONCLUÍDA' : `+${m.xp} XP`}
                        </span>
                      </div>
                      <p className="text-[11px] text-gr leading-tight mb-2">{m.desc}</p>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-black/8 dark:bg-white/8 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.8, ease: 'easeOut' }}
                            className={cn("h-full rounded-full", done ? "bg-gd" : "bg-gradient-to-r from-gd to-gm")}
                          />
                        </div>
                        <span className="text-[10px] font-black text-gd min-w-[32px] text-right">{prog}/{m.target}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>

      {/* ── Gráficos Semanais ── */}
      <motion.div variants={itemVariants}>
        <div className={cn(glassCardClass, "p-6 sm:p-8")}>
          <div className="flex items-center justify-between mb-7">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gp flex items-center justify-center text-gd">
                <TrendingUp size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-dk dark:text-white">Histórico Semanal</h2>
                <p className="text-[10px] text-gr font-medium uppercase tracking-wider">Últimos 7 dias de dados</p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('mental')}
              className="text-[10px] font-bold text-gd flex items-center gap-1 hover:opacity-70 transition-opacity"
            >
              Ver mais <ChevronRight size={12} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Humor */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Heart size={13} className="text-gd" />
                <span className="text-[10px] font-bold text-gr uppercase tracking-wider">Humor da Semana (1–5)</span>
              </div>
              {hasMood ? (
                <ResponsiveContainer width="100%" height={110}>
                  <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -30, bottom: 0 }}>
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
                      contentStyle={{ background: 'var(--color-cd)', border: '1px solid var(--theme-gl)', borderRadius: 12, fontSize: 11 }}
                      labelStyle={{ color: 'var(--color-dk)' }}
                    />
                    <Area type="monotone" dataKey="humor" stroke="var(--theme-gd)" strokeWidth={2} fill="url(#humorGradXP)" dot={{ r: 3, fill: 'var(--theme-gd)' }} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[110px] flex flex-col items-center justify-center gap-2 bg-black/3 dark:bg-white/3 rounded-2xl border border-black/5 dark:border-white/5">
                  <Heart size={20} className="text-gr/40" />
                  <p className="text-[11px] text-gr/60 font-medium text-center">
                    Registre seu humor no Diário para ver o gráfico
                  </p>
                </div>
              )}
            </div>

            {/* Sono */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Moon size={13} className="text-gm" />
                <span className="text-[10px] font-bold text-gr uppercase tracking-wider">Sono da Semana (horas)</span>
              </div>
              {hasSleep ? (
                <ResponsiveContainer width="100%" height={110}>
                  <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -30, bottom: 0 }}>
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
                      contentStyle={{ background: 'var(--color-cd)', border: '1px solid var(--theme-gl)', borderRadius: 12, fontSize: 11 }}
                      labelStyle={{ color: 'var(--color-dk)' }}
                      formatter={(v: any) => [`${v}h`, 'Sono']}
                    />
                    <Area type="monotone" dataKey="sono" stroke="var(--theme-gm)" strokeWidth={2} fill="url(#sonoGradXP)" dot={{ r: 3, fill: 'var(--theme-gm)' }} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[110px] flex flex-col items-center justify-center gap-2 bg-black/3 dark:bg-white/3 rounded-2xl border border-black/5 dark:border-white/5">
                  <Moon size={20} className="text-gr/40" />
                  <p className="text-[11px] text-gr/60 font-medium text-center">
                    Registre seu sono na Agenda para ver o gráfico
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Footer Quote ── */}
      <motion.div variants={itemVariants} className="text-center pt-2 border-t border-black/5 dark:border-white/5 max-w-lg mx-auto">
        <Sparkles size={14} className="text-gd mx-auto mb-2 opacity-30" />
        <p className="font-serif text-[13px] italic text-gr dark:text-white/40 leading-relaxed">
          "Consistência é o segredo que os campeões guardam."
        </p>
      </motion.div>
    </motion.div>
  );
});
