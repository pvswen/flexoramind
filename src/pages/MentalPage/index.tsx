import { useLocalDateKey } from '../../hooks/useLocalDateKey';
import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Activity, ArrowRight, Brain, CalendarDays, CheckCircle2, Heart, Smile, Sparkles, Wind } from 'lucide-react';
import { CardGlow } from '../../components/CardGlow';
import { PageHero } from '../../components/PageHero';
import { useAppContext } from '../../context/AppContext';
import { cn, glassCardClass } from '../../lib/utils';
import { pageTransition } from '../../lib/motion';
import { triggerHaptic } from '../../utils/haptic';

const MOODS = [
  { value: 1, label: 'Muito baixo', emoji: '😞' },
  { value: 2, label: 'Baixo', emoji: '😕' },
  { value: 3, label: 'Neutro', emoji: '😐' },
  { value: 4, label: 'Bom', emoji: '😊' },
  { value: 5, label: 'Otimo', emoji: '🤩' },
];

const GROUNDING_STEPS = [
  'Nomeie 5 coisas que você vê.',
  'Toque 4 texturas ao seu redor.',
  'Perceba 3 sons diferentes.',
  'Identifique 2 cheiros ou respire devagar.',
  'Tome um gole de agua ou note 1 sabor.',
];

const CHECKIN_NOTES = [
  'Uma pequena pausa tambem conta.',
  'Observe o que você sente antes de tentar resolver tudo.',
  'O registro ajuda a enxergar padroes com o tempo.',
];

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

