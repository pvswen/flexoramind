import { useLocalDateKey } from '../hooks/useLocalDateKey';
import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Bed, CalendarDays, CheckCircle2, Clock, Moon, Star, Target } from 'lucide-react';
import { CardGlow } from './CardGlow';
import { PageHero } from './PageHero';
import { useAppContext } from '../context/AppContext';
import { cn, glassCardClass } from '../lib/utils';
import { pageTransition } from '../lib/motion';
import { triggerHaptic } from '../utils/haptic';

const QUALITY_LABELS: Record<number, string> = {
  1: 'Muito ruim',
  2: 'Ruim',
  3: 'Regular',
  4: 'Boa',
  5: 'Excelente',
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function computeSleepScore(hours: number, quality: number) {
  const hourScore = clamp(100 - Math.abs(8 - hours) * 16, 0, 100);
  const qualityScore = clamp((quality / 5) * 100, 0, 100);
  return Math.round(hourScore * 0.55 + qualityScore * 0.45);
}

function scoreLabel(score: number) {
  if (score >= 85) return 'Excelente';
  if (score >= 70) return 'Boa';
  if (score >= 55) return 'Regular';
  if (score >= 40) return 'Ruim';
  return 'Muito ruim';
}

function getScoreBadgeClass(score: number) {
  if (score >= 80) return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/25';
  if (score >= 65) return 'text-blue-500 bg-blue-500/10 border-blue-500/25';
  if (score >= 50) return 'text-amber-500 bg-amber-500/10 border-amber-500/25';
  return 'text-rose-500 bg-rose-500/10 border-rose-500/25';
}

function SectionTitle({ icon: Icon, title, helper }: { icon: React.ElementType; title: string; helper?: string }) {
  return (
    <div className="mb-4 flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-gd/20 bg-gd/10 text-gd">
        <Icon size={18} />
      </div>
      <div>
        <h2 className="text-base font-black text-dk dark:text-white">{title}</h2>
        {helper ? <p className="mt-1 text-xs leading-relaxed text-gr dark:text-white/55">{helper}</p> : null}
      </div>
    </div>
  );
}

export const SleepTracker = React.memo(function SleepTracker({
  setActiveTab,
  setActiveSubTab,
}: {
  setActiveTab: (tab: string) => void;
  setActiveSubTab: (tab: string | null) => void;
}) {
  const { state, saveCheckin, awardXP } = useAppContext();
  const today = useLocalDateKey();
  const todayCheckin = state.dailyCheckins?.[today];
  const [sleepHours, setSleepHours] = useState(todayCheckin?.sleepHours ?? 7.5);
  const [sleepQuality, setSleepQuality] = useState(todayCheckin?.sleepQuality ?? 3);
  const [sleepNotes, setSleepNotes] = useState(todayCheckin?.sleepNotes ?? '');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSleepHours(todayCheckin?.sleepHours ?? 7.5);
    setSleepQuality(todayCheckin?.sleepQuality ?? 3);
    setSleepNotes(todayCheckin?.sleepNotes ?? '');
  }, [todayCheckin?.sleepHours, todayCheckin?.sleepQuality, todayCheckin?.sleepNotes]);

  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => setSaved(false), 2200);
    return () => window.clearTimeout(timer);
  }, [saved]);

  const sleepEntries = useMemo(() => {
    return Object.values(state.dailyCheckins || {})
      .filter((entry) => entry?.date && typeof entry.sleepHours === 'number' && typeof entry.sleepQuality === 'number')
      .map((entry) => ({
        date: entry.date,
        hours: Number(entry.sleepHours),
        quality: Number(entry.sleepQuality),
        notes: entry.sleepNotes || '',
      }))
      .sort((a, b) => String(a.date).localeCompare(String(b.date)));
  }, [state.dailyCheckins]);

  const last7 = useMemo(() => sleepEntries.slice(-7), [sleepEntries]);
  const score = computeSleepScore(sleepHours, sleepQuality);
  const averageHours = useMemo(() => {
    if (!last7.length) return '--';
    const avg = last7.reduce((sum, entry) => sum + entry.hours, 0) / last7.length;
    return `${avg.toFixed(1)}h`;
  }, [last7]);
  const averageQuality = useMemo(() => {
    if (!last7.length) return '--';
    const avg = last7.reduce((sum, entry) => sum + entry.quality, 0) / last7.length;
    return `${avg.toFixed(1)}/5`;
  }, [last7]);

  const recommendation = useMemo(() => {
    if (sleepHours < 7) return 'Você registrou menos de 7h. Tente proteger um horário de descanso hoje.';
    if (sleepQuality <= 2) return 'Qualidade baixa. Observe cafeina, estresse, tela e ambiente antes de dormir.';
    if (sleepHours > 9.5) return 'Sono alto. Compare com sua energia durante o dia.';
    return 'Registro dentro de uma faixa estavel. Mantenha horarios parecidos quando puder.';
  }, [sleepHours, sleepQuality]);
  const openAgendaHistory = () => {
    setActiveSubTab('sono-historico');
    setActiveTab('calendario');
  };

  const handleSave = () => {
    triggerHaptic('success');
    const alreadyHadSleep = Boolean(todayCheckin?.sleepHours || todayCheckin?.sleepQuality);
    saveCheckin({
      date: today,
      sleepHours,
      sleepQuality,
      sleepNotes: sleepNotes.trim() || undefined,
    });
    if (!alreadyHadSleep) awardXP(10, 'Registro de sono', 'physical');
    setSaved(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={pageTransition}
      className="app-page-spacing app-page-stack overflow-x-hidden"
    >
      <PageHero
        eyebrow="Sono"
        title="Registro de descanso"
        description="Salve horas, qualidade e observações. Registros anteriores ficam centralizados na Agenda."
        icon={Moon}
        metrics={[
          { icon: Star, label: 'Score', value: score, helper: scoreLabel(score) },
          { icon: Clock, label: 'Horas', value: `${sleepHours.toFixed(1)}h`, helper: 'hoje' },
          { icon: Target, label: 'Qualidade', value: `${sleepQuality}/5`, helper: QUALITY_LABELS[Math.round(sleepQuality)] },
          { icon: CalendarDays, label: 'Media 7d', value: averageHours, helper: `${averageQuality} qualidade` },
        ]}
      />

      <section className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
        <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-gd to-gm opacity-70" />
        <CardGlow />
        <div className="relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <SectionTitle icon={Bed} title="Registro de hoje" helper={recommendation} />
            <div className={cn('self-start sm:self-center px-3 py-1.5 rounded-full text-xs font-black border flex items-center gap-1.5 shrink-0 select-none shadow-xs', getScoreBadgeClass(score))}>
              <Star size={13} fill="currentColor" />
              <span>Score {score}/100 • {scoreLabel(score)}</span>
            </div>
          </div>

          <div className="rounded-2xl border border-black/5 bg-black/[0.025] p-4 dark:border-white/8 dark:bg-white/[0.03]">
            <div className="mb-3 flex items-center justify-between">
              <label className="text-[10px] font-black uppercase tracking-[0.16em] text-gr dark:text-white/45">Horas dormidas</label>
              <span className="text-sm font-black text-gd">{sleepHours.toFixed(1)}h</span>
            </div>
            <input
              type="range"
              min="4"
              max="12"
              step="0.5"
              value={sleepHours}
              onChange={(event) => setSleepHours(Number(event.target.value))}
              className="w-full accent-gd cursor-pointer"
              aria-label="Horas dormidas"
            />
            <div className="mt-2 flex justify-between text-[10px] font-bold text-gr dark:text-white/35 select-none">
              <span>4h</span>
              <span>8h (recomendado)</span>
              <span>12h</span>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-black/5 bg-black/[0.025] p-4 dark:border-white/8 dark:bg-white/[0.03]">
            <div className="mb-3 flex items-center justify-between">
              <label className="text-[10px] font-black uppercase tracking-[0.16em] text-gr dark:text-white/45">Qualidade</label>
              <span className="text-xs font-black text-gd">{QUALITY_LABELS[Math.round(sleepQuality)]}</span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => { triggerHaptic('light'); setSleepQuality(value); }}
                  className={cn(
                    'rounded-2xl border py-3 text-center transition-all select-none active:scale-95',
                    sleepQuality === value
                      ? 'border-gd bg-gd text-white shadow-lg shadow-gd/20 scale-[1.02]'
                      : 'border-black/5 bg-white/45 text-gr hover:border-gd/25 dark:border-white/8 dark:bg-white/[0.03] dark:text-white/55',
                  )}
                >
                  <span className="block text-sm font-black">{value}</span>
                  <Star size={12} className="mx-auto mt-1" fill={sleepQuality >= value ? 'currentColor' : 'none'} />
                </button>
              ))}
            </div>
          </div>

          {/* Gráfico semanal dos últimos 7 dias */}
          {last7.length > 0 && (
            <div className="mt-4 rounded-2xl border border-black/5 bg-black/[0.025] p-4 dark:border-white/8 dark:bg-white/[0.03]">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-[0.16em] text-gr dark:text-white/45">Últimos 7 dias</span>
                <span className="text-[10px] font-bold text-gd">Meta: 8h/noite</span>
              </div>
              <div className="flex items-end justify-between gap-2 h-24 pt-4 relative">
                <div className="absolute left-0 right-0 top-[33.3%] border-b border-dashed border-gd/30 pointer-events-none" />
                {last7.map((entry, idx) => {
                  const barHeight = Math.min(100, Math.round((entry.hours / 12) * 100));
                  const isGoalMet = entry.hours >= 7 && entry.hours <= 9;
                  const dateLabel = new Date(entry.date + 'T00:00:00').toLocaleDateString('pt-BR', { weekday: 'narrow' });
                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <span className="text-[9px] font-black text-dk dark:text-white leading-none">{entry.hours}h</span>
                      <div className="w-full max-w-[24px] h-full flex items-end">
                        <div
                          style={{ height: `${barHeight}%` }}
                          className={cn(
                            'w-full rounded-t-lg transition-all',
                            isGoalMet ? 'bg-linear-to-t from-gd to-gl' : 'bg-linear-to-t from-orange-400 to-amber-300'
                          )}
                        />
                      </div>
                      <span className="text-[9px] font-bold text-gr dark:text-white/40 uppercase">{dateLabel}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <textarea
            value={sleepNotes}
            onChange={(event) => setSleepNotes(event.target.value)}
            maxLength={220}
            placeholder="Algo afetou seu sono? Ex.: acordou a noite, treino tarde, estresse..."
            className="mt-4 min-h-[100px] w-full resize-none rounded-2xl border border-black/5 bg-black/[0.03] p-4 text-sm text-dk outline-none transition focus:border-gd dark:border-white/8 dark:bg-white/[0.04] dark:text-white"
          />
          <div className="mt-2 text-right text-[10px] font-bold text-gr dark:text-white/35">{sleepNotes.length}/220</div>

          <button
            type="button"
            onClick={handleSave}
            className={cn(
              'mt-4 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-black transition-all select-none',
              saved ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/25' : 'bg-gd text-white shadow-lg shadow-gd/25 hover:opacity-90 active:scale-95',
            )}
          >
            <CheckCircle2 size={17} />
            {saved ? 'Sono salvo com sucesso!' : 'Salvar sono'}
          </button>
        </div>
      </section>

      <section className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
        <CardGlow />
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <SectionTitle icon={CalendarDays} title="Histórico na Agenda Geral" helper="Sono fica no histórico de Saúde da Agenda, junto dos outros check-ins." />
          <button
            type="button"
            onClick={openAgendaHistory}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gd px-4 py-3 text-sm font-black text-white shadow-lg shadow-gd/20 transition hover:opacity-90"
          >
            Abrir Agenda
            <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </motion.div>
  );
});
