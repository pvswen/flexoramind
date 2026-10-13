import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Brain, CheckCircle2, Clock, Pause, Play, RotateCcw, Sparkles, Square, Wind } from 'lucide-react';
import { CardGlow } from '../../components/CardGlow';
import { PageHero } from '../../components/PageHero';
import { useAppContext } from '../../context/AppContext';
import { useSelfCareTimer } from '../../context/TimerContext';
import { cn, glassCardClass } from '../../lib/utils';
import { pageTransition } from '../../lib/motion';
import { triggerHaptic } from '../../utils/haptic';
import { formatTime } from '../../utils/formatTime';
import { useJourneyDay } from '../../hooks/useJourneyDay';
import { useFocusMode } from '../../hooks/useFocusMode';
import { countWords } from '../../utils/healthCalculations';

const SESSIONS = [
  { id: 'pause', title: 'Pausa curta', seconds: 60, helper: 'para desacelerar agora' },
  { id: 'focus', title: 'Retomar foco', seconds: 180, helper: 'respiração com atenção' },
  { id: 'rest', title: 'Descanso guiado', seconds: 300, helper: 'pausa mais longa' },
];

const GUIDED_JOURNEYS = [
  { id: 'morning', title: 'Foco Matinal', emoji: '🌅', seconds: 300, breathingId: 'calm', desc: 'Clareza e intenção para começar bem o dia' },
  { id: 'balance', title: 'Equilíbrio Zen', emoji: '🧘', seconds: 180, breathingId: 'equal', desc: 'Respiração cadenciada para aliviar a tensão' },
  { id: 'night', title: 'Desaceleração Noturna', emoji: '🌙', seconds: 420, breathingId: 'calm', desc: 'Prepara o corpo e a mente para o repouso' },
  { id: 'crisis', title: 'Alívio Imediato', emoji: '🆘', seconds: 120, breathingId: 'quick', desc: 'Acalma os batimentos em momentos de pico' },
];

