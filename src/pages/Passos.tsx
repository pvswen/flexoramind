import React from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  Flame,
  Footprints,
  Lightbulb,
  MapPin,
  Play,
  RefreshCw,
  Sparkles,
  Square,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { useSteps } from '../context/StepsContext';
import { cn, glassCardClass } from '../lib/utils';
import { PageHero } from '../components/PageHero';
import { CardGlow } from '../components/CardGlow';
import { triggerHaptic } from '../utils/haptic';
import { localDateKey } from '../utils/dateKey';
import { useLocalDateKey } from '../hooks/useLocalDateKey';
import { stepsToCalories, stepsToDistanceKm } from '../utils/healthCalculations';

const DAILY_GOAL = 6000;
const ACTIVE_STREAK_THRESHOLD = 2000;

const CHALLENGES = [
  {
    id: 'start',
    title: 'Passo de Entrada',
    description: 'Meta leve para manter consistência no dia.',
    target: 3000,
  },
  {
    id: 'core',
    title: 'Meta FlexoraMind',
    description: 'Volume equilibrado para saúde e condicionamento.',
    target: 6000,
  },
  {
    id: 'boost',
    title: 'Desafio Turbo',
    description: 'Meta avançada para aumentar gasto calórico e resistência.',
    target: 9000,
  },
];

function getWeekData(dailyCheckins?: Record<string, { steps?: number }>) {
  const data: { key: string; label: string; steps: number }[] = [];

  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date();
    date.setDate(date.getDate() - offset);
    const key = localDateKey(date);
    const label = date
      .toLocaleDateString('pt-BR', { weekday: 'short' })
      .replace('.', '')
      .trim();
    const steps = dailyCheckins?.[key]?.steps || 0;
    data.push({ key, label, steps });
  }

  return data;
}

