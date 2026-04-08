import React from 'react';
import { Capacitor } from '@capacitor/core';
import {
  Activity,
  BarChart3,
  Flame,
  Footprints,
  Lightbulb,
  Loader2,
  MapPin,
  MapPinOff,
  Play,
  RefreshCcw,
  Route,
  Square,
  Target,
  Timer,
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
import { useLiveTrackingMap } from '../hooks/useLiveTrackingMap';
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
    title: 'Meta ZenFit',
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

function formatDuration(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export const Passos = React.memo(() => {
  const { state } = useAppContext();
  const stepTracking = useDeviceSteps();
  const liveMap = useLiveTrackingMap();
  const isAndroidNative = Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
  const [isActionBusy, setIsActionBusy] = React.useState(false);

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
  const distanceKm = liveMap.distanceMeters / 1000;
  const isTracking = stepTracking.isTracking || liveMap.isTracking;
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
        ? 'Comece com 3 blocos de 8 a 10 minutos ao longo do dia para sair do zero com constancia.'
        : todaySteps < DAILY_GOAL
          ? 'Voce esta no caminho. Uma caminhada leve de 15 a 20 minutos ja aproxima da meta.'
          : 'Excelente ritmo hoje. Mantenha pausas ativas para consolidar consistencia sem sobrecarga.';

    return [
      {
        title: 'Ritmo do dia',
        description: paceTip,
      },
      {
        title: 'Estrategia pratica',
        description: 'Use lembretes a cada 60 minutos para levantar, caminhar e reduzir longos periodos sentado.',
      },
      {
        title: 'Meta sugerida',
        description: `Com media semanal de ${weeklyAverage.toLocaleString('pt-BR')} passos, sua meta recomendada hoje e ${recommendedTarget.toLocaleString('pt-BR')} passos.`,
      },
    ];
  }, [recommendedTarget, todaySteps, weeklyAverage]);

  const mapStatus = React.useMemo(() => {
    switch (liveMap.mapLifecycle) {
      case 'ready':
        return { label: 'MAPA: PRONTO', tone: 'text-emerald-500 bg-emerald-500/10' };
      case 'initializing':
        return { label: 'MAPA: INICIALIZANDO', tone: 'text-amber-500 bg-amber-500/10' };
      case 'error':
        return { label: 'MAPA: ERRO', tone: 'text-rose-500 bg-rose-500/10' };
      default:
        return { label: 'MAPA: AGUARDANDO', tone: 'text-slate-500 bg-slate-500/10' };
    }
  }, [liveMap.mapLifecycle]);

  const handleStart = React.useCallback(async () => {
    if (isTracking || isActionBusy) return;

    setIsActionBusy(true);
    try {
      await liveMap.clearTrack();
      const gpsOk = await liveMap.startTracking();
      const stepsOk = await stepTracking.startTracking();

      if (!gpsOk && !stepsOk) {
        await liveMap.stopTracking();
        stepTracking.stopTracking('Falha ao iniciar.');
      }
    } finally {
      setIsActionBusy(false);
    }
  }, [isActionBusy, isTracking, liveMap, stepTracking]);

  const handleStop = React.useCallback(async () => {
    if (isActionBusy) return;

    setIsActionBusy(true);
    try {
      await liveMap.stopTracking();
      stepTracking.stopTracking('Atividade encerrada.');
    } finally {
      setIsActionBusy(false);
    }
  }, [isActionBusy, liveMap, stepTracking]);

  const handleRetryMap = React.useCallback(async () => {
    if (isActionBusy) return;

    setIsActionBusy(true);
    try {
      await liveMap.retryMapInitialization();
    } finally {
      setIsActionBusy(false);
    }
  }, [isActionBusy, liveMap]);

  const isPermissionDenied = Boolean(
    liveMap.locationError &&
      (liveMap.locationError.toLowerCase().includes('ermissÃ£o') ||
        liveMap.locationError.toLowerCase().includes('ermission')),
  );
  const isMapLoading =
    (liveMap.mapLifecycle === 'idle' || liveMap.mapLifecycle === 'initializing') &&
    !liveMap.locationError;

  return (
    <div className="passos-page-shell passos-theme-page w-full">
      {/* â”€â”€ Map â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <section className="w-full">
        {isAndroidNative ? (
          <div className="passos-map-isolated relative w-full">
            {/* DO NOT MODIFY: native map slot */}
            <div className="passos-map-native-slot h-[350px] min-[430px]:h-[380px] md:h-[430px] lg:h-[470px]">
              <capacitor-google-map
                ref={liveMap.setNativeMapHost as any}
                className="passos-map-host absolute inset-0 block h-full w-full"
              />
            </div>

            {/* Loading overlay */}
            {isMapLoading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#0d1117]/80">
                <Loader2 size={40} className="animate-spin text-blue-400" />
                <p className="text-sm font-semibold text-white/60">Carregando mapa...</p>
              </div>
            )}

            {/* Permission denied overlay */}
            {isPermissionDenied && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#0d1117]/90 px-8 text-center">
                <div className="flex size-16 items-center justify-center rounded-full bg-rose-500/15">
                  <MapPinOff size={32} className="text-rose-400" />
                </div>
                <div>
                  <p className="text-base font-black text-white">PermissÃ£o negada</p>
                  <p className="mt-1 text-sm leading-relaxed text-white/60">
                    Habilite o acesso Ã  localizaÃ§Ã£o nas configuraÃ§Ãµes do sistema para usar o rastreamento GPS.
                  </p>
                </div>
              </div>
            )}

            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
          </div>
        ) : (
          <div className="passos-theme-bg-clone relative w-full border-b border-black/10 dark:border-white/10">
            <div className="passos-content-shell mx-auto w-full max-w-6xl px-5 min-[430px]:px-6 md:px-8 lg:px-10 xl:px-12 py-6 md:py-8">
              <div className={cn(glassCardClass, 'p-5 md:p-6')}>
                <div className="inline-flex items-center gap-2 rounded-full bg-gd/10 px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em] text-gd">
                  <MapPin size={14} />
                  Mapa nativo
                </div>
                <h3 className="mt-4 font-serif text-xl font-black text-dk">Mapa disponivel apenas no app Android</h3>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gr">
                  Esta tela continua exibindo seus indicadores, mas o Google Maps desta pagina roda apenas no app Android em modo nativo.
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      <div className="passos-theme-bg-clone relative w-full">
        <div className="passos-content-shell mx-auto flex w-full max-w-6xl flex-col gap-5 px-4 min-[430px]:px-5 md:px-8 lg:px-10 xl:px-12 pb-[calc(7.75rem+env(safe-area-inset-bottom))] pt-4">

          {/* â”€â”€ Tracking card â”€â”€ */}
          <section className="relative z-20 -mt-12 min-[430px]:-mt-14 md:-mt-18">
            <div className={cn(glassCardClass, 'overflow-hidden rounded-3xl')}>

              {/* Status bar */}
              <div className="flex items-center justify-between gap-3 border-b border-black/6 px-5 py-3 dark:border-white/6">
                <span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-black uppercase tracking-widest', mapStatus.tone)}>
                  <span className={cn(
                    'size-1.5 rounded-full',
                    liveMap.mapLifecycle === 'ready' ? 'bg-emerald-400' :
                    liveMap.mapLifecycle === 'initializing' ? 'bg-amber-400 animate-pulse' :
                    liveMap.mapLifecycle === 'error' ? 'bg-rose-400' : 'bg-slate-400',
                  )} />
                  {mapStatus.label}
                </span>
                {liveMap.lastAccuracy !== null && (
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold text-gr">
                    <Activity size={12} />
                    {liveMap.lastAccuracy} m
                  </span>
                )}
              </div>

              <div className="p-5 sm:p-6">
                {/* Title + button row */}
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 space-y-1.5">
                    <h2 className="font-serif text-2xl font-black leading-tight text-dk sm:text-3xl">
                      {isTracking ? 'EM ANDAMENTO' : 'PRONTO PARA INICIAR'}
                    </h2>
                    <p className="text-sm text-gr">
                      {isTracking ? stepTracking.statusText : 'Aguardando inÃ­cio da atividade.'}
                    </p>
                    {liveMap.locationError && (
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-rose-400">
                        <MapPin size={12} />
                        {liveMap.locationError}
                      </p>
                    )}
                    {!liveMap.locationError && liveMap.mapLifecycle !== 'error' && (
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-gr">
                        <MapPin size={12} />
                        LocalizaÃ§Ã£o pronta para uso
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={isTracking ? handleStop : handleStart}
                    disabled={isActionBusy}
                    className={cn(
                      'flex shrink-0 items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-black text-white shadow-lg transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60',
                      isTracking
                        ? 'bg-gradient-to-br from-rose-500 to-rose-600 shadow-rose-500/25'
                        : 'bg-gradient-to-br from-blue-500 to-blue-600 shadow-blue-500/25',
                    )}
                  >
                    {isTracking ? <Square size={18} /> : <Play size={18} fill="currentColor" />}
                    {isTracking ? 'PARAR' : 'INICIAR'}
                  </button>
                </div>

                {/* Map error retry */}
                {liveMap.mapLifecycle === 'error' && (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-rose-500/10 px-2.5 py-1 text-xs font-bold text-rose-400">
                      {liveMap.mapErrorCode || 'NATIVE_MAP_INIT_FAILED'}
                    </span>
                    <button
                      type="button"
                      onClick={handleRetryMap}
                      disabled={isActionBusy}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-black/80 px-3 py-1.5 text-xs font-bold text-white transition hover:opacity-80 disabled:opacity-50"
                    >
                      <RefreshCcw size={13} />
                      Tentar novamente
                    </button>
                  </div>
                )}

                {/* Stat grid */}
                <div className="mt-5 grid grid-cols-4 gap-2">
                  {([
                    { icon: Footprints, value: todaySteps.toLocaleString('pt-BR'), label: 'Passos' },
                    { icon: Route, value: distanceKm.toFixed(2), label: 'Km' },
                    { icon: Timer, value: formatDuration(liveMap.elapsedSeconds), label: 'Tempo' },
                    { icon: MapPin, value: liveMap.paceLabel, label: 'Pace' },
                  ] as const).map(({ icon: Icon, value, label }) => (
                    <div key={label} className="rounded-2xl bg-black/5 px-2 py-3 text-center dark:bg-white/5">
                      <Icon className="mx-auto text-gr" size={16} />
                      <div className="mt-1.5 text-xl font-black leading-none text-dk sm:text-2xl">{value}</div>
                      <div className="mt-1 text-[10px] font-black uppercase tracking-widest text-gr">{label}</div>
                    </div>
                  ))}
                </div>

                {/* Progress bar */}
                <div className="mt-5 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-gr">
                    <span>{goalProgress}% da meta</span>
                    <span>{DAILY_GOAL.toLocaleString('pt-BR')} passos</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-black/6 dark:bg-white/6">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-500 via-blue-400 to-cyan-400 transition-all duration-500"
                      style={{ width: `${goalProgress}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* â”€â”€ Daily stats â”€â”€ */}
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className={cn(glassCardClass, 'p-4 sm:p-5')}>
              <p className="text-[10px] font-black uppercase tracking-widest text-gr">Hoje</p>
              <p className="mt-2.5 text-[36px] font-black leading-none text-dk">{todaySteps.toLocaleString('pt-BR')}</p>
              <p className="mt-1.5 text-xs font-semibold text-gr">passos registrados</p>
            </div>
            <div className={cn(glassCardClass, 'p-4 sm:p-5')}>
              <p className="text-[10px] font-black uppercase tracking-widest text-gr">MÃ©dia</p>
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

          {/* â”€â”€ Chart + Challenges â”€â”€ */}
          <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.85fr)]">
            <div className={cn(glassCardClass, 'p-5 md:p-6')}>
              <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                  <h3 className="flex items-center gap-2 font-serif text-lg font-black text-dk">
                    <BarChart3 size={17} className="text-gd" />
                    EvoluÃ§Ã£o semanal
                  </h3>
                  <p className="mt-1 text-sm text-gr">Ãšltimos 7 dias</p>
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
                        className={cn('h-full rounded-full transition-all duration-500', challenge.completed ? 'bg-gradient-to-r from-emerald-400 to-emerald-500' : 'bg-gradient-to-r from-blue-500 to-cyan-400')}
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

          {/* â”€â”€ Extra stats â”€â”€ */}
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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
                <Route size={18} className="text-gd" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-widest text-gr">Rota atual</p>
                <p className="mt-1 text-2xl font-black leading-none text-dk">{liveMap.path.length}</p>
                <p className="mt-1 text-xs font-semibold text-gr">pontos nesta sessÃ£o</p>
              </div>
            </div>
            <div className={cn(glassCardClass, 'flex items-center gap-4 p-4 sm:p-5')}>
              <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gd/10">
                <Activity size={18} className="text-gd" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-widest text-gr">Sensor</p>
                <p className="mt-1 truncate text-sm font-black leading-tight text-dk">{stepTracking.statusText}</p>
                <p className="mt-1 text-xs font-semibold text-gr">estado do rastreio</p>
              </div>
            </div>
          </section>

          {/* â”€â”€ Tips â”€â”€ */}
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