const BREATHING = [
  { id: 'calm', title: 'Calma 4-6', inhale: 4, exhale: 6 },
  { id: 'equal', title: 'Equilibrada 5-5', inhale: 5, exhale: 5 },
  { id: 'quick', title: 'Leve 3-5', inhale: 3, exhale: 5 },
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

/**
 * A sessão em andamento fica salva no aparelho: o timer é global, e trocar de tela fazia a página
 * esquecer a sessão escolhida e não registrar a prática que terminava fora dela (B23).
 */
const RUN_KEY = 'flexoramind:meditation-run';
interface StoredRun { sessionId: string; breathingId: string; duration: number; started: boolean; recorded: boolean }
function readRun(): StoredRun | null {
  try {
    const parsed = JSON.parse(localStorage.getItem(RUN_KEY) || 'null') as StoredRun | null;
    return parsed && typeof parsed.sessionId === 'string' && Number(parsed.duration) > 0 ? parsed : null;
  } catch { return null; }
}
function writeRun(run: StoredRun) {
  try { localStorage.setItem(RUN_KEY, JSON.stringify(run)); } catch { /* modo privado */ }
}

export const MeditacaoPage = React.memo(function MeditacaoPage() {
  const { state, saveDiary, awardXP, unlockBadge } = useAppContext();
  const { selfCareTimer, updateSelfCareTimer } = useSelfCareTimer();
  const [initialRun] = useState(readRun);
  const [selectedSessionId, setSelectedSessionId] = useState(initialRun?.sessionId || SESSIONS[0].id);
  const [selectedBreathingId, setSelectedBreathingId] = useState(initialRun?.breathingId || BREATHING[0].id);
  const [activeDuration, setActiveDuration] = useState(initialRun?.duration || SESSIONS[0].seconds);
  const [saved, setSaved] = useState(false);
  const previousRunning = useRef(selfCareTimer.running);
  // Meditação em andamento ocupa a tela: sem a barra de navegação e com a tela acesa (M6).
  useFocusMode(selfCareTimer.running);
  const recordedForRun = useRef(initialRun?.recorded ?? false);
  // Parar manualmente não pode virar "concluída" quando o timer zera (B10).
  const stoppedManually = useRef(false);
  const runRef = useRef<StoredRun | null>(initialRun);
  const saveRun = (patch: Partial<StoredRun>) => {
    const base: StoredRun = runRef.current || { sessionId: selectedSessionId, breathingId: selectedBreathingId, duration: activeDuration, started: false, recorded: false };
    runRef.current = { ...base, ...patch };
    writeRun(runRef.current);
  };

  const selectedSession = SESSIONS.find((session) => session.id === selectedSessionId) || SESSIONS[0];
  const selectedBreathing = BREATHING.find((item) => item.id === selectedBreathingId) || BREATHING[0];
  const journeyDay = useJourneyDay(state.startDate);
  const dayKey = String(journeyDay);
  const elapsed = Math.max(0, activeDuration - selfCareTimer.time);
  const progress = activeDuration > 0 ? Math.min(100, (elapsed / activeDuration) * 100) : 0;

  const currentBreathCue = useMemo(() => {
    if (!selfCareTimer.running) return 'Preparar';
    const cycle = selectedBreathing.inhale + selectedBreathing.exhale;
    const step = elapsed % cycle;
    return step < selectedBreathing.inhale ? 'Inspire' : 'Expire';
  }, [elapsed, selectedBreathing, selfCareTimer.running]);

  useEffect(() => {
    if (selfCareTimer.running && (currentBreathCue === 'Inspire' || currentBreathCue === 'Expire')) {
      triggerHaptic('light');
    }
  }, [currentBreathCue, selfCareTimer.running]);

  const recordPractice = (completed: boolean) => {
    if (recordedForRun.current) return;
    const practiced = completed ? activeDuration : elapsed;
    if (practiced < 20) return;

    const currentEntry = state.diary[dayKey] || { text: '', mood: 0, energy: 0, tags: [], wc: 0, ts: Date.now() };
    const marker = `[Meditação: ${selectedSession.title} - ${formatTime(practiced)}${completed ? ' concluída' : ''}]`;
    const nextText = currentEntry.text ? `${currentEntry.text}\n\n${marker}` : marker;
    saveDiary(dayKey, {
      ...currentEntry,
      text: nextText,
      wc: countWords(nextText),
      ts: Date.now(),
    });
    awardXP(completed ? 15 : 8, completed ? 'Meditação concluída' : 'Meditação registrada', 'mental');
    unlockBadge('primeira_meditacao');
    recordedForRun.current = true;
    saveRun({ recorded: true });
    setSaved(true);
  };

  useEffect(() => {
    if (previousRunning.current && !selfCareTimer.running && selfCareTimer.time === 0 && !stoppedManually.current) {
      recordPractice(true);
    }
    previousRunning.current = selfCareTimer.running;
  }, [selfCareTimer.running, selfCareTimer.time]);

  // Sessão que terminou enquanto a pessoa estava em outra tela: registra ao voltar.
  useEffect(() => {
    const run = runRef.current;
    if (run?.started && !run.recorded && !selfCareTimer.running && selfCareTimer.time === 0) recordPractice(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => setSaved(false), 2200);
    return () => window.clearTimeout(timer);
  }, [saved]);

  const prepareSession = (sessionId: string) => {
    const session = SESSIONS.find((item) => item.id === sessionId) || SESSIONS[0];
    setSelectedSessionId(session.id);
    setActiveDuration(session.seconds);
    recordedForRun.current = false;
    stoppedManually.current = false;
    runRef.current = { sessionId: session.id, breathingId: selectedBreathingId, duration: session.seconds, started: false, recorded: false };
    writeRun(runRef.current);
    setSaved(false);
    updateSelfCareTimer({ running: false, time: session.seconds });
  };

  const prepareGuidedJourney = (journey: typeof GUIDED_JOURNEYS[0]) => {
    triggerHaptic('medium');
    setSelectedSessionId(journey.id);
    setSelectedBreathingId(journey.breathingId);
    setActiveDuration(journey.seconds);
    recordedForRun.current = false;
    stoppedManually.current = false;
    runRef.current = { sessionId: journey.id, breathingId: journey.breathingId, duration: journey.seconds, started: false, recorded: false };
    writeRun(runRef.current);
    setSaved(false);
    updateSelfCareTimer({ running: false, time: journey.seconds });
  };

  const toggleTimer = () => {
    if (selfCareTimer.running) {
      updateSelfCareTimer({ running: false });
      return;
    }

    const time = selfCareTimer.time > 0 ? selfCareTimer.time : selectedSession.seconds;
    const duration = selfCareTimer.time <= 0 ? selectedSession.seconds : activeDuration;
    if (selfCareTimer.time <= 0) {
      setActiveDuration(selectedSession.seconds);
      recordedForRun.current = false;
    }
    stoppedManually.current = false;
    runRef.current = { sessionId: selectedSessionId, breathingId: selectedBreathingId, duration, started: true, recorded: recordedForRun.current };
    writeRun(runRef.current);
    setSaved(false);
    updateSelfCareTimer({ running: true, time });
  };

  const stopTimer = () => {
    stoppedManually.current = true;
    recordPractice(false);
    // Mesmo sem registro (menos de 20 s), esta sessão não conta mais como concluída.
    saveRun({ recorded: true });
    updateSelfCareTimer({ running: false, time: 0 });
  };

  const resetTimer = () => {
    recordedForRun.current = false;
    stoppedManually.current = false;
    runRef.current = { sessionId: selectedSessionId, breathingId: selectedBreathingId, duration: selectedSession.seconds, started: false, recorded: false };
    writeRun(runRef.current);
    setSaved(false);
    updateSelfCareTimer({ running: false, time: selectedSession.seconds });
    setActiveDuration(selectedSession.seconds);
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
        eyebrow="Meditação"
        title="Respiração guiada"
        description="Escolha uma duração, acompanhe o ritmo e registre a prática quando terminar."
        icon={Sparkles}
        metrics={[
          { icon: Clock, label: 'Tempo', value: formatTime(selfCareTimer.time || selectedSession.seconds), helper: selfCareTimer.running ? 'em andamento' : selectedSession.title },
          { icon: Wind, label: 'Ritmo', value: selectedBreathing.title, helper: `${selectedBreathing.inhale}s / ${selectedBreathing.exhale}s` },
          { icon: Brain, label: 'Etapa', value: currentBreathCue, helper: 'próximo passo' },
          { icon: CheckCircle2, label: 'Registro', value: saved ? 'Salvo' : 'Pendente', helper: `dia ${dayKey}` },
        ]}
      />

      {/* Sessões Guiadas Temáticas — Fase 4.3 */}
      <section className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
        <div className="absolute inset-x-0 top-0 h-1 bg-gd opacity-70" />
        <CardGlow />
        <div className="relative z-10">
          <SectionTitle icon={Sparkles} title="Sessões Guiadas Temáticas" helper="Programas desenvolvidos para diferentes momentos do seu dia." />
          <div className="grid gap-2.5 sm:grid-cols-2">
            {GUIDED_JOURNEYS.map((j) => {
              const isSelected = selectedSessionId === j.id;
              return (
                <button
                  key={j.id}
                  type="button"
                  onClick={() => prepareGuidedJourney(j)}
                  className={cn(
                    'flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-all select-none active:scale-95',
                    isSelected
                      ? 'border-gd bg-gd/12 shadow-sm shadow-gd/10 ring-1 ring-gd/30'
                      : 'border-black/5 bg-black/[0.025] hover:border-gd/25 dark:border-white/8 dark:bg-white/[0.03]'
                  )}
                >
                  <span className="text-2xl mt-0.5">{j.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-black text-dk dark:text-white truncate">{j.title}</p>
                      <span className="text-[12.5px] font-black text-gd shrink-0">{formatTime(j.seconds)}</span>
                    </div>
                    <p className="mt-1 text-xs text-gr dark:text-white/55 leading-snug">{j.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
        <CardGlow />
        <div className="relative z-10">
          <SectionTitle icon={Clock} title="Duração Personalizada" helper="Selecione uma sessão simples antes de iniciar." />
          <div className="grid gap-2 sm:grid-cols-3">
            {SESSIONS.map((session) => (
              <button
                key={session.id}
                type="button"
                onClick={() => { triggerHaptic('light'); prepareSession(session.id); }}
                className={cn(
                  'rounded-2xl border p-4 text-left transition-all select-none active:scale-95',
                  selectedSessionId === session.id
                    ? 'border-gd bg-gd/10 shadow-sm'
                    : 'border-black/5 bg-black/[0.025] hover:border-gd/25 dark:border-white/8 dark:bg-white/[0.03]',
                )}
              >
                <p className="text-sm font-black text-dk dark:text-white">{session.title}</p>
                <p className="mt-1 text-xs text-gr dark:text-white/55">{session.helper}</p>
                <p className="mt-3 text-xs font-black text-gd">{formatTime(session.seconds)}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
        <CardGlow />
        <div className="relative z-10">
          <SectionTitle icon={Wind} title="Ritmo de respiração" helper="Use apenas como guia visual. Pule qualquer pausa que desconforte." />
          <div className="mb-5 grid gap-2 sm:grid-cols-3">
            {BREATHING.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => { setSelectedBreathingId(item.id); saveRun({ breathingId: item.id }); }}
                className={cn(
                  'rounded-2xl border px-3 py-2.5 text-center text-xs font-black transition-all',
                  selectedBreathingId === item.id
                    ? 'border-gd bg-gd text-white'
                    : 'border-black/5 bg-black/[0.025] text-gr hover:border-gd/25 dark:border-white/8 dark:bg-white/[0.03] dark:text-white/55',
                )}
              >
                {item.title}
              </button>
            ))}
          </div>

          <div className="flex flex-col items-center gap-5">
            <div className="relative flex h-60 w-60 items-center justify-center select-none">
              {/* Outer pulsating ripple */}
              <motion.div
                className="absolute inset-2 rounded-full border-2 border-gd/20"
                animate={{
                  scale: selfCareTimer.running && currentBreathCue === 'Inspire' ? 1.22 : 0.9,
                  opacity: selfCareTimer.running ? 0.75 : 0.25,
                }}
                transition={{
                  duration: currentBreathCue === 'Inspire' ? selectedBreathing.inhale : selectedBreathing.exhale,
                  ease: [0.37, 0, 0.2, 1],
                }}
              />
              {/* Middle ambient glow */}
              <motion.div
                className="absolute inset-8 rounded-full border border-gd/30 bg-gd/10 backdrop-blur-xs"
                animate={{
                  scale: selfCareTimer.running && currentBreathCue === 'Inspire' ? 1.15 : 0.92,
                }}
                transition={{
                  duration: currentBreathCue === 'Inspire' ? selectedBreathing.inhale : selectedBreathing.exhale,
                  ease: [0.37, 0, 0.2, 1],
                }}
              />
              {/* Inner glowing pulsating orb */}
              <motion.div
                className="h-32 w-32 rounded-full bg-linear-to-br from-gd via-gm to-cyan-400 opacity-80 shadow-[0_0_40px_rgba(37,99,235,0.3)] blur-[1px]"
                animate={{
                  scale: selfCareTimer.running && currentBreathCue === 'Inspire' ? 1.25 : 0.85,
                  filter: selfCareTimer.running && currentBreathCue === 'Inspire' ? 'brightness(1.18)' : 'brightness(0.92)',
                }}
                transition={{
                  duration: currentBreathCue === 'Inspire' ? selectedBreathing.inhale : selectedBreathing.exhale,
                  ease: [0.37, 0, 0.2, 1],
                }}
              />
              {/* Central text overlay */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <p className="text-4xl font-black tabular-nums text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
                  {formatTime(selfCareTimer.time)}
                </p>
                <motion.p
                  key={currentBreathCue}
                  initial={{ opacity: 0.7, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-1 text-sm font-black tracking-wider text-cyan-200 drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]"
                >
                  {currentBreathCue}
                </motion.p>
                <p className="mt-1 text-xs font-bold text-white/80 drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)]">
                  {Math.round(progress)}% concluído
                </p>
              </div>
            </div>

            <div className="w-full max-w-md overflow-hidden rounded-full bg-black/8 dark:bg-white/10">
              <div className="h-2 rounded-full bg-gd transition-all" style={{ width: `${progress}%` }} />
            </div>

            <div className="flex w-full gap-2">
              <button
                type="button"
                onClick={() => { triggerHaptic('light'); toggleTimer(); }}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gd py-3.5 text-sm font-black text-white shadow-lg shadow-gd/25 transition hover:opacity-90 active:scale-95 select-none"
              >
                {selfCareTimer.running ? <Pause size={18} /> : <Play size={18} />}
                {selfCareTimer.running ? 'Pausar' : selfCareTimer.time > 0 ? 'Continuar' : 'Iniciar'}
              </button>
              <button
                type="button"
                onClick={() => { triggerHaptic('warning'); stopTimer(); }}
                className="flex h-[52px] w-[52px] items-center justify-center rounded-2xl bg-red-500 text-white transition hover:opacity-90 active:scale-95 select-none"
                aria-label="Parar e registrar"
              >
                <Square size={18} />
              </button>
              <button
                type="button"
                onClick={() => { triggerHaptic('light'); resetTimer(); }}
                className="flex h-[52px] w-[52px] items-center justify-center rounded-2xl border border-black/8 bg-black/[0.04] text-gr transition hover:text-gd dark:border-white/10 dark:bg-white/[0.04] dark:text-white/55 active:scale-95 select-none"
                aria-label="Reiniciar"
              >
                <RotateCcw size={18} />
              </button>
            </div>

            <p className="text-center text-xs leading-relaxed text-gr dark:text-white/55">
              {saved ? 'Prática registrada no Diário.' : 'Ao finalizar pelo timer ou pelo botão parar, práticas acima de 20s são registradas no Diário.'}
            </p>
          </div>
        </div>
      </section>
    </motion.div>
  );
});
