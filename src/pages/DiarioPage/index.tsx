import { useLocalDraft } from '../../hooks/useLocalDraft';
import { useLocalDateKey } from '../../hooks/useLocalDateKey';
import { calendarDayDifference } from '../../utils/dateKey';
import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, BarChart3, BookOpen, CalendarDays, CheckCircle2, Heart, PenLine, Trash2 } from 'lucide-react';
import { CardGlow } from '../../components/CardGlow';
import { PageHero } from '../../components/PageHero';
import { useAppContext } from '../../context/AppContext';
import { cn, glassCardClass } from '../../lib/utils';
import { pageTransition } from '../../lib/motion';
import { composeDiaryText, countDiaryWords, splitDiaryText } from '../../lib/diary';

const MOODS = [
  { value: 1, label: 'Muito baixo' },
  { value: 2, label: 'Baixo' },
  { value: 3, label: 'Neutro' },
  { value: 4, label: 'Bom' },
  { value: 5, label: 'Otimo' },
];

const PROMPTS = [
  'O que hoje pediu mais energia de você?',
  'Qual foi uma pequena coisa que funcionou?',
  'O que você quer deixar registrado para o seu eu de amanhã?',
  'Que cuidado simples faria diferenca agora?',
];

function getJourneyDay(startDate: string) {
  const start = new Date(`${startDate}T00:00:00`);
  const today = new Date();
  if (Number.isNaN(start.getTime())) return 1;
  const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const currentDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.max(1, Math.floor((currentDay.getTime() - startDay.getTime()) / 86400000) + 1);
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

export const DiarioPage = React.memo(function DiarioPage({
  setActiveTab,
  setActiveSubTab,
}: {
  setActiveTab: (tab: string) => void;
  setActiveSubTab: (tab: string | null) => void;
}) {
  const { state, user, syncStatus, saveDiary, deleteDiary, awardXP } = useAppContext();
  const todayKey = useLocalDateKey();
  let journeyDay = 1;
  try { journeyDay = Math.max(1, calendarDayDifference(todayKey, state.startDate) + 1); } catch { /* Uninitialized date. */ }
  const dayKey = String(journeyDay);
  const currentEntry = state.diary[dayKey];
  const currentEntryText = useMemo(() => splitDiaryText(currentEntry?.text), [currentEntry?.text]);
  const todayLabel = useMemo(() => new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }), []);
  const localDraft = useLocalDraft(`flexoramind:diary-draft:${user?.uid || 'public'}:${dayKey}`, { text: currentEntryText.body, gratitude: currentEntryText.gratitude, mood: currentEntry?.mood ?? 0, energy: currentEntry?.energy ?? 0 });
  const { text, gratitude, mood, energy } = localDraft.draft;
  const setText = (value: string) => localDraft.update({ text: value });
  const setGratitude = (value: string) => localDraft.update({ gratitude: value });
  const setMood = (value: number) => localDraft.update({ mood: value });
  const setEnergy = (value: number) => localDraft.update({ energy: value });
  const [promptIndex, setPromptIndex] = useState(() => new Date().getDay() % PROMPTS.length);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');


  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => setSaved(false), 2200);
    return () => window.clearTimeout(timer);
  }, [saved]);

  const history = useMemo(() => {
    return Object.entries(state.diary || {})
      .filter(([, entry]) => {
        const parsed = splitDiaryText(entry?.text);
        return Boolean(parsed.body || parsed.gratitude || parsed.activityLines.length);
      })
      .sort(([a], [b]) => Number(b) - Number(a))
      .slice(0, 10);
  }, [state.diary]);

  const weeklyStats = useMemo(() => {
    const currentDay = Number(dayKey);
    const entries = Array.from({ length: 7 }, (_, index) => state.diary[String(currentDay - index)])
      .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry?.text));
    const words = entries.reduce((sum, entry) => sum + (entry.wc || countDiaryWords(entry.text)), 0);
    const moodValues = entries.map((entry) => entry.mood || 0).filter(Boolean);
    const moodAverage = moodValues.length
      ? `${(moodValues.reduce((sum, value) => sum + value, 0) / moodValues.length).toFixed(1)}/5`
      : '--';
    return { entries: entries.length, words, moodAverage };
  }, [dayKey, state.diary]);

  const draftWords = countDiaryWords(composeDiaryText(text, gratitude));
  const openAgendaHistory = () => {
    setActiveSubTab('diario-historico');
    setActiveTab('calendario');
  };

  const handleSave = () => {
    const body = text.trim();
    const gratitudeText = gratitude.trim();
    if (!body && !gratitudeText) {
      setError('Escreva uma anotação ou uma gratidão antes de salvar.');
      return;
    }

    const finalText = composeDiaryText(body, gratitudeText);
    const isNew = !currentEntry?.text;
    saveDiary(dayKey, {
      text: finalText,
      mood,
      energy,
      tags: [],
      wc: countDiaryWords(finalText),
      ts: Date.now(),
    });
    if (isNew) awardXP(20, 'Entrada no diario', 'mental');
    setText(body);
    setGratitude(gratitudeText);
    setError('');
    localDraft.clear();
    setSaved(true);
  };

  const handleDeleteToday = () => {
    deleteDiary(dayKey);
    localDraft.clear();
    setText('');
    setMood(0);
    setEnergy(0);
    setGratitude('');
    setError('');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={pageTransition}
      className="app-page-spacing app-page-stack overflow-x-hidden"
    >
      <p role="status" className="ui-section-meta">{localDraft.error || (localDraft.dirty ? 'Rascunho neste dispositivo — ainda não enviado' : syncStatus === 'saved' ? 'Registros sincronizados' : 'Aguardando sincronização')}</p>
      <PageHero
        eyebrow="Diário"
        title="Registro do dia"
        description="Um lugar simples para escrever, marcar humor e guardar gratidão sem ferramentas extras."
        icon={BookOpen}
        metrics={[
          { icon: PenLine, label: 'Hoje', value: `${draftWords}`, helper: 'palavras no rascunho' },
          { icon: BarChart3, label: 'Semana', value: weeklyStats.entries, helper: 'entradas recentes' },
          { icon: Heart, label: 'Humor', value: weeklyStats.moodAverage, helper: 'media semanal' },
          { icon: CalendarDays, label: 'Agenda', value: history.length, helper: 'entradas centralizadas' },
        ]}
      />

      <section className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
        <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-gd to-gm opacity-70" />
        <CardGlow />
        <div className="relative z-10">
          <SectionTitle icon={BookOpen} title={todayLabel} helper={PROMPTS[promptIndex]} />

          <div className="mb-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setPromptIndex((current) => (current + 1) % PROMPTS.length)}
              className="rounded-2xl border border-gd/20 bg-gd/10 px-3 py-2 text-xs font-black text-gd transition hover:bg-gd/15"
            >
              Trocar pergunta
            </button>
            {currentEntry?.text ? (
              <button
                type="button"
                onClick={handleDeleteToday}
                className="inline-flex items-center gap-2 rounded-2xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs font-black text-red-500 transition hover:bg-red-500/15"
              >
                <Trash2 size={14} />
                Apagar hoje
              </button>
            ) : null}
          </div>

          <textarea
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              if (error) setError('');
            }}
            placeholder="Escreva o que vale lembrar sobre hoje."
            className="min-h-[220px] w-full resize-none rounded-2xl border border-black/5 bg-black/[0.03] p-4 text-sm leading-relaxed text-dk outline-none transition focus:border-gd dark:border-white/8 dark:bg-white/[0.04] dark:text-white"
          />

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-black/5 bg-black/[0.025] p-4 dark:border-white/8 dark:bg-white/[0.03]">
              <p className="mb-3 text-[10px] font-black uppercase tracking-[0.16em] text-gr dark:text-white/45">Humor</p>
              <div className="grid grid-cols-5 gap-1.5">
                {MOODS.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setMood(item.value)}
                    title={item.label}
                    className={cn(
                      'rounded-xl border py-2 text-sm font-black transition-all',
                      mood === item.value
                        ? 'border-gd bg-gd text-white'
                        : 'border-black/5 bg-white/40 text-gr hover:border-gd/25 dark:border-white/8 dark:bg-white/[0.03] dark:text-white/55',
                    )}
                  >
                    {item.value}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-black/5 bg-black/[0.025] p-4 dark:border-white/8 dark:bg-white/[0.03]">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gr dark:text-white/45">Energia</p>
                <span className="text-xs font-black text-gd">{energy}/5</span>
              </div>
              <input
                type="range"
                min="0"
                max="5"
                step="1"
                value={energy}
                onChange={(event) => setEnergy(Number(event.target.value))}
                className="w-full accent-gd"
              />
            </div>
          </div>

          <input
            value={gratitude}
            onChange={(event) => setGratitude(event.target.value)}
            placeholder="Uma gratidão opcional para anexar ao registro"
            className="mt-4 w-full rounded-2xl border border-black/5 bg-black/[0.03] px-4 py-3 text-sm text-dk outline-none transition focus:border-gd dark:border-white/8 dark:bg-white/[0.04] dark:text-white"
          />

          {error ? <p className="mt-3 text-xs font-bold text-red-500">{error}</p> : null}

          <button
            type="button"
            onClick={handleSave}
            className={cn(
              'mt-4 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-black transition-all',
              saved ? 'bg-emerald-500 text-white' : 'bg-gd text-white shadow-lg shadow-gd/25 hover:opacity-90 active:scale-[0.98]',
            )}
          >
            <CheckCircle2 size={17} />
            {saved ? 'Diário salvo' : currentEntry?.text ? 'Atualizar diário' : 'Salvar diário'}
          </button>
        </div>
      </section>

      <section className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
        <CardGlow />
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <SectionTitle icon={CalendarDays} title="Histórico na Agenda" helper="Entradas salvas ficam centralizadas no histórico de Diário da Agenda." />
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
