import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Smile, Heart, Wind, Play, Pause, Book, CheckCircle2, Square, Phone, Eye, Ear, Hand, Flower2, Coffee, Quote, Sparkles, ChevronRight, Flame, Gift, Sun, Sprout, RefreshCcw, Activity, Droplets, Brain, BarChart3, Pen, Clock, X, ArrowRight } from 'lucide-react';
import { cn, glassCardClass } from '../../lib/utils';
import { CardGlow } from '../../components/CardGlow';
import { useAppContext } from '../../context/AppContext';
import { useTimerContext } from '../../context/TimerContext';
import { DIARY_TAGS, MOOD_DATA, AFFIRMATIONS, JOURNALING_PROMPTS } from '../../constants';
import { calculateWeeklySummary } from '../../utils/summary';
import { POSITIVE_THOUGHTS } from '../../data/positiveThoughts';

// ── Accent tokens ────────────────────────────────────────────────────────────
const A = {
  text:   'text-gd',
  bg:     'bg-gd',
  bgLt:   'bg-gd/10',
  bgMd:   'bg-gd/20',
  border: 'border-gd/30',
  grad:   'from-gd to-gm',
  gradOv: 'from-gd/20 via-transparent to-gm/10',
};

// ── Breathing techniques ─────────────────────────────────────────────────────
const BREATH_TECHS = [
  {
    id: 'coherencia',
    label: 'Coerência',
    sub: '5s inspire / 5s expire',
    phases: [
      { name: 'Inspire', dur: 5, scale: 1 },
      { name: 'Expire',  dur: 5, scale: 0 },
    ],
  },
  {
    id: 'box',
    label: 'Box 4-4-4-4',
    sub: '4s cada fase',
    phases: [
      { name: 'Inspire', dur: 4, scale: 1 },
      { name: 'Segure',  dur: 4, scale: 1 },
      { name: 'Expire',  dur: 4, scale: 0 },
      { name: 'Segure',  dur: 4, scale: 0 },
    ],
  },
  {
    id: '478',
    label: '4-7-8',
    sub: 'Relaxamento profundo',
    phases: [
      { name: 'Inspire', dur: 4, scale: 1 },
      { name: 'Segure',  dur: 7, scale: 1 },
      { name: 'Expire',  dur: 8, scale: 0 },
    ],
  },
];

// ── Guided session steps ──────────────────────────────────────────────────────
const SESSION_STEPS = [
  {
    id: 'body',
    icon: Activity,
    title: 'Scan Corporal',
    desc: 'Percorra da cabeça aos pés. Clique nas zonas com tensão.',
    areas: [
      { id: 'jaw',   label: 'Rosto',    tip: 'Solte os dentes e relaxe a testa.' },
      { id: 'neck',  label: 'Pescoço',  tip: 'Afaste os ombros das orelhas, expire devagar.' },
      { id: 'chest', label: 'Peito',    tip: 'Expanda as costelas para os lados ao inspirar.' },
      { id: 'belly', label: 'Abdômen',  tip: 'Pare de segurar a barriga. Deixe amolecer.' },
      { id: 'arms',  label: 'Braços',   tip: 'Solte punhos e dedos, sinta a temperatura das mãos.' },
      { id: 'legs',  label: 'Pernas',   tip: 'Entregue o peso do corpo ao chão ou cadeira.' },
    ],
  },
  {
    id: 'ground',
    icon: Eye,
    title: 'Aterramento 5-4-3-2-1',
    desc: 'Ancore-se no presente usando seus sentidos.',
    senses: [
      { n: 5, icon: Eye,    label: 'Visão',   desc: 'Encontre 5 coisas ao redor que normalmente não notaria.' },
      { n: 4, icon: Hand,   label: 'Tato',    desc: 'Toque 4 texturas diferentes agora — tecido, mesa, relógio.' },
      { n: 3, icon: Ear,    label: 'Audição', desc: 'Isole 3 sons distintos no ambiente. Feche os olhos.' },
      { n: 2, icon: Flower2,label: 'Olfato',  desc: 'Identifique 2 aromas próximos ou evoque um cheiro calmo.' },
      { n: 1, icon: Coffee, label: 'Paladar', desc: 'Dê um gole de água ou concentre-se no sabor atual da boca.' },
    ],
  },
  {
    id: 'wins',
    icon: Sprout,
    title: 'Micro-Vitórias',
    desc: 'Celebre cada pequena conquista de hoje.',
    wins: [
      { id: 'water',   label: 'Bebi água',        icon: Droplets },
      { id: 'breathe', label: 'Respirei fundo',    icon: Wind },
      { id: 'kind',    label: 'Fui gentil comigo', icon: Heart },
      { id: 'sun',     label: 'Tomei sol',         icon: Sun },
      { id: 'bed',     label: 'Levantei da cama',  icon: Flame },
    ],
  },
];

// ── Cognitive reframing ───────────────────────────────────────────────────────
const REFRAMES = [
  { bad: 'Tudo vai dar errado hoje.',                     good: 'Não posso prever o futuro. Farei o meu melhor agora.' },
  { bad: 'Sou uma fraude / não sou bom o suficiente.',    good: 'Minhas conquistas são reais e merecidas.' },
  { bad: 'Ninguém se importa comigo.',                    good: 'Minha mente foca no negativo. Há pessoas que me apoiam.' },
  { bad: 'Não consigo suportar esse sentimento.',         good: 'É desconfortável, mas é passageiro. Já sobrevivi a dias piores.' },
];

