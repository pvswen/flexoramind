import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useAppContext } from '../context/AppContext';
import { useSoundContext } from '../context/SoundContext';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from './CardGlow';
import {
  Moon,
  Clock3,
  Star,
  Target,
  TrendingUp,
  CheckCircle2,
  Lightbulb,
  Coffee,
  Smartphone,
  Thermometer,
  VolumeX,
  Sunrise,
  CalendarDays,
  type LucideIcon,
} from 'lucide-react';

type SleepEntry = {
  date: string;
  sleepHours: number;
  sleepQuality: number;
  sleepNotes?: string;
};

type SleepDayBucket = {
  date: string;
  label: string;
  entry: SleepEntry | null;
};

const QUALITY_META: Record<number, { label: string; hint: string }> = {
  1: { label: 'Muito ruim', hint: 'sono quebrado e pouco reparador' },
  2: { label: 'Ruim', hint: 'acordou cansado ou sonolento' },
  3: { label: 'Regular', hint: 'descanso parcial, mas pode evoluir' },
  4: { label: 'Boa', hint: 'recuperação corporal adequada' },
  5: { label: 'Excelente', hint: 'energia e foco ao acordar' },
};

const NIGHT_PROTOCOL: Array<{ title: string; text: string; window: string; icon: LucideIcon }> = [
  {
    title: 'Corte de telas',
    text: 'Evite celular e vídeos para reduzir a luz azul e facilitar a produção de melatonina.',
    window: '60 min antes',
    icon: Smartphone,
  },
  {
    title: 'Cafeína controlada',
    text: 'Corte café, pré-treino e energéticos no fim da tarde para não atrasar o sono.',
    window: '6-8h antes',
    icon: Coffee,
  },
  {
    title: 'Ambiente térmico',
    text: 'Quarto fresco, escuro e silencioso melhora profundidade e continuidade do sono.',
    window: '18°C a 22°C',
    icon: Thermometer,
  },
  {
    title: 'Ruído mínimo',
    text: 'Use tampões, ruído branco ou isolamento para reduzir microdespertares noturnos.',
    window: 'Toda noite',
    icon: VolumeX,
  },
];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function computeSleepScore(hours: number, quality: number) {
  const hourScore = clamp(100 - Math.abs(8 - hours) * 16, 0, 100);
  const qualityScore = clamp((quality / 5) * 100, 0, 100);
  return Math.round(hourScore * 0.56 + qualityScore * 0.44);
}

function getSleepScoreLabel(score: number) {
  if (score >= 90) return 'Excelente';
  if (score >= 75) return 'Boa';
  if (score >= 60) return 'Regular';
  if (score >= 45) return 'Ruim';
  return 'Muito ruim';
}

function formatDayLabel(date: string) {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return '--';
  const label = parsed.toLocaleDateString('pt-BR', { weekday: 'short' });
  return label.slice(0, 3).replace('.', '');
}