export const Passos = React.memo(({
  setActiveTab,
  setActiveSubTab,
}: {
  setActiveTab: (tab: string) => void;
  setActiveSubTab: (tab: string | null) => void;
}) => {
  const { state, awardXP, updateDailyCheckin } = useAppContext();
  const stepTracking = useSteps();
  const { isMobileWeb, isTracking, statusText, startTracking, stopTracking, resetSteps } = stepTracking;

  const todayKey = useLocalDateKey();
  const savedTodaySteps = state.dailyCheckins?.[todayKey]?.steps || 0;
  const todaySteps = Math.max(savedTodaySteps, stepTracking.steps);
  const xpAlreadyAwarded = !!state.dailyCheckins?.[todayKey]?.stepsXpAwarded;
  const xpAwardedRef = React.useRef<string | null>(null);

  // O prêmio fica gravado no dia: antes cada visita à tela dava mais +20 XP (B11).
  React.useEffect(() => {
    if (todaySteps >= DAILY_GOAL && !xpAlreadyAwarded && xpAwardedRef.current !== todayKey) {
      xpAwardedRef.current = todayKey;
      updateDailyCheckin(todayKey, { stepsXpAwarded: true });
      triggerHaptic('success');
      awardXP(20, 'Meta de passos atingida (6.000 passos)', 'physical');
    }
  }, [todaySteps, xpAlreadyAwarded, todayKey, awardXP, updateDailyCheckin]);

  const mergedCheckins = React.useMemo(
    () => ({
      ...(state.dailyCheckins || {}),
      [todayKey]: {
        ...(state.dailyCheckins?.[todayKey] || { date: todayKey }),
        steps: todaySteps,
      },
    }),
    [state.dailyCheckins, todayKey, todaySteps],
  );

  const weekData = React.useMemo(() => getWeekData(mergedCheckins), [mergedCheckins]);
  const weeklyTotal = React.useMemo(() => weekData.reduce((sum, day) => sum + day.steps, 0), [weekData]);
  const weeklyAverage = React.useMemo(() => Math.round(weeklyTotal / weekData.length), [weeklyTotal, weekData.length]);
  const activeDays = React.useMemo(
    () => weekData.filter((day) => day.steps >= ACTIVE_STREAK_THRESHOLD).length,
    [weekData],
  );
  const streak = React.useMemo(() => {
    let count = 0;

    for (let offset = 0; offset < 60; offset += 1) {
      const date = new Date();
      date.setDate(date.getDate() - offset);
      const key = localDateKey(date);
      const steps = mergedCheckins?.[key]?.steps || 0;

      if (steps >= ACTIVE_STREAK_THRESHOLD) {
        count += 1;
      } else {
        break;
      }
    }

    return count;
  }, [mergedCheckins]);
  const bestDay = React.useMemo(() => {
    if (weekData.length === 0) return { label: '--', steps: 0 };
    return weekData.reduce((best, day) => (day.steps > best.steps ? day : best), weekData[0]);
  }, [weekData]);
  const goalProgress = Math.min(100, Math.round((todaySteps / DAILY_GOAL) * 100));
  const recommendedTarget = React.useMemo(() => {
    if (weeklyAverage < 2500) return 3000;
    if (weeklyAverage < 5500) return 6000;
    return 9000;
  }, [weeklyAverage]);

  const challengeItems = React.useMemo(
    () =>
      CHALLENGES.map((challenge) => {
        const progress = Math.min(100, Math.round((todaySteps / challenge.target) * 100));

        return {
          ...challenge,
          progress,
          completed: todaySteps >= challenge.target,
          remaining: Math.max(0, challenge.target - todaySteps),
          isRecommended: challenge.target === recommendedTarget,
        };
      }),
    [recommendedTarget, todaySteps],
  );
  const openAgendaHistory = () => {
    setActiveSubTab('passos-historico');
    setActiveTab('calendario');
  };

  const tips = React.useMemo(() => {
    const paceTip =
      todaySteps < 2000
        ? 'Comece com 3 caminhadas curtas de 8 a 10 minutos ao longo do dia.'
        : todaySteps < DAILY_GOAL
          ? 'Você está no caminho. Uma caminhada leve de 15 a 20 minutos já chega perto da meta.'
          : 'Excelente ritmo hoje. Mantenha pausas ativas para não sobrecarregar.';

    return [
      {
        title: 'Ritmo do dia',
        description: paceTip,
      },
      {
        title: 'Estratégia prática',
        description: 'Use lembretes a cada hora para levantar e caminhar um pouco.',
      },
      {
        title: 'Meta sugerida',
        description: `Com média semanal de ${weeklyAverage.toLocaleString('pt-BR')} passos, sua meta recomendada hoje é ${recommendedTarget.toLocaleString('pt-BR')} passos.`,
      },
    ];
  }, [recommendedTarget, todaySteps, weeklyAverage]);

  return (
    <div className="passos-page-shell passos-theme-page w-full">
      <div className="passos-theme-bg-clone relative w-full">
        <div className="passos-content-shell mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 sm:px-6 md:gap-8 md:px-8 lg:px-10 pb-[calc(13rem+env(safe-area-inset-bottom))] sm:pb-[calc(8rem+env(safe-area-inset-bottom))] pt-2 md:pt-4">
          <PageHero
            eyebrow="Passos"
            title="Painel de movimento"
            description="Acompanhe o volume do dia, a consistência semanal e a meta recomendada sem perder o ritmo da rotina."
            icon={Footprints}
            metrics={[
              {
                icon: Footprints,
                label: 'Hoje',
                value: todaySteps.toLocaleString('pt-BR'),
                helper: `${goalProgress}% da meta diária`,
              },
              {
                icon: BarChart3,
                label: 'Média',
                value: weeklyAverage.toLocaleString('pt-BR'),
                helper: 'passos por dia',
              },
              {
                icon: Flame,
                label: 'Sequência',
                value: streak,
                helper: 'dias ativos',
              },
              {
                icon: Target,
                label: 'Meta ideal',
                value: recommendedTarget.toLocaleString('pt-BR'),
                helper: 'sugestão de hoje',
              },
            ]}
          >
            <div className="space-y-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-gr">
                  <span>{goalProgress}% concluído</span>
                  <span>{DAILY_GOAL.toLocaleString('pt-BR')} passos</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-black/6 dark:bg-white/6">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-gd via-gl to-gm transition-[width] duration-500 ease-out"
                    style={{ width: `${goalProgress}%` }}
                  />
                </div>
              </div>

              {isMobileWeb && (
                <div className="hidden flex-col gap-2 sm:flex sm:flex-row sm:items-center">
                  <p className="text-xs font-semibold text-gr sm:flex-1">{statusText}</p>
                  <div className="flex items-center gap-2">
                    {!isTracking ? (
                      <button
                        type="button"
                        onClick={() => startTracking()}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gd px-4 py-3 text-sm font-black text-white shadow-md shadow-gd/20 transition-[opacity,transform] duration-300 hover:opacity-95 active:scale-[0.98] sm:flex-none"
                      >
                        <Play size={15} />
                        Iniciar
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => stopTracking()}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-red-700 px-4 py-3 text-sm font-black text-white shadow-md shadow-red-700/20 transition-[opacity,transform] duration-300 hover:opacity-95 active:scale-[0.98] sm:flex-none"
                      >
                        <Square size={15} />
                        Parar
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => resetSteps()}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-black/8 bg-black/4 text-gr transition-[background-color,transform] duration-300 active:scale-[0.98] dark:border-white/8 dark:bg-white/4 dark:text-white/60"
                      title="Zerar passos"
                      aria-label="Zerar passos"
                    >
                      <RefreshCw size={14} />
                    </button>
                  </div>
                </div>
              )}
              {isMobileWeb && typeof document !== 'undefined' && createPortal(
                // No celular os controles ficam fixos acima da barra de navegação, sempre ao alcance (M5).
                <div className="fixed inset-x-3 z-[104] mx-auto flex max-w-lg items-center gap-2 rounded-2xl border border-black/8 bg-sb/95 p-2 shadow-lg backdrop-blur bottom-[calc(env(safe-area-inset-bottom)+92px)] dark:border-white/10 sm:hidden">
                  <p className="min-w-0 flex-1 truncate pl-1 text-xs font-semibold text-gr" aria-live="polite">{isTracking ? `${todaySteps.toLocaleString('pt-BR')} passos · ${statusText}` : statusText}</p>
                  <div className="flex items-center gap-2">
                    {!isTracking ? (
                      <button
                        type="button"
                        onClick={() => startTracking()}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gd px-4 py-3 text-sm font-black text-white shadow-md shadow-gd/20 transition-[opacity,transform] duration-300 hover:opacity-95 active:scale-[0.98] sm:flex-none"
                      >
                        <Play size={15} />
                        Iniciar
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => stopTracking()}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-red-700 px-4 py-3 text-sm font-black text-white shadow-md shadow-red-700/20 transition-[opacity,transform] duration-300 hover:opacity-95 active:scale-[0.98] sm:flex-none"
                      >
                        <Square size={15} />
                        Parar
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => resetSteps()}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-black/8 bg-black/4 text-gr transition-[background-color,transform] duration-300 active:scale-[0.98] dark:border-white/8 dark:bg-white/4 dark:text-white/60"
                      title="Zerar passos"
                      aria-label="Zerar passos"
                    >
                      <RefreshCw size={14} />
                    </button>
                  </div>
                </div>,
                document.body,
              )}
            </div>
          </PageHero>

          {/* ── Anel Circular SVG e Stat Cards — Fases 7.1 e 7.4 ── */}
          <section className={cn(glassCardClass, 'relative overflow-hidden p-6 sm:p-7')}>
            <CardGlow />
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex flex-col items-center sm:items-start text-center sm:text-left flex-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gd/10 border border-gd/20 text-xs font-black text-gd mb-2">
                  <Footprints size={12} /> Movimento Diário
                </span>
                <h2 className="text-2xl font-black text-dk dark:text-white">Progresso de Passos</h2>
                <p className="text-xs text-gr dark:text-white/60 mt-1 max-w-sm">
                  {goalProgress >= 100
                    ? '🎉 Meta diária batida com sucesso! Você conquistou seus 20 XP Físicos.'
                    : 'Mantenha o ritmo ao longo do dia para atingir a meta recomendada.'}
                </p>

                {/* 3 Stat cards compactos — Fase 7.4 */}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 mt-4">
                  <div className="px-3.5 py-2 rounded-xl bg-black/4 dark:bg-white/5 border border-black/5 dark:border-white/5">
                    <span className="text-[11px] font-black tracking-wider text-gr dark:text-white/40">Calorias</span>
                    <p className="text-sm font-black text-orange-400 flex items-center gap-1">
                       <Flame size={13} /> {stepsToCalories(todaySteps)} kcal
                    </p>
                  </div>
                  <div className="px-3.5 py-2 rounded-xl bg-black/4 dark:bg-white/5 border border-black/5 dark:border-white/5">
                    <span className="text-[11px] font-black tracking-wider text-gr dark:text-white/40">Distância</span>
                    <p className="text-sm font-black text-gd flex items-center gap-1">
                       <MapPin size={13} /> {stepsToDistanceKm(todaySteps)} km
                    </p>
                  </div>
                  <div className="px-3.5 py-2 rounded-xl bg-black/4 dark:bg-white/5 border border-black/5 dark:border-white/5">
                    <span className="text-[11px] font-black tracking-wider text-gr dark:text-white/40">Meta</span>
                    <p className="text-sm font-black text-emerald-400 flex items-center gap-1">
                      <Target size={13} /> {goalProgress}%
                    </p>
                  </div>
                </div>
              </div>

              {/* Anel SVG Circular — Fase 7.1 */}
              <div className="relative w-44 h-44 flex items-center justify-center shrink-0 select-none">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
                  <circle cx="80" cy="80" r="66" fill="none" stroke="currentColor" strokeWidth="12" className="text-black/6 dark:text-white/8" />
                  <motion.circle
                    cx="80"
                    cy="80"
                    r="66"
                    fill="none"
                    stroke="url(#stepsRingGrad)"
                    strokeWidth="12"
                    strokeDasharray={2 * Math.PI * 66}
                    initial={{ strokeDashoffset: 2 * Math.PI * 66 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 66 * (1 - Math.min(goalProgress, 100) / 100) }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="stepsRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="var(--theme-gd)" />
                      <stop offset="100%" stopColor="var(--theme-gm)" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <Footprints size={20} className="text-gd mb-1 opacity-80" />
                  <p className="text-2xl font-black text-dk dark:text-white leading-none">{todaySteps.toLocaleString('pt-BR')}</p>
                  <span className="text-xs font-black tracking-widest text-gr dark:text-white/50 mt-1">
                    de {DAILY_GOAL.toLocaleString('pt-BR')}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* ── Daily stats ── */}
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className={cn(glassCardClass, 'p-4 sm:p-5')}>
              <p className="text-xs font-black tracking-widest text-gr">Hoje</p>
              <p className="mt-2.5 text-[36px] font-black leading-none text-dk">{todaySteps.toLocaleString('pt-BR')}</p>
              <p className="mt-1.5 text-xs font-semibold text-gr">passos registrados</p>
            </div>
            <div className={cn(glassCardClass, 'p-4 sm:p-5')}>
              <p className="text-xs font-black tracking-widest text-gr">Média</p>
              <p className="mt-2.5 text-[36px] font-black leading-none text-dk">{weeklyAverage.toLocaleString('pt-BR')}</p>
              <p className="mt-1.5 text-xs font-semibold text-gr">por dia na semana</p>
            </div>
            <div className={cn(glassCardClass, 'p-4 sm:p-5')}>
              <p className="text-xs font-black tracking-widest text-gr">Ativos</p>
              <p className="mt-2.5 text-[36px] font-black leading-none text-dk">{activeDays}/7</p>
              <p className="mt-1.5 text-xs font-semibold text-gr">dias acima de {ACTIVE_STREAK_THRESHOLD.toLocaleString('pt-BR')}</p>
            </div>
            <div className={cn(glassCardClass, 'p-4 sm:p-5')}>
              <p className="text-xs font-black tracking-widest text-gr">Sequência</p>
              <div className="mt-2.5 flex items-end gap-1.5">
                <p className="text-[36px] font-black leading-none text-dk">{streak}</p>
                <Flame className="mb-1 text-orange-400" size={22} />
              </div>
              <p className="mt-1.5 text-xs font-semibold text-gr">dias seguidos ativos</p>
            </div>
          </section>

          {/* ── Chart + Challenges ── */}
          <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.85fr)]">
            <div className={cn(glassCardClass, 'p-5 md:p-6 flex flex-col justify-between gap-5 relative overflow-hidden')}>
              <CardGlow />
              <div className="relative z-10">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-gd/20 bg-gd/10 text-gd">
                      <BarChart3 size={16} />
                    </div>
                    <div>
                      <h3 className="font-serif text-base font-black text-dk dark:text-white">Últimos 7 Dias</h3>
                      <p className="text-[12.5px] text-gr dark:text-white/50">Média de {weeklyAverage.toLocaleString('pt-BR')} passos/dia</p>
                    </div>
                  </div>
                  <span className="text-xs font-black tracking-wider px-2 py-1 rounded-lg bg-gd/10 text-gd border border-gd/20">
                    {activeDays}d ativos
                  </span>
                </div>

                {/* Barras dos 7 dias — Fase 7.2 */}
                <div className="grid grid-cols-7 gap-2 items-end h-32 pt-6 pb-2 px-1">
                  {weekData.map((d) => {
                    const isToday = d.key === todayKey;
                    const maxSteps = Math.max(DAILY_GOAL, ...weekData.map((w) => w.steps));
                    const heightPct = Math.min(100, Math.max(8, Math.round((d.steps / maxSteps) * 100)));
                    return (
                      <div key={d.key} className="flex flex-col items-center gap-1.5 h-full justify-end group">
                        <span className="text-[11px] font-black tabular-nums text-gr dark:text-white/40 group-hover:text-gd transition-colors">
                          {d.steps > 0 ? (d.steps >= 1000 ? `${(d.steps / 1000).toFixed(1)}k` : d.steps) : '0'}
                        </span>
                        <div className="w-full max-w-[28px] h-full flex items-end justify-center rounded-lg bg-black/4 dark:bg-white/4 p-0.5">
                          <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: `${heightPct}%` }}
                            transition={{ duration: 0.8, ease: 'easeOut' }}
                            className={cn(
                              'w-full rounded-md transition-all',
                              isToday
                                ? 'bg-gd shadow-md shadow-gd/30'
                                : d.steps >= DAILY_GOAL
                                  ? 'bg-emerald-500/80 dark:bg-emerald-400/80'
                                  : 'bg-black/15 dark:bg-white/15'
                            )}
                          />
                        </div>
                        <span className={cn(
                          'text-xs font-bold transition-colors',
                          isToday ? 'text-gd font-black' : 'text-gr/60 dark:text-white/40'
                        )}>
                          {d.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="relative z-10 pt-2 border-t border-black/5 dark:border-white/5 flex items-center justify-between">
                <p className="text-xs text-gr dark:text-white/50">Detalhes completos na Agenda</p>
                <button
                  type="button"
                  onClick={openAgendaHistory}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gd/10 hover:bg-gd/20 text-gd px-3.5 py-2 text-xs font-black transition active:scale-95 select-none"
                >
                  Abrir Agenda
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>

            <div className={cn(glassCardClass, 'p-5 md:p-6')}>
              <h3 className="flex items-center gap-2 font-serif text-lg font-black text-dk">
                <Target size={17} className="text-gd" />
                Desafios do dia
              </h3>
              <div className="mt-4 space-y-3">
                {challengeItems.map((challenge) => (
                  <div
                    key={challenge.id}
                    className={cn(
                      'rounded-2xl border p-4',
                      challenge.isRecommended
                        ? 'border-gd/30 bg-gd/10'
                        : 'border-black/8 bg-black/4 dark:border-white/8 dark:bg-white/4',
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-dk">{challenge.title}</span>
                          {challenge.completed && <Trophy size={13} className="shrink-0 text-gd" />}
                        </div>
                        <p className="mt-0.5 text-xs leading-relaxed text-gr">{challenge.description}</p>
                      </div>
                      <span className="shrink-0 text-sm font-black text-dk">{challenge.target.toLocaleString('pt-BR')}</span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/8 dark:bg-white/8">
                      <div
                        className={cn('h-full rounded-full transition-all duration-500', challenge.completed ? 'bg-linear-to-r from-emerald-400 to-emerald-500' : 'bg-linear-to-r from-blue-500 to-cyan-400')}
                        style={{ width: `${challenge.progress}%` }}
                      />
                    </div>
                    <div className="mt-2 flex justify-between text-[12.5px] font-semibold text-gr">
                      <span>{challenge.progress}%</span>
                      <span>faltam {challenge.remaining.toLocaleString('pt-BR')}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ── Extra stats ── */}
          <section className={cn('grid grid-cols-1 gap-3', isMobileWeb && 'sm:grid-cols-2')}>
            <div className={cn(glassCardClass, 'flex items-center gap-4 p-4 sm:p-5')}>
              <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gd/10">
                <Trophy size={18} className="text-gd" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-black tracking-widest text-gr">Melhor dia</p>
                <p className="mt-1 text-2xl font-black leading-none text-dk">{bestDay.steps.toLocaleString('pt-BR')}</p>
                <p className="mt-1 text-xs font-semibold text-gr">{bestDay.label.toUpperCase()} esta semana</p>
              </div>
            </div>
            {isMobileWeb && (
              <div className={cn(glassCardClass, 'flex items-center gap-4 p-4 sm:p-5')}>
                <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gd/10">
                  <Footprints size={18} className="text-gd" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-black tracking-widest text-gr">Sensor</p>
                  <p className="mt-1 truncate text-sm font-black leading-tight text-dk">{stepTracking.statusText}</p>
                  <p className="mt-1 text-xs font-semibold text-gr">estado do rastreio</p>
                </div>
              </div>
            )}
          </section>

          {/* ── Tips ── */}
          <section className="grid grid-cols-1 gap-3 lg:grid-cols-3">
            {tips.map((tip) => (
              <div key={tip.title} className={cn(glassCardClass, 'p-5')}>
                <div className="flex items-center gap-2">
                  <Lightbulb size={16} className="text-gd" />
                  <h3 className="font-serif text-base font-black text-dk">{tip.title}</h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-gr">{tip.description}</p>
              </div>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
});