// ── Section label helper ──────────────────────────────────────────────────────
const SL = ({ icon: Icon, label }: { icon: React.ElementType; label: string }) => (
  <div className={`text-[10px] font-bold tracking-[2.5px] uppercase mb-4 flex items-center gap-2 ${A.text}`}>
    <Icon size={13} /> ✦ {label}
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
export const MentalPage = React.memo(() => {
  const { state, saveDiary, awardXP } = useAppContext();
  const { selfCareTimer, updateSelfCareTimer } = useTimerContext();

  const todayStr = new Date().toISOString().split('T')[0];
  const today = new Date();
  const startDate = useMemo(() => new Date(state.startDate + 'T00:00:00'), [state.startDate]);
  const currentDay = useMemo(() => {
    const s = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
    const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    return Math.floor((t.getTime() - s.getTime()) / 86400000) + 1;
  }, [today, startDate]);
  const weeklySummary = useMemo(() => calculateWeeklySummary(state, currentDay), [state, currentDay]);

  // ── Tabs ──────────────────────────────────────────────────────────────────
  const [tab, setTab] = useState<'hoje' | 'diario'>('hoje');

  // ── Check-in ──────────────────────────────────────────────────────────────
  const [mood, setMood]         = useState(0);
  const [energy, setEnergy]     = useState(0);
  const [moodSaved, setMoodSaved] = useState(false);

  // ── Breathing ─────────────────────────────────────────────────────────────
  const [breathTechIdx, setBreathTechIdx] = useState(0);
  const breathRef = useRef({ phaseIdx: 0, elapsed: 0 });
  const [breathDisplay, setBreathDisplay] = useState({ phaseIdx: 0, elapsed: 0 });

  useEffect(() => {
    if (!selfCareTimer.running) {
      breathRef.current = { phaseIdx: 0, elapsed: 0 };
      setBreathDisplay({ phaseIdx: 0, elapsed: 0 });
      return;
    }
    const iv = setInterval(() => {
      const tech = BREATH_TECHS[breathTechIdx];
      const { phaseIdx, elapsed } = breathRef.current;
      const phase = tech.phases[phaseIdx];
      const next = elapsed + 1;
      if (next >= phase.dur) {
        breathRef.current = { phaseIdx: (phaseIdx + 1) % tech.phases.length, elapsed: 0 };
      } else {
        breathRef.current = { phaseIdx, elapsed: next };
      }
      setBreathDisplay({ ...breathRef.current });
    }, 1000);
    return () => clearInterval(iv);
  }, [selfCareTimer.running, breathTechIdx]);

  const currentTech  = BREATH_TECHS[breathTechIdx];
  const currentPhase = currentTech.phases[breathDisplay.phaseIdx];
  const breathScale  = currentPhase?.scale ?? 0;

  const handleStopBreathing = () => {
    const time = selfCareTimer.time;
    updateSelfCareTimer({ running: false, time: 0 });
    if (time > 0) {
      const ex = state.diary[String(currentDay)] || { text: '', mood: 0, energy: 0, tags: [], wc: 0, ts: Date.now() };
      saveDiary(currentDay, { ...ex, text: ex.text ? `${ex.text}\n\n[Respiração: ${time}s]` : `[Respiração: ${time}s]`, ts: Date.now() });
      awardXP(15, 'Técnica de respiração', 'mental');
    }
  };

  // ── Guided session ────────────────────────────────────────────────────────
  const [sessionStep, setSessionStep] = useState(0);
  const [scannedAreas, setScannedAreas] = useState<string[]>([]);
  const [checkedSenses, setCheckedSenses] = useState<number[]>([]);
  const [checkedWins, setCheckedWins]     = useState<string[]>([]);
  const sessionDone = sessionStep >= SESSION_STEPS.length;

  // ── Positive thoughts ─────────────────────────────────────────────────────
  const positiveThoughts = useMemo(() => POSITIVE_THOUGHTS, []);
  const [wisdomQuote, setWisdomQuote]       = useState<string | null>(null);
  const [isWisdomFlipped, setIsWisdomFlipped] = useState(false);

  // ── Reframing ─────────────────────────────────────────────────────────────
  const [activeReframe, setActiveReframe] = useState<number | null>(null);

  // ── Desapego ──────────────────────────────────────────────────────────────
  const [releaseText, setReleaseText]   = useState('');
  const [isReleasing, setIsReleasing]   = useState(false);
  const handleRelease = () => {
    if (!releaseText.trim()) return;
    setIsReleasing(true);
    setTimeout(() => { setReleaseText(''); setIsReleasing(false); awardXP(5, 'Prática de desapego', 'mental'); }, 2000);
  };

  // ── Diary ─────────────────────────────────────────────────────────────────
  const [text, setText]               = useState('');
  const [textError, setTextError]     = useState('');
  const [tags, setTags]               = useState<string[]>([]);
  const [gratitude, setGratitude]     = useState(['', '', '']);
  const [gratitudeError, setGratitudeError] = useState('');
  const [currentPrompt, setCurrentPrompt]   = useState('');
  const [showHistory, setShowHistory]       = useState(false);

  const handleSaveDiary = () => {
    if (!text.trim()) { setTextError('Por favor, escreva algo no diário.'); return; }
    setTextError('');
    const wc = text.trim().split(/\s+/).length;
    const dayKey = String(currentDay);
    const isNew = !state.diary[dayKey];
    saveDiary(dayKey, { text, mood, energy, tags, wc, ts: Date.now() });
    if (isNew) awardXP(20, 'Entrada no diário', 'mental');
    setText(''); setMood(0); setEnergy(0); setTags([]);
  };

  const handleSaveGratitude = () => {
    if (gratitude.some(g => !g.trim())) { setGratitudeError('Preencha todos os campos.'); return; }
    setGratitudeError('');
    const ex = state.diary[String(currentDay)] || { text: '', mood: 0, energy: 0, tags: [], wc: 0, ts: Date.now() };
    const gt = gratitude.map(g => `[Gratidão: ${g.trim()}]`).join('\n');
    saveDiary(currentDay, { ...ex, text: ex.text ? `${ex.text}\n\n${gt}` : gt, ts: Date.now() });
    awardXP(15, 'Registro de gratidão', 'mental');
    setGratitude(['', '', '']);
  };

  const handleSaveMood = () => {
    if (mood === 0) return;
    const ex = state.diary[String(currentDay)] || { text: '', mood: 0, energy: 0, tags: [], wc: 0, ts: Date.now() };
    saveDiary(currentDay, { ...ex, mood, energy, ts: Date.now() });
    awardXP(10, 'Registro de humor', 'mental');
    setMoodSaved(true);
    setTimeout(() => setMoodSaved(false), 3000);
  };

  // ── Mood history chart (last 7 days) ──────────────────────────────────────
  const moodHistory = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = currentDay - 6 + i;
      const entry = d > 0 ? state.diary[String(d)] : null;
      const dayDate = new Date(startDate);
      dayDate.setDate(dayDate.getDate() + (d - 1));
      return {
        label: ['D','S','T','Q','Q','S','S'][dayDate.getDay()],
        mood: (entry as any)?.mood ?? 0,
      };
    });
  }, [state.diary, currentDay, startDate]);

  // ── Diary history (last 5 entries) ────────────────────────────────────────
  const diaryHistory = useMemo(() => {
    return Object.entries(state.diary)
      .filter(([, e]: any) => e?.text)
      .sort(([a], [b]) => Number(b) - Number(a))
      .slice(0, 5)
      .map(([day, e]: any) => ({
        day: Number(day),
        text: e.text as string,
        mood: e.mood as number,
        tags: (e.tags || []) as string[],
      }));
  }, [state.diary]);

  // ── Affirmation ───────────────────────────────────────────────────────────
  const [currentAffirmation] = useState(() => AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)]);

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.15 }}
      className="space-y-5 pb-28 pt-4 md:pt-6 overflow-x-hidden"
    >
      {/* ── Tab Navigation ────────────────────────────────────────────────── */}
      <div className="relative flex items-center gap-1 p-1 bg-black/5 dark:bg-white/5 rounded-2xl border border-black/5 dark:border-white/5">
        {(['hoje', 'diario'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              'relative flex flex-1 items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all',
              tab === t ? 'bg-gd text-white shadow-lg shadow-gd/20' : 'text-gr dark:text-white/40 hover:text-dk dark:hover:text-white'
            )}
          >
            {t === 'hoje' ? <><Brain size={13} /> Hoje</> : <><Book size={13} /> Diário</>}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">

      {/* ══════════════════════ TAB: HOJE ═══════════════════════════════════ */}
      {tab === 'hoje' && (
        <motion.div key="hoje" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 12 }} transition={{ duration: 0.18 }} className="space-y-4">

          {/* Afirmação do Dia */}
          <div className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
            <div className={`absolute top-0 left-0 right-0 h-1 bg-linear-to-r ${A.grad}`} />
            <CardGlow />
            <div className="relative z-10 flex items-start gap-3">
              <Quote size={18} className={`${A.text} shrink-0 mt-0.5`} />
              <p className="font-serif text-sm italic text-dk dark:text-white/90 leading-relaxed">"{currentAffirmation}"</p>
            </div>
          </div>

          {/* ── Check-in Hero ─────────────────────────────────────────────── */}
          <div className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
            <div className={`absolute top-0 left-0 right-0 h-1 bg-linear-to-r ${A.grad}`} />
            <CardGlow />
            <div className="relative z-10">
              <SL icon={Smile} label="Check-in do Dia" />
              <p className="text-xs text-gr dark:text-white/60 mb-4">Como você está agora?</p>
              <div className="flex justify-between gap-1.5 mb-5">
                {MOOD_DATA.map((m) => (
                  <button
                    key={m.v}
                    onClick={() => setMood(m.v)}
                    className={cn(
                      'flex-1 flex flex-col items-center gap-1 py-3 rounded-2xl text-2xl transition-all',
                      mood === m.v ? 'bg-gd scale-110 shadow-lg shadow-gd/30' : 'bg-black/3 dark:bg-white/3 grayscale opacity-50 hover:opacity-80'
                    )}
                  >
                    {m.em}
                    <span className="text-[9px] font-bold text-gr dark:text-white/50">{m.lb}</span>
                  </button>
                ))}
              </div>
              <p className="text-[10px] font-bold uppercase tracking-[2px] text-gr dark:text-white/40 mb-2">Energia</p>
              <div className="flex gap-1.5 mb-5">
                {[1,2,3,4,5].map((v) => (
                  <button
                    key={v}
                    onClick={() => setEnergy(v)}
                    className={cn(
                      'flex-1 h-2.5 rounded-full transition-all',
                      v <= energy ? 'bg-gm shadow-sm shadow-gm/30' : 'bg-black/8 dark:bg-white/8'
                    )}
                  />
                ))}
              </div>
              <button
                onClick={handleSaveMood}
                disabled={mood === 0 || moodSaved}
                className={cn(
                  'w-full py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all duration-300',
                  moodSaved
                    ? 'bg-green-500 text-white'
                    : mood === 0
                    ? 'bg-black/5 dark:bg-white/5 text-gr cursor-not-allowed'
                    : 'bg-gd text-white shadow-lg shadow-gd/25 hover:opacity-90 active:scale-[0.98]'
                )}
              >
                {moodSaved
                  ? <motion.span initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="flex items-center gap-2"><CheckCircle2 size={16} /> Check-in Salvo!</motion.span>
                  : <><CheckCircle2 size={16} /> Salvar Check-in</>}
              </button>
            </div>
          </div>

          {/* ── Breathing Ritual ──────────────────────────────────────────── */}
          <div className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
            <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-60`} />
            <CardGlow />
            <div className="relative z-10">
              <SL icon={Wind} label="Ritual de Respiração" />

              {/* Technique selector */}
              <div className="flex flex-wrap gap-2 mb-5">
                {BREATH_TECHS.map((tech, i) => (
                  <button
                    key={tech.id}
                    onClick={() => { setBreathTechIdx(i); updateSelfCareTimer({ running: false, time: 0 }); }}
                    className={cn(
                      'flex-1 min-w-[80px] px-3 py-2 rounded-xl text-[11px] font-black border transition-all',
                      breathTechIdx === i ? 'bg-gd text-white border-gd shadow-md shadow-gd/20' : 'bg-black/3 dark:bg-white/3 border-white/10 text-gr dark:text-white/60 hover:border-gd/30'
                    )}
                  >
                    <div>{tech.label}</div>
                    <div className="text-[9px] font-medium opacity-70">{tech.sub}</div>
                  </button>
                ))}
              </div>

              {/* Animated circle */}
              <div className="flex flex-col items-center gap-5 py-2">
                <div className="relative w-44 h-44 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border-4 border-gd/10" />
                  <motion.div
                    animate={{ scale: selfCareTimer.running ? (breathScale ? 1.6 : 1.0) : 1.0 }}
                    transition={{ duration: currentPhase?.dur ?? 5, ease: 'easeInOut' }}
                    className="w-24 h-24 rounded-full bg-linear-to-br from-gd to-gm opacity-70 blur-sm"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
                    <span className="text-2xl font-black tabular-nums text-dk dark:text-white">
                      {Math.floor(selfCareTimer.time / 60)}:{String(selfCareTimer.time % 60).padStart(2, '0')}
                    </span>
                    {selfCareTimer.running && (
                      <motion.span
                        key={`${breathDisplay.phaseIdx}-${breathTechIdx}`}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`text-[11px] font-black ${A.text}`}
                      >
                        {currentPhase?.name}
                      </motion.span>
                    )}
                  </div>
                </div>

                {/* Duration selector */}
                <div className="flex gap-2">
                  {[60, 180, 300].map((s) => (
                    <button
                      key={s}
                      onClick={() => updateSelfCareTimer({ running: false, time: s })}
                      className={cn(
                        'px-4 py-2 rounded-xl text-[11px] font-black border transition-all',
                        selfCareTimer.time === s && !selfCareTimer.running
                          ? 'bg-gd text-white border-gd shadow-sm'
                          : 'bg-black/3 dark:bg-white/3 border-white/10 text-gr dark:text-white/60'
                      )}
                    >
                      {s / 60} min
                    </button>
                  ))}
                </div>

                {/* Controls */}
                <div className="flex gap-3 w-full">
                  <button
                    onClick={() => {
                      if (!selfCareTimer.running && selfCareTimer.time === 0) updateSelfCareTimer({ running: true, time: 60 });
                      else updateSelfCareTimer({ running: !selfCareTimer.running });
                    }}
                    className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-gd text-white rounded-2xl font-black shadow-lg shadow-gd/25 hover:opacity-90 transition-all active:scale-[0.98]"
                  >
                    {selfCareTimer.running ? <Pause size={18} /> : <Play size={18} />}
                    {selfCareTimer.running ? 'Pausar' : selfCareTimer.time === 0 ? 'Iniciar' : 'Retomar'}
                  </button>
                  {(selfCareTimer.time > 0 || selfCareTimer.running) && (
                    <button
                      onClick={handleStopBreathing}
                      aria-label="Parar"
                      className="px-5 py-3.5 bg-red-500/90 text-white rounded-2xl font-black shadow-sm hover:opacity-90 transition-all"
                    >
                      <Square size={18} />
                    </button>
                  )}
                </div>
                <p className="text-[10px] text-gr dark:text-white/40 text-center">
                  {selfCareTimer.running ? `${currentPhase?.name} — ciclo ${breathDisplay.phaseIdx + 1} de ${currentTech.phases.length}` : 'Inspire quando o círculo expandir, expire quando contrair.'}
                </p>
              </div>
            </div>
          </div>

          {/* ── Guided Session ────────────────────────────────────────────── */}
          <div className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
            <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-50`} />
            <CardGlow />
            <div className="relative z-10">
              <SL icon={Sparkles} label="Sessão Guiada" />

              {/* Step indicator */}
              <div className="flex items-center gap-2 mb-5">
                {SESSION_STEPS.map((s, i) => (
                  <React.Fragment key={s.id}>
                    <button
                      onClick={() => setSessionStep(i)}
                      className={cn(
                        'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black border transition-all',
                        sessionStep === i
                          ? `${A.bg} border-gd text-white shadow-sm`
                          : i < sessionStep
                          ? 'bg-green-500/10 border-green-500/30 text-green-600 dark:text-green-400'
                          : 'bg-black/3 dark:bg-white/3 border-white/10 text-gr dark:text-white/40'
                      )}
                    >
                      <s.icon size={11} />
                      <span className="hidden sm:inline">{s.title}</span>
                      {i < sessionStep && <CheckCircle2 size={10} />}
                    </button>
                    {i < SESSION_STEPS.length - 1 && (
                      <div className={cn('flex-1 h-px', i < sessionStep ? 'bg-green-500/30' : 'bg-black/5 dark:bg-white/8')} />
                    )}
                  </React.Fragment>
                ))}
              </div>

              {!sessionDone ? (() => {
                const step = SESSION_STEPS[sessionStep];
                return (
                  <AnimatePresence mode="wait">
                    <motion.div key={step.id} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.18 }}>
                      <div className="flex items-center gap-2 mb-2">
                        <step.icon size={16} className={A.text} />
                        <h4 className="text-sm font-black text-dk dark:text-white">{step.title}</h4>
                      </div>
                      <p className="text-xs text-gr dark:text-white/60 mb-4">{step.desc}</p>

                      {/* Body scan */}
                      {step.id === 'body' && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {step.areas!.map((area) => {
                            const done = scannedAreas.includes(area.id);
                            return (
                              <button
                                key={area.id}
                                onClick={() => { if (!done) { setScannedAreas(p => [...p, area.id]); awardXP(3, 'Scan corporal', 'mental'); } }}
                                className={cn(
                                  'p-3 rounded-2xl border text-left transition-all duration-200',
                                  done ? `${A.bgLt} ${A.border}` : 'bg-black/3 dark:bg-white/3 border-white/10 hover:border-gd/25'
                                )}
                              >
                                <div className={cn('text-xs font-black mb-1', done ? A.text : 'text-dk dark:text-white/85')}>{area.label}</div>
                                <AnimatePresence>
                                  {done && (
                                    <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="text-[10px] text-gr dark:text-white/55 leading-relaxed overflow-hidden">
                                      {area.tip}
                                    </motion.p>
                                  )}
                                </AnimatePresence>
                                {!done && <div className="text-[10px] text-gr dark:text-white/40">Toque para observar</div>}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Grounding */}
                      {step.id === 'ground' && (
                        <div className="space-y-2">
                          {step.senses!.map(({ n, icon: Ic, label, desc }) => {
                            const done = checkedSenses.includes(n);
                            return (
                              <button
                                key={n}
                                onClick={() => { if (!done) { setCheckedSenses(p => [...p, n]); awardXP(3, 'Aterramento', 'mental'); } }}
                                className={cn(
                                  'w-full flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all',
                                  done ? `${A.bgLt} ${A.border}` : 'bg-black/3 dark:bg-white/3 border-white/10 hover:border-gd/25'
                                )}
                              >
                                <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-black text-base', done ? `${A.bg} text-white` : `${A.bgLt} ${A.text}`)}>
                                  {n}
                                </div>
                                <div className="min-w-0">
                                  <div className={cn('text-xs font-black flex items-center gap-1.5 mb-0.5', done ? A.text : 'text-dk dark:text-white/85')}>
                                    <Ic size={12} /> {label}
                                    {done && <CheckCircle2 size={11} className="text-green-500" />}
                                  </div>
                                  <p className="text-[10px] text-gr dark:text-white/55 leading-relaxed">{desc}</p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Micro-wins */}
                      {step.id === 'wins' && (
                        <div className="flex flex-wrap gap-2">
                          {step.wins!.map(({ id, label, icon: Ic }) => {
                            const done = checkedWins.includes(id);
                            return (
                              <button
                                key={id}
                                onClick={() => { if (!done) { setCheckedWins(p => [...p, id]); awardXP(5, 'Micro-vitória', 'mental'); } }}
                                className={cn(
                                  'px-3.5 py-2 rounded-full text-[11px] font-bold border flex items-center gap-1.5 transition-all',
                                  done ? 'bg-gd border-gd text-white scale-105' : 'bg-black/3 dark:bg-white/3 border-white/10 text-dk dark:text-white/80 hover:border-gd/30'
                                )}
                              >
                                <Ic size={13} /> {label}
                                {done && <CheckCircle2 size={11} />}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <div className="flex gap-3 mt-5">
                        {sessionStep > 0 && (
                          <button onClick={() => setSessionStep(p => p - 1)} className="px-4 py-2.5 rounded-2xl border border-gd/25 text-gd text-xs font-black transition-all hover:bg-gd/5">
                            Voltar
                          </button>
                        )}
                        <button
                          onClick={() => setSessionStep(p => p + 1)}
                          className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-gd text-white rounded-2xl font-black text-xs shadow-lg shadow-gd/20 hover:opacity-90 transition-all"
                        >
                          {sessionStep < SESSION_STEPS.length - 1 ? <><ArrowRight size={14} /> Próxima etapa</> : <><CheckCircle2 size={14} /> Concluir sessão</>}
                        </button>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                );
              })() : (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-3 py-6 text-center">
                  <div className="w-16 h-16 rounded-full bg-green-500/15 border border-green-500/25 flex items-center justify-center">
                    <CheckCircle2 size={32} className="text-green-500" />
                  </div>
                  <p className="font-black text-dk dark:text-white">Sessão concluída!</p>
                  <p className="text-xs text-gr dark:text-white/50">Você cuidou do seu corpo, mente e celebrou suas conquistas.</p>
                  <button onClick={() => { setSessionStep(0); setScannedAreas([]); setCheckedSenses([]); setCheckedWins([]); }} className="px-5 py-2.5 border border-gd/30 text-gd text-xs font-black rounded-2xl hover:bg-gd/5 transition-all">
                    Reiniciar sessão
                  </button>
                </motion.div>
              )}
            </div>
          </div>

          {/* ── Pensamento Positivo ───────────────────────────────────────── */}
          <div className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
            <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-50`} />
            <CardGlow />
            <div className="relative z-10">
              <SL icon={Sparkles} label="Pensamento Positivo" />
              <p className="text-xs text-gr dark:text-white/60 mb-4">Vire a carta para revelar um pensamento.</p>
              <div className="flex justify-center" style={{ perspective: '1000px' }}>
                <motion.div
                  className="w-full max-w-sm relative cursor-pointer h-28"
                  style={{ transformStyle: 'preserve-3d' }}
                  animate={{ rotateY: isWisdomFlipped ? 180 : 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  onClick={() => {
                    if (!isWisdomFlipped) {
                      const q = positiveThoughts[Math.floor(Math.random() * positiveThoughts.length)];
                      setWisdomQuote(typeof q === 'string' ? q : (q as any).text || String(q));
                      setIsWisdomFlipped(true);
                      awardXP(5, 'Pensamento positivo', 'mental');
                    } else {
                      setIsWisdomFlipped(false);
                      setTimeout(() => setWisdomQuote(null), 300);
                    }
                  }}
                >
                  <div className={`absolute inset-0 bg-linear-to-br ${A.grad} rounded-2xl flex items-center justify-center shadow-lg`} style={{ backfaceVisibility: 'hidden' }}>
                    <Sparkles size={28} className="text-white opacity-60" />
                  </div>
                  <div className={`absolute inset-0 bg-dk dark:bg-white/10 rounded-2xl flex items-center justify-center shadow-lg border ${A.border} p-4`} style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
                    <p className="text-xs text-center font-bold italic text-dk dark:text-white">"{wisdomQuote}"</p>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>

          {/* ── Espaço de Desapego ────────────────────────────────────────── */}
          <div className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
            <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-40`} />
            <CardGlow />
            <div className="relative z-10">
              <SL icon={Wind} label="Espaço de Desapego" />
              <p className="text-xs text-gr dark:text-white/60 mb-4">Escreva o que pesa. Depois, solte.</p>
              <AnimatePresence mode="wait">
                {!isReleasing ? (
                  <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, filter: 'blur(8px)', scale: 1.04 }} transition={{ duration: 0.8 }} className="space-y-3">
                    <textarea
                      value={releaseText}
                      onChange={(e) => setReleaseText(e.target.value)}
                      placeholder="O que está pesando hoje?"
                      className={`w-full min-h-[100px] p-4 border-2 ${A.border} dark:border-white/10 rounded-2xl bg-black/3 dark:bg-white/3 text-sm dark:text-white focus:border-gd outline-none resize-none transition-all`}
                    />
                    <button
                      onClick={handleRelease}
                      disabled={!releaseText.trim()}
                      className={cn(
                        'w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all',
                        releaseText.trim() ? `bg-linear-to-r ${A.grad} text-white shadow-lg hover:opacity-90` : 'bg-black/5 dark:bg-white/5 text-gr cursor-not-allowed'
                      )}
                    >
                      <Wind size={15} /> Respirar e Soltar
                    </button>
                  </motion.div>
                ) : (
                  <motion.div key="released" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center py-8 gap-3">
                    <Wind size={36} className="text-gd/70 animate-pulse" />
                    <p className="text-sm text-gr italic font-serif">Pensamento liberado para o vento...</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* ── Troca de Lente ────────────────────────────────────────────── */}
          <div className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
            <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-40`} />
            <CardGlow />
            <div className="relative z-10">
              <SL icon={RefreshCcw} label="Troca de Lente" />
              <p className="text-xs text-gr dark:text-white/60 mb-4">Selecione um pensamento difícil para ver outra perspectiva.</p>
              <div className="space-y-2">
                {REFRAMES.map((item, idx) => (
                  <div key={idx} className={cn('rounded-2xl border overflow-hidden transition-all duration-200', activeReframe === idx ? `${A.bgLt} ${A.border}` : 'bg-black/3 dark:bg-white/3 border-white/10 hover:border-gd/20')}>
                    <button onClick={() => { setActiveReframe(activeReframe === idx ? null : idx); if (activeReframe !== idx) awardXP(5, 'Reenquadramento', 'mental'); }} className="w-full flex items-center justify-between p-4 text-left">
                      <span className="text-xs font-bold text-dk dark:text-white/90 pr-4">"{item.bad}"</span>
                      <ChevronRight size={15} className={cn(`${A.text} transition-transform shrink-0`, activeReframe === idx && 'rotate-90')} />
                    </button>
                    <AnimatePresence>
                      {activeReframe === idx && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="px-4 pb-4 border-t border-gd/10 overflow-hidden">
                          <div className="pt-3 flex gap-2 items-start">
                            <Sparkles size={13} className="text-gd/70 shrink-0 mt-0.5" />
                            <p className="text-xs font-medium italic text-gd leading-relaxed">{item.good}</p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── CVV ───────────────────────────────────────────────────────── */}
          <div className={cn(glassCardClass, 'relative overflow-hidden p-5 bg-dk dark:bg-white/5 border-gd/20')}>
            <div className={`absolute inset-0 bg-linear-to-br ${A.gradOv} pointer-events-none`} />
            <div className="relative z-10 flex items-start gap-4">
              <div className={`w-11 h-11 rounded-2xl ${A.bgLt} ${A.text} flex items-center justify-center shrink-0`}><Phone size={20} /></div>
              <div className="flex-1">
                <h3 className="text-base font-black text-dk dark:text-white mb-1">Precisa de Ajuda?</h3>
                <p className="text-xs text-gr dark:text-white/60 mb-4">O <strong className="text-dk dark:text-white">CVV</strong> oferece apoio emocional gratuito e sigiloso, 24h por dia.</p>
                <a href="tel:188" className="inline-flex items-center justify-center gap-2 w-full px-6 py-3.5 bg-gd text-white rounded-2xl font-black shadow-lg shadow-gd/25 hover:opacity-90 transition-all text-sm">
                  <Phone size={15} /> Ligue 188
                </a>
              </div>
            </div>
          </div>

        </motion.div>
      )}

      {/* ══════════════════════ TAB: DIÁRIO ═════════════════════════════════ */}
      {tab === 'diario' && (
        <motion.div key="diario" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.18 }} className="space-y-4">

          {/* ── Mood chart ────────────────────────────────────────────────── */}
          <div className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
            <div className={`absolute top-0 left-0 right-0 h-1 bg-linear-to-r ${A.grad}`} />
            <CardGlow />
            <div className="relative z-10">
              <SL icon={BarChart3} label="Humor da Semana" />
              <div className="flex items-end justify-between gap-1.5 h-24 mb-2">
                {moodHistory.map((d, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div className="flex-1 w-full flex items-end">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: d.mood > 0 ? `${(d.mood / 5) * 100}%` : '4px' }}
                        transition={{ delay: i * 0.04, duration: 0.4 }}
                        className={cn('w-full rounded-t-lg', d.mood > 0 ? 'bg-linear-to-t from-gd to-gm' : 'bg-black/8 dark:bg-white/8 rounded-lg')}
                      />
                    </div>
                    <span className="text-[9px] font-black text-gr dark:text-white/40">{d.label}</span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between text-[10px] text-gr dark:text-white/40">
                <span>Sem registro</span>
                <span>Máx: Incrível</span>
              </div>
              <div className="mt-3 pt-3 border-t border-black/5 dark:border-white/8 grid grid-cols-3 gap-2 text-center">
                <div>
                  <div className={`text-lg font-black ${A.text}`}>{weeklySummary.workoutsDone}</div>
                  <div className="text-[9px] text-gr dark:text-white/40 uppercase tracking-wider">Treinos</div>
                </div>
                <div>
                  <div className={`text-lg font-black ${A.text}`}>{weeklySummary.completedTasks}</div>
                  <div className="text-[9px] text-gr dark:text-white/40 uppercase tracking-wider">Tarefas</div>
                </div>
                <div>
                  <div className={`text-lg font-black ${A.text}`}>{weeklySummary.avgHydration > 0 ? `${weeklySummary.avgHydration}ml` : '—'}</div>
                  <div className="text-[9px] text-gr dark:text-white/40 uppercase tracking-wider">Hidrat. média</div>
                </div>
              </div>
            </div>
          </div>

          {/* ── Diário + Gratidão ─────────────────────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-4">

            {/* Diário */}
            <div className={cn(glassCardClass, 'relative overflow-hidden p-5 flex flex-col')}>
              <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-60`} />
              <CardGlow />
              <div className="relative z-10 flex flex-col flex-1">
                <SL icon={Pen} label="Diário de Reflexão" />
                <button
                  onClick={() => setCurrentPrompt(JOURNALING_PROMPTS[Math.floor(Math.random() * JOURNALING_PROMPTS.length)])}
                  className={`text-[10px] font-black ${A.text} hover:opacity-70 mb-3 uppercase tracking-wider text-left transition-opacity`}
                >
                  ✦ Gerar sugestão
                </button>
                {currentPrompt && (
                  <div className={`text-xs italic text-gr dark:text-white/60 mb-3 ${A.bgLt} p-3 rounded-xl border ${A.border} flex gap-2`}>
                    <Quote size={12} className={`${A.text} shrink-0 mt-0.5`} />
                    <span>{currentPrompt}</span>
                  </div>
                )}
                <textarea
                  className={cn('w-full min-h-[160px] flex-1 p-4 border-2 rounded-2xl font-sans text-sm text-dk dark:text-white bg-black/3 dark:bg-white/3 focus:border-gd outline-none transition-all resize-none', textError ? 'border-red-500' : 'border-black/5 dark:border-white/8')}
                  placeholder="Como foi seu dia? O que está em sua mente?"
                  value={text}
                  onChange={e => { setText(e.target.value); if (textError) setTextError(''); }}
                />
                {textError && <p className="text-red-500 text-[10px] mt-1 font-bold">{textError}</p>}
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {DIARY_TAGS.map(tag => (
                    <button
                      key={tag.label}
                      onClick={() => setTags(p => p.includes(tag.label) ? p.filter(t => t !== tag.label) : [...p, tag.label])}
                      className={cn('px-2.5 py-1 rounded-full text-[9px] font-black border flex items-center gap-1 transition-all', tags.includes(tag.label) ? 'bg-gd border-gd text-white' : 'bg-black/3 dark:bg-white/3 border-white/10 text-gr dark:text-white/60')}
                    >
                      {tag.icon} {tag.label}
                    </button>
                  ))}
                </div>
                <button onClick={handleSaveDiary} className="w-full mt-4 py-3.5 bg-gd text-white rounded-2xl font-black flex items-center justify-center gap-2 shadow-lg shadow-gd/25 hover:opacity-90 active:scale-[0.98] transition-all">
                  <CheckCircle2 size={16} /> Salvar Diário
                </button>
              </div>
            </div>

            {/* Gratidão */}
            <div className={cn(glassCardClass, 'relative overflow-hidden p-5 flex flex-col')}>
              <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-60`} />
              <CardGlow />
              <div className="relative z-10 flex flex-col flex-1">
                <SL icon={Heart} label="Gratidão" />
                <div className="space-y-2.5 flex-1">
                  {gratitude.map((g, i) => (
                    <input
                      key={i}
                      value={g}
                      onChange={(e) => { const ng = [...gratitude]; ng[i] = e.target.value; setGratitude(ng); if (gratitudeError) setGratitudeError(''); }}
                      placeholder={`Gratidão ${i + 1}...`}
                      className={cn('w-full p-3.5 rounded-xl bg-black/3 dark:bg-white/3 border text-xs dark:text-white outline-none focus:border-gd transition-all', gratitudeError && !g.trim() ? 'border-red-500' : 'border-black/5 dark:border-white/8')}
                    />
                  ))}
                  {gratitudeError && <p className="text-red-500 text-[10px] font-bold">{gratitudeError}</p>}
                  <button onClick={() => setGratitude([...gratitude, ''])} className={`text-[10px] font-black ${A.text} hover:opacity-70 transition-opacity`}>
                    + Adicionar mais
                  </button>
                </div>
                <button onClick={handleSaveGratitude} className="w-full mt-4 py-3.5 bg-gd text-white rounded-2xl font-black shadow-lg shadow-gd/25 hover:opacity-90 active:scale-[0.98] transition-all text-sm">
                  Salvar Gratidões
                </button>
              </div>
            </div>
          </div>

          {/* ── Histórico ─────────────────────────────────────────────────── */}
          <div className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
            <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-40`} />
            <CardGlow />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <SL icon={Clock} label="Entradas Recentes" />
                {diaryHistory.length > 0 && (
                  <button onClick={() => setShowHistory(p => !p)} className={`text-[10px] font-black ${A.text} hover:opacity-70 transition-opacity`}>
                    {showHistory ? 'Ocultar' : 'Ver tudo'}
                  </button>
                )}
              </div>
              {diaryHistory.length === 0 ? (
                <div className="flex flex-col items-center py-8 gap-3 text-center">
                  <Pen size={28} className="text-gr/30" />
                  <p className="text-sm text-gr dark:text-white/40">Nenhuma entrada ainda.</p>
                  <p className="text-xs text-gr/60 dark:text-white/25">Escreva sua primeira reflexão acima.</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {(showHistory ? diaryHistory : diaryHistory.slice(0, 3)).map((entry) => (
                    <div key={entry.day} className="flex gap-3 p-3.5 rounded-2xl border border-black/5 dark:border-white/8 bg-black/2 dark:bg-white/2">
                      <div className={`shrink-0 w-9 h-9 rounded-xl ${A.bgLt} ${A.text} flex items-center justify-center font-black text-sm`}>
                        {entry.mood > 0 ? ['','😞','😐','🙂','😄','🤩'][entry.mood] : <Pen size={14} />}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-[10px] font-black text-gr dark:text-white/40">Dia {entry.day}</span>
                          {entry.tags.slice(0,2).map(tag => (
                            <span key={tag} className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${A.bgLt} ${A.text}`}>{tag}</span>
                          ))}
                        </div>
                        <p className="text-xs text-dk dark:text-white/80 leading-relaxed line-clamp-2">
                          {entry.text.replace(/\[.*?\]/g, '').trim().slice(0, 120)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </motion.div>
      )}

      </AnimatePresence>
    </motion.div>
  );
});