function formatShortDate(date: string) {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return '--';
  return parsed.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

function formatSignedHours(value: number) {
  const prefix = value > 0 ? '+' : '';
  return `${prefix}${value.toFixed(1)}h`;
}

export const SleepTracker = React.memo(() => {
  const { playSound } = useSoundContext();
  const { state, saveCheckin } = useAppContext();

  const today = useMemo(() => new Date().toISOString().split('T')[0], []);
  const todayCheckin = state.dailyCheckins?.[today];

  const [sleepHours, setSleepHours] = useState<number>(todayCheckin?.sleepHours ?? 8);
  const [sleepQuality, setSleepQuality] = useState<number>(todayCheckin?.sleepQuality ?? 4);
  const [sleepNotes, setSleepNotes] = useState<string>(todayCheckin?.sleepNotes ?? '');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    setSleepHours(todayCheckin?.sleepHours ?? 8);
    setSleepQuality(todayCheckin?.sleepQuality ?? 4);
    setSleepNotes(todayCheckin?.sleepNotes ?? '');
  }, [todayCheckin?.sleepHours, todayCheckin?.sleepNotes, todayCheckin?.sleepQuality]);

  useEffect(() => {
    if (!saveMessage) return;
    const timerId = window.setTimeout(() => setSaveMessage(null), 2600);
    return () => window.clearTimeout(timerId);
  }, [saveMessage]);

  const sleepEntries = useMemo(() => {
    const entries = Object.values(state.dailyCheckins || {}) as Array<{
      date?: string;
      sleepHours?: number;
      sleepQuality?: number;
      sleepNotes?: string;
    }>;

    return entries
      .filter((entry) => typeof entry.date === 'string' && typeof entry.sleepHours === 'number' && typeof entry.sleepQuality === 'number')
      .map((entry) => ({
        date: entry.date as string,
        sleepHours: Number(entry.sleepHours),
        sleepQuality: Number(entry.sleepQuality),
        sleepNotes: entry.sleepNotes,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [state.dailyCheckins]);

  const last7Nights = useMemo(() => sleepEntries.slice(-7), [sleepEntries]);

  const last7Calendar = useMemo(() => {
    const map = new Map(last7Nights.map((entry) => [entry.date, entry]));
    const base = new Date();
    base.setHours(0, 0, 0, 0);

    return Array.from({ length: 7 }).map((_, index) => {
      const current = new Date(base);
      current.setDate(base.getDate() - (6 - index));
      const key = current.toISOString().split('T')[0];
      return {
        date: key,
        label: formatDayLabel(key),
        entry: map.get(key) || null,
      } as SleepDayBucket;
    });
  }, [last7Nights]);

  const averageHours7d = useMemo(() => {
    if (!last7Nights.length) return 0;
    const total = last7Nights.reduce((sum, entry) => sum + entry.sleepHours, 0);
    return total / last7Nights.length;
  }, [last7Nights]);

  const averageQuality7d = useMemo(() => {
    if (!last7Nights.length) return 0;
    const total = last7Nights.reduce((sum, entry) => sum + entry.sleepQuality, 0);
    return total / last7Nights.length;
  }, [last7Nights]);

  const regularityRate = useMemo(() => {
    if (!last7Nights.length) return 0;
    const inRange = last7Nights.filter((entry) => entry.sleepHours >= 7 && entry.sleepHours <= 9).length;
    return Math.round((inRange / last7Nights.length) * 100);
  }, [last7Nights]);

  const sleepBalance7d = useMemo(() => {
    if (!last7Nights.length) return 0;
    const totalHours = last7Nights.reduce((sum, entry) => sum + entry.sleepHours, 0);
    return Number((totalHours - last7Nights.length * 8).toFixed(1));
  }, [last7Nights]);

  const weeklyDelta = useMemo(() => {
    if (last7Nights.length < 2) return 0;
    const first = last7Nights[0].sleepHours;
    const last = last7Nights[last7Nights.length - 1].sleepHours;
    return Number((last - first).toFixed(1));
  }, [last7Nights]);

  const bestNight = useMemo(() => {
    if (!last7Nights.length) return null;
    return [...last7Nights].sort(
      (a, b) => computeSleepScore(b.sleepHours, b.sleepQuality) - computeSleepScore(a.sleepHours, a.sleepQuality)
    )[0];
  }, [last7Nights]);

  const todayScore = useMemo(() => computeSleepScore(sleepHours, sleepQuality), [sleepHours, sleepQuality]);
  const scoreLabel = useMemo(() => getSleepScoreLabel(todayScore), [todayScore]);
  const roundedQuality = clamp(Math.round(sleepQuality), 1, 5);
  const qualityMeta = QUALITY_META[roundedQuality] || QUALITY_META[3];

  const trendLabel = useMemo(() => {
    if (last7Nights.length < 2) return 'Registre mais noites para gerar tendência.';
    if (weeklyDelta >= 0.5) return 'Tendência positiva nas últimas noites.';
    if (weeklyDelta <= -0.5) return 'Queda recente nas horas de sono.';
    return 'Padrão estável na última semana.';
  }, [last7Nights.length, weeklyDelta]);

  const recommendation = useMemo(() => {
    if (sleepHours < 7) return 'Tente deitar 30-45 min mais cedo hoje.';
    if (sleepQuality <= 2) return 'Revise estresse, cafeína e rotina noturna.';
    if (sleepHours > 9.5) return 'Sono alto hoje. Observe energia ao longo do dia.';
    return 'Bom ritmo. Mantenha horário consistente para consolidar ganhos.';
  }, [sleepHours, sleepQuality]);

  const summaryCards = useMemo(
    () => [
      {
        id: 'hours',
        label: 'Média (7 noites)',
        value: last7Nights.length ? `${averageHours7d.toFixed(1)}h` : '--',
        helper: 'meta ideal: 7h a 9h',
        icon: Clock3,
        accent: 'text-[#3A86FF]',
      },
      {
        id: 'quality',
        label: 'Qualidade média',
        value: last7Nights.length ? averageQuality7d.toFixed(1) : '--',
        helper: 'escala de 1 a 5',
        icon: Star,
        accent: 'text-[#3A86FF]',
      },
      {
        id: 'consistency',
        label: 'Consistência',
        value: `${regularityRate}%`,
        helper: 'noites entre 7h e 9h',
        icon: Target,
        accent: 'text-[#3A86FF]',
      },
      {
        id: 'balance',
        label: 'Saldo semanal',
        value: last7Nights.length ? formatSignedHours(sleepBalance7d) : '--',
        helper: last7Nights.length ? (sleepBalance7d >= 0 ? 'acima da meta' : 'abaixo da meta') : 'sem dados',
        icon: CalendarDays,
        accent: sleepBalance7d >= 0 ? 'text-emerald-400' : 'text-amber-400',
      },
    ],
    [averageHours7d, averageQuality7d, last7Nights.length, regularityRate, sleepBalance7d]
  );

  const handleSave = () => {
    playSound('SUCCESS');
    saveCheckin({
      date: today,
      sleepHours,
      sleepQuality,
      sleepNotes,
    });
    setSaveMessage('Registro de sono salvo com sucesso.');
  };

  return (
    <motion.div
      key="sleep-balance"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.16 }}
      className="space-y-4"
    >
      <section className={cn(glassCardClass, 'relative overflow-hidden p-4 sm:p-5')}>
        <CardGlow />
        <div className="relative z-10 space-y-4">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-gr dark:text-white/55">Recuperação noturna</p>
              <h3 className="font-serif text-lg sm:text-xl font-black text-dk dark:text-white">Balanço de Sono</h3>
              <p className="text-[11px] text-gr dark:text-white/65 max-w-[46ch]">
                Registre sua noite, acompanhe a tendência semanal e ajuste sua rotina para dormir melhor.
              </p>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#3A86FF]/30 bg-[#3A86FF]/12 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#3A86FF]">
                <Sunrise size={12} />
                Insight de hoje
              </div>
            </div>

            <div className="flex justify-center">
              <div className="w-full max-w-[200px] rounded-3xl border border-[#3A86FF]/35 bg-[#3A86FF]/12 px-6 py-5 text-center">
                <p className="text-[11px] uppercase tracking-[0.15em] font-bold text-[#3A86FF]/85">Score atual</p>
                <p className="text-5xl font-black text-[#3A86FF] leading-none mt-2">{todayScore}</p>
                <p className="text-sm font-semibold text-gr dark:text-white/70 mt-2">{scoreLabel}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-black/5 dark:bg-white/5 px-3 py-2.5">
            <p className="text-[10px] uppercase tracking-[0.14em] font-bold text-gr dark:text-white/55">Recomendação rápida</p>
            <p className="text-[11px] font-semibold text-dk dark:text-white mt-1">{recommendation}</p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {summaryCards.map((card) => (
              <article key={card.id} className="rounded-2xl border border-white/10 bg-black/5 dark:bg-white/5 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[9px] uppercase tracking-[0.12em] font-bold text-gr dark:text-white/55">{card.label}</p>
                  <card.icon size={12} className={card.accent} />
                </div>
                <p className={cn('text-lg font-black mt-1.5 leading-none text-dk dark:text-white', card.id === 'balance' && card.accent)}>
                  {card.value}
                </p>
                <p className="text-[10px] text-gr dark:text-white/55 mt-1">{card.helper}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={cn(glassCardClass, 'relative overflow-hidden p-4 sm:p-5')}>
        <CardGlow />
        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h4 className="font-serif text-base sm:text-lg font-black text-dk dark:text-white flex items-center gap-2">
              <TrendingUp size={16} className="text-[#3A86FF]" />
              Termômetro semanal
            </h4>
            <span className="text-[10px] uppercase tracking-[0.12em] font-bold text-gr dark:text-white/55">{trendLabel}</span>
          </div>

          {last7Nights.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#3A86FF]/35 bg-[#3A86FF]/8 p-4 text-center">
              <p className="text-sm font-black text-dk dark:text-white">Sem dados de sono ainda</p>
              <p className="text-[11px] text-gr dark:text-white/60 mt-1">Salve seu primeiro registro para montar sua linha de base.</p>
            </div>
          ) : (
            <div className="grid grid-cols-7 gap-2">
              {last7Calendar.map(({ date, label, entry }) => {
                const barHeight = entry ? clamp((entry.sleepHours / 10) * 100, 10, 100) : 0;
                const nightlyScore = entry ? computeSleepScore(entry.sleepHours, entry.sleepQuality) : null;

                return (
                  <article key={date} className="rounded-xl border border-white/10 bg-black/5 dark:bg-white/5 p-2 text-center">
                    <p className="text-[9px] uppercase tracking-[0.08em] font-black text-gr dark:text-white/55">{label}</p>
                    <div className="h-20 mt-1.5 rounded-lg bg-black/10 dark:bg-white/10 overflow-hidden flex items-end">
                      {entry ? (
                        <div
                          className="w-full rounded-lg bg-gradient-to-t from-[#3A86FF] to-[#73adff]"
                          style={{ height: `${barHeight}%` }}
                          title={`${entry.sleepHours.toFixed(1)}h`}
                        />
                      ) : (
                        <div className="w-full h-full border border-dashed border-white/10 rounded-lg" />
                      )}
                    </div>
                    <p className="text-[10px] font-bold text-dk dark:text-white mt-1.5">{entry ? `${entry.sleepHours.toFixed(1)}h` : '--'}</p>
                    <p className="text-[9px] text-gr dark:text-white/55">{entry ? `Q${entry.sleepQuality} | ${nightlyScore}` : 'sem registro'}</p>
                  </article>
                );
              })}
            </div>
          )}

          {bestNight && (
            <div className="rounded-2xl border border-[#3A86FF]/25 bg-[#3A86FF]/10 px-3 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[10px] uppercase tracking-[0.12em] font-bold text-[#3A86FF]">Melhor noite recente</p>
              <p className="text-[11px] font-bold text-dk dark:text-white">
                {formatShortDate(bestNight.date)} - {bestNight.sleepHours.toFixed(1)}h - Qualidade {bestNight.sleepQuality}/5
              </p>
            </div>
          )}
        </div>
      </section>

      <section className={cn(glassCardClass, 'relative overflow-hidden p-4 sm:p-5')}>
        <CardGlow />
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-2">
            <Moon size={16} className="text-[#3A86FF]" />
            <h4 className="font-serif text-base sm:text-lg font-black text-dk dark:text-white">Registro diário</h4>
          </div>

          <div className="rounded-2xl border border-white/10 bg-black/5 dark:bg-white/5 p-3 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[10px] uppercase tracking-[0.14em] font-bold text-gr dark:text-white/55">Horas dormidas</label>
              <p className="text-sm font-black text-[#3A86FF]">{sleepHours.toFixed(1)}h</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  playSound('UI');
                  setSleepHours((prev) => clamp(Number((prev - 0.25).toFixed(2)), 0, 14));
                }}
                className="w-9 h-9 rounded-xl border border-white/15 bg-black/5 dark:bg-white/5 text-dk dark:text-white font-black"
              >
                -
              </button>
              <input
                type="range"
                min={0}
                max={14}
                step={0.25}
                value={sleepHours}
                onChange={(event) => setSleepHours(Number(event.target.value))}
                className="flex-1 accent-[#3A86FF]"
              />
              <button
                onClick={() => {
                  playSound('UI');
                  setSleepHours((prev) => clamp(Number((prev + 0.25).toFixed(2)), 0, 14));
                }}
                className="w-9 h-9 rounded-xl border border-white/15 bg-black/5 dark:bg-white/5 text-dk dark:text-white font-black"
              >
                +
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-black/5 dark:bg-white/5 p-3 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[10px] uppercase tracking-[0.14em] font-bold text-gr dark:text-white/55">Qualidade da noite</label>
              <p className="text-[11px] font-bold text-[#3A86FF]">{qualityMeta.label}</p>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  onClick={() => {
                    playSound('UI');
                    setSleepQuality(value);
                  }}
                  className={cn(
                    'rounded-xl border py-2 text-center transition-all',
                    sleepQuality === value
                      ? 'bg-[#3A86FF] border-[#3A86FF] text-white shadow-lg shadow-[#3A86FF]/25'
                      : 'bg-black/5 dark:bg-white/5 border-white/10 text-gr dark:text-white/65 hover:border-[#3A86FF]/35'
                  )}
                >
                  <p className="text-sm font-black leading-none">{value}</p>
                  <Star size={10} className="mx-auto mt-0.5" />
                </button>
              ))}
            </div>

            <p className="text-[11px] text-gr dark:text-white/60">
              {qualityMeta.label} - {qualityMeta.hint}
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] uppercase tracking-[0.14em] font-bold text-gr dark:text-white/55">
              Observações (opcional)
            </label>
            <textarea
              value={sleepNotes}
              onChange={(event) => setSleepNotes(event.target.value)}
              placeholder="Ex.: despertares, estresse, ambiente, refeição noturna"
              rows={3}
              className="w-full rounded-2xl border border-white/10 bg-black/5 dark:bg-white/5 px-3 py-2.5 text-sm text-dk dark:text-white placeholder:text-gr/70 outline-none focus:border-[#3A86FF]/45 resize-none"
            />
          </div>

          <button
            onClick={handleSave}
            className="w-full rounded-2xl bg-[#3A86FF] py-3 text-white text-xs font-black uppercase tracking-[0.12em] shadow-lg shadow-[#3A86FF]/35 hover:bg-[#337ce9] transition-colors"
          >
            Salvar registro de sono
          </button>

          <AnimatePresence>
            {saveMessage && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                className="rounded-xl border border-gd/30 bg-gd/12 px-3 py-2"
              >
                <p className="text-[11px] font-bold text-gd flex items-center gap-1.5">
                  <CheckCircle2 size={13} />
                  {saveMessage}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <section className={cn(glassCardClass, 'relative overflow-hidden p-4 sm:p-5')}>
        <CardGlow />
        <div className="relative z-10 space-y-3">
          <h4 className="font-serif text-base sm:text-lg font-black text-dk dark:text-white flex items-center gap-2">
            <Lightbulb size={16} className="text-[#3A86FF]" />
            Protocolo de Higiene do Sono
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {NIGHT_PROTOCOL.map((tip) => (
              <article key={tip.title} className="rounded-2xl border border-white/10 bg-black/5 dark:bg-white/5 p-3">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-xl border border-[#3A86FF]/35 bg-[#3A86FF]/12 text-[#3A86FF] flex items-center justify-center shrink-0">
                    <tip.icon size={14} />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.12em] font-bold text-[#3A86FF]">{tip.title}</p>
                    <p className="text-[11px] text-gr dark:text-white/60 mt-1 leading-relaxed">{tip.text}</p>
                    <p className="text-[10px] font-bold text-dk dark:text-white mt-1.5">{tip.window}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </motion.div>
  );
});
