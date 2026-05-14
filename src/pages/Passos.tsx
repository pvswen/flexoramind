import React from 'react';
import {
  BarChart3,
  Flame,
  Footprints,
  Lightbulb,
  Monitor,
  Play,
  RefreshCw,
  Smartphone,
  Square,
  Target,
  Trophy,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppContext } from '../context/AppContext';
import { useDeviceSteps } from '../hooks/useDeviceSteps';
import { cn, glassCardClass } from '../lib/utils';

const DAILY_GOAL = 6000;
const ACTIVE_STREAK_THRESHOLD = 2000;

const CHALLENGES = [
  {
    id: 'start',
    title: 'Passo de Entrada',
    description: 'Meta leve para manter consistencia no dia.',
    target: 3000,
  },
  {
    id: 'core',
    title: 'Meta FlexoraMind',
    description: 'Volume equilibrado para saude e condicionamento.',
    target: 6000,
  },
  {
    id: 'boost',
    title: 'Desafio Turbo',
    description: 'Meta avancada para aumentar gasto calorico e resistencia.',
    target: 9000,
  },
];

function getTodayKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function toLocalDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getWeekData(dailyCheckins?: Record<string, { steps?: number }>) {
  const data: { key: string; label: string; steps: number }[] = [];

  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date();
    date.setDate(date.getDate() - offset);
    const key = toLocalDateKey(date);
    const label = date
      .toLocaleDateString('pt-BR', { weekday: 'short' })
      .replace('.', '')
      .trim();
    const steps = dailyCheckins?.[key]?.steps || 0;
    data.push({ key, label, steps });
  }

  return data;
}