function average(values: number[]) {
  if (!values.length) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export const MentalPage = React.memo(function MentalPage({
  setActiveTab,
  setActiveSubTab,
}: {
  setActiveTab: (tab: string) => void;
  setActiveSubTab: (tab: string | null) => void;
}) {
  const { state, saveCheckin, awardXP } = useAppContext();
  const today = useLocalDateKey();
  const todayCheckin = state.dailyCheckins?.[today];
  const [mood, setMood] = useState(todayCheckin?.mood ?? 0);
  const [energy, setEnergy] = useState(todayCheckin?.energy ?? 0);
  const [note, setNote] = useState(todayCheckin?.notes ?? '');
  const [groundingDone, setGroundingDone] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setMood(todayCheckin?.mood ?? 0);
    setEnergy(todayCheckin?.energy ?? 0);
    setNote(todayCheckin?.notes ?? '');
  }, [todayCheckin?.mood, todayCheckin?.energy, todayCheckin?.notes]);

  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => setSaved(false), 2200);
    return () => window.clearTimeout(timer);
  }, [saved]);

  const recentCheckins = useMemo(() => {
    return Object.values(state.dailyCheckins || {})
      .filter((item) => item?.date && (item.mood || item.energy))
      .sort((a, b) => String(b.date).localeCompare(String(a.date)))
      .slice(0, 7);
  }, [state.dailyCheckins]);

  const moodAverage = useMemo(() => {
    const value = average(recentCheckins.map((item) => Number(item.mood || 0)).filter(Boolean));
    return value ? `${value.toFixed(1)}/5` : '--';
  }, [recentCheckins]);

  const energyAverage = useMemo(() => {
    const value = average(recentCheckins.map((item) => Number(item.energy || 0)).filter(Boolean));
    return value ? `${value.toFixed(1)}/5` : '--';
  }, [recentCheckins]);

  const selectedMoodEmoji = MOODS.find((item) => item.value === mood)?.emoji || '—';
  const selectedMoodLabel = MOODS.find((item) => item.value === mood)?.label || 'Pendente';
  const openAgendaHistory = () => {
    setActiveSubTab('mental-historico');
    setActiveTab('calendario');
  };

  const handleSave = () => {
    if (!mood && !energy && !note.trim()) return;
    const alreadyHadMentalCheckin = Boolean(todayCheckin?.mood || todayCheckin?.energy || todayCheckin?.notes);
    saveCheckin({
      date: today,
      mood: mood || undefined,
      energy: energy || undefined,
      notes: note.trim() || undefined,
    });
    if (!alreadyHadMentalCheckin) awardXP(15, 'Check-in mental', 'mental');
    triggerHaptic('success');
    setSaved(true);
  };

  const toggleGrounding = (step: string) => {
    triggerHaptic('light');
    setGroundingDone((current) =>
      current.includes(step) ? current.filter((item) => item !== step) : [...current, step],
    );
  };

  // XP quando completa o aterramento
  useEffect(() => {
    if (groundingDone.length === GROUNDING_STEPS.length) {
      triggerHaptic('success');
      awardXP(10, 'Aterramento completo', 'mental');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groundingDone.length]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={pageTransition}
      className="app-page-spacing app-page-stack overflow-x-hidden"
    >
      <PageHero
        eyebrow="Mente"
        title="Check-in mental"
        description="Registre humor, energia e uma nota curta. A tela fica focada no que dá para usar hoje."
        icon={Brain}
        metrics={[
          { icon: Smile, label: 'Humor', value: mood ? `${selectedMoodEmoji} ${selectedMoodLabel}` : 'Pendente', helper: mood ? 'selecionado agora' : 'sem registro' },
          { icon: Activity, label: 'Energia', value: energy ? `${energy}/5` : '--', helper: 'nivel atual' },
          { icon: Heart, label: 'Media humor', value: moodAverage, helper: 'ultimos registros' },
          { icon: Sparkles, label: 'Media energia', value: energyAverage, helper: 'ultimos registros' },
        ]}
      />

      <section className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
        <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-gd to-gm opacity-70" />
        <CardGlow />
        <div className="relative z-10">
          <SectionTitle icon={Smile} title="Registro de hoje" helper={CHECKIN_NOTES[new Date().getDay() % CHECKIN_NOTES.length]} />

          {/* Humor com emojis — Fase 4.1 */}
          <div className="grid grid-cols-5 gap-2">
            {MOODS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => { triggerHaptic('light'); setMood(item.value); }}
                className={cn(
                  'min-h-[72px] rounded-2xl border px-2 py-3 text-center transition-all select-none active:scale-95',
                  mood === item.value
                    ? 'border-gd bg-gd/15 shadow-lg shadow-gd/20 scale-105'
                    : 'border-black/5 bg-black/[0.03] hover:border-gd/25 dark:border-white/8 dark:bg-white/[0.04]',
                )}
              >
                <span className="block text-2xl">{item.emoji}</span>
                <span className="mt-1 block text-[9px] font-bold leading-tight text-gr dark:text-white/60">{item.label}</span>
              </button>
            ))}
          </div>

          {/* Energia como células de bateria — Fase 4.1 */}
          <div className="mt-5 rounded-2xl border border-black/5 bg-black/[0.025] p-4 dark:border-white/8 dark:bg-white/[0.03]">
            <div className="mb-3 flex items-center justify-between gap-3">
              <label className="text-[10px] font-black uppercase tracking-[0.16em] text-gr dark:text-white/45">Energia</label>
              <span className="text-xs font-black text-gd">{energy || 0}/5</span>
            </div>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => { triggerHaptic('light'); setEnergy(level); }}
                  aria-label={`Energia ${level}`}
                  className={cn(
                    'flex-1 h-8 rounded-xl border-2 transition-all select-none active:scale-95',
                    energy >= level
                      ? 'bg-gd border-gd shadow-sm shadow-gd/20'
                      : 'bg-black/5 border-black/10 dark:bg-white/5 dark:border-white/10 hover:border-gd/30'
                  )}
                />
              ))}
            </div>
          </div>

          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={220}
            placeholder="O que esta ocupando sua mente agora?"
            className="mt-4 min-h-[110px] w-full resize-none rounded-2xl border border-black/5 bg-black/[0.03] p-4 text-sm text-dk outline-none transition-all focus:border-gd dark:border-white/8 dark:bg-white/[0.04] dark:text-white"
          />
          <div className="mt-2 flex items-center justify-between gap-3 text-[10px] font-bold text-gr dark:text-white/40">
            <span>{note.length}/220</span>
            <span>{today}</span>
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={!mood && !energy && !note.trim()}
            className={cn(
              'mt-4 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-black transition-all active:scale-[0.98] select-none',
              saved
                ? 'bg-emerald-500 text-white'
                : !mood && !energy && !note.trim()
                  ? 'bg-black/5 text-gr/50 dark:bg-white/5'
                  : 'bg-gd text-white shadow-lg shadow-gd/25 hover:opacity-90',
            )}
          >
            <CheckCircle2 size={17} />
            {saved ? 'Registro salvo' : 'Salvar check-in'}
          </button>
        </div>
      </section>

      <section className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
        <CardGlow />
        <div className="relative z-10">
          <SectionTitle icon={Wind} title="Aterramento 5-4-3-2-1" helper="Use quando a mente estiver acelerada. Marque cada passo apenas se fizer sentido agora." />

          {/* Barra de progresso do aterramento — Fase 4.2 */}
          {groundingDone.length > 0 && (
            <div className="mb-4 space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-bold">
                <span className="text-gr dark:text-white/50">{groundingDone.length} de 5 passos</span>
                <span className="text-gd">{Math.round(groundingDone.length / 5 * 100)}%</span>
              </div>
              <div className="h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                <motion.div
                  animate={{ width: `${groundingDone.length / 5 * 100}%` }}
                  transition={{ duration: 0.4 }}
                  className="h-full rounded-full bg-linear-to-r from-gd to-gm"
                />
              </div>
              {groundingDone.length === GROUNDING_STEPS.length && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-[11px] font-black text-gd flex items-center gap-1"
                >
                  <CheckCircle2 size={12} /> Aterramento completo 🌿 +10 XP Mental
                </motion.p>
              )}
            </div>
          )}

          <div className="space-y-2">
            {GROUNDING_STEPS.map((step, index) => {
              const checked = groundingDone.includes(step);
              return (
                <button
                  key={step}
                  type="button"
                  onClick={() => toggleGrounding(step)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-all select-none active:scale-[0.99]',
                    checked
                      ? 'border-emerald-500/25 bg-emerald-500/10'
                      : 'border-black/5 bg-black/[0.025] hover:border-gd/25 dark:border-white/8 dark:bg-white/[0.03]',
                  )}
                >
                  <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-black', checked ? 'bg-emerald-500 text-white' : 'bg-gd/10 text-gd')}>
                    {checked ? <CheckCircle2 size={16} /> : index + 1}
                  </span>
                  <span className="text-sm font-semibold text-dk dark:text-white/85">{step}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
        <CardGlow />
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <SectionTitle icon={CalendarDays} title="Histórico na Agenda" helper="Humor e energia ficam no histórico de Saúde da Agenda." />
          <button
            type="button"
            onClick={openAgendaHistory}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gd px-4 py-3 text-sm font-black text-white shadow-lg shadow-gd/20 transition hover:opacity-90 active:scale-[0.98] select-none"
          >
            Abrir Agenda
            <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </motion.div>
  );
});