export const Passos = React.memo(() => {
  const { state } = useAppContext();
  const stepTracking = useDeviceSteps();
  const { isMobileWeb, isTracking, statusText, startTracking, stopTracking, resetSteps } = stepTracking;

  const todayKey = React.useMemo(() => getTodayKey(), []);
  const savedTodaySteps = state.dailyCheckins?.[todayKey]?.steps || 0;
  const todaySteps = Math.max(savedTodaySteps, stepTracking.steps);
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
      const key = toLocalDateKey(date);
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
        <div className="passos-content-shell mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 min-[430px]:px-5 md:px-8 lg:px-10 xl:px-12 pb-[calc(7.75rem+env(safe-area-inset-bottom))] pt-4">

          {/* ── Step counter hero ── */}
          <section className={cn(glassCardClass, 'overflow-hidden rounded-3xl')}>
            <div className="p-6 sm:p-8 flex flex-col items-center gap-4 text-center">
              <div className="flex size-20 items-center justify-center rounded-full bg-gd/10">
                <Footprints size={36} className="text-gd" />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-gr">Hoje</p>
                <p className="mt-1 text-[64px] font-black leading-none text-dk">{todaySteps.toLocaleString('pt-BR')}</p>
                <p className="mt-1.5 text-sm font-semibold text-gr">passos registrados</p>
              </div>

              {/* Progress bar */}
              <div className="w-full space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-gr">
                  <span>{goalProgress}% da meta</span>
                  <span>{DAILY_GOAL.toLocaleString('pt-BR')} passos</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-black/6 dark:bg-white/6">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-blue-500 via-blue-400 to-cyan-400 transition-all duration-500"
                    style={{ width: `${goalProgress}%` }}
                  />
                </div>
              </div>

              {/* Status text */}
              <p className="text-sm font-semibold text-gr">
                {statusText}
              </p>

              {/* Controls — mobile web only */}
              {isMobileWeb && (
                <div className="flex w-full items-center gap-2">
                  {!isTracking ? (
                    <button
                      type="button"
                      onClick={() => startTracking()}
                      className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gd py-3 text-sm font-black text-white shadow-md transition-transform active:scale-[0.97]"
                    >
                      <Play size={15} />
                      Iniciar rastreio
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => stopTracking()}
                      className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-red-500 py-3 text-sm font-black text-white shadow-md transition-transform active:scale-[0.97]"
                    >
                      <Square size={15} />
                      Parar rastreio
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => resetSteps()}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-black/8 bg-black/4 text-gr transition-all active:scale-90 dark:border-white/8 dark:bg-white/4 dark:text-white/60"
                    title="Zerar passos"
                  >
                    <RefreshCw size={14} />
                  </button>
                </div>
              )}

              {/* Desktop notice */}
              {!isMobileWeb && (
                <div className="flex w-full items-center gap-3 rounded-2xl border border-black/8 bg-black/4 px-4 py-3 dark:border-white/8 dark:bg-white/[0.04]">
                  <Monitor size={16} className="shrink-0 text-gr dark:text-white/40" />
                  <p className="text-left text-xs font-semibold leading-relaxed text-gr dark:text-white/50">
                    O rastreio de passos usa o acelerômetro e só funciona em smartphones Android ou iPhone. No desktop os passos não são contabilizados.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* ── Daily stats ── */}
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className={cn(glassCardClass, 'p-4 sm:p-5')}>
              <p className="text-[10px] font-black uppercase tracking-widest text-gr">Hoje</p>
              <p className="mt-2.5 text-[36px] font-black leading-none text-dk">{todaySteps.toLocaleString('pt-BR')}</p>
              <p className="mt-1.5 text-xs font-semibold text-gr">passos registrados</p>
            </div>
            <div className={cn(glassCardClass, 'p-4 sm:p-5')}>
              <p className="text-[10px] font-black uppercase tracking-widest text-gr">Média</p>
              <p className="mt-2.5 text-[36px] font-black leading-none text-dk">{weeklyAverage.toLocaleString('pt-BR')}</p>
              <p className="mt-1.5 text-xs font-semibold text-gr">por dia na semana</p>
            </div>
            <div className={cn(glassCardClass, 'p-4 sm:p-5')}>
              <p className="text-[10px] font-black uppercase tracking-widest text-gr">Ativos</p>
              <p className="mt-2.5 text-[36px] font-black leading-none text-dk">{activeDays}/7</p>
              <p className="mt-1.5 text-xs font-semibold text-gr">dias acima de {ACTIVE_STREAK_THRESHOLD.toLocaleString('pt-BR')}</p>
            </div>
            <div className={cn(glassCardClass, 'p-4 sm:p-5')}>
              <p className="text-[10px] font-black uppercase tracking-widest text-gr">Streak</p>
              <div className="mt-2.5 flex items-end gap-1.5">
                <p className="text-[36px] font-black leading-none text-dk">{streak}</p>
                <Flame className="mb-1 text-orange-400" size={22} />
              </div>
              <p className="mt-1.5 text-xs font-semibold text-gr">dias seguidos ativos</p>
            </div>
          </section>

          {/* ── Chart + Challenges ── */}
          <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.85fr)]">
            <div className={cn(glassCardClass, 'p-5 md:p-6')}>
              <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                  <h3 className="flex items-center gap-2 font-serif text-lg font-black text-dk">
                    <BarChart3 size={17} className="text-gd" />
                    Evolução semanal
                  </h3>
                  <p className="mt-1 text-sm text-gr">Últimos 7 dias</p>
                </div>
                <span className="rounded-full bg-black/5 px-3 py-1 text-xs font-black uppercase tracking-widest text-gr dark:bg-white/5">
                  {weeklyTotal.toLocaleString('pt-BR')}
                </span>
              </div>
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weekData}>
                    <defs>
                      <linearGradient id="passosGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--theme-gd)" stopOpacity={0.34} />
                        <stop offset="95%" stopColor="var(--theme-gd)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--passos-chart-grid)" />
                    <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--passos-chart-tick)' }} />
                    <YAxis hide domain={[0, (dataMax: number) => Math.max(dataMax + 1200, DAILY_GOAL)]} />
                    <Tooltip
                      cursor={{ stroke: 'var(--passos-chart-grid)' }}
                      contentStyle={{ borderRadius: '14px', border: '1px solid var(--passos-chart-tooltip-border)', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', background: 'var(--passos-chart-tooltip-bg)' }}
                      labelStyle={{ fontWeight: 'bold', color: 'var(--passos-chart-tooltip-label)' }}
                      formatter={(value: number) => [`${value.toLocaleString('pt-BR')} passos`, 'Passos']}
                    />
                    <Area type="monotone" dataKey="steps" stroke="var(--theme-gd)" strokeWidth={2.5} fillOpacity={1} fill="url(#passosGradient)" />
                  </AreaChart>
                </ResponsiveContainer>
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
                    <div className="mt-2 flex justify-between text-[11px] font-semibold text-gr">
                      <span>{challenge.progress}%</span>
                      <span>faltam {challenge.remaining.toLocaleString('pt-BR')}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ── Extra stats ── */}
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className={cn(glassCardClass, 'flex items-center gap-4 p-4 sm:p-5')}>
              <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gd/10">
                <Trophy size={18} className="text-gd" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-widest text-gr">Melhor dia</p>
                <p className="mt-1 text-2xl font-black leading-none text-dk">{bestDay.steps.toLocaleString('pt-BR')}</p>
                <p className="mt-1 text-xs font-semibold text-gr">{bestDay.label.toUpperCase()} esta semana</p>
              </div>
            </div>
            <div className={cn(glassCardClass, 'flex items-center gap-4 p-4 sm:p-5')}>
              <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gd/10">
                <Footprints size={18} className="text-gd" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-widest text-gr">Sensor</p>
                <p className="mt-1 truncate text-sm font-black leading-tight text-dk">{stepTracking.statusText}</p>
                <p className="mt-1 text-xs font-semibold text-gr">estado do rastreio</p>
              </div>
            </div>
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
