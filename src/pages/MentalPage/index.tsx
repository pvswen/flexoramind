import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Smile, Heart, Wind, CheckCircle2, Phone, Eye, Ear, Hand, Flower2, Coffee, Sparkles, ChevronRight, Flame, Gift, Sun, Sprout, RefreshCcw, Activity, Droplets, Brain, ArrowRight } from 'lucide-react';
import { cn, glassCardClass } from '../../lib/utils';
import { pageTransition, panelTransition } from '../../lib/motion';
import { CardGlow } from '../../components/CardGlow';
import { PageHero } from '../../components/PageHero';
import { useAppContext } from '../../context/AppContext';
import { useTimerContext } from '../../context/TimerContext';
import { MOOD_DATA, AFFIRMATIONS } from '../../constants';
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
  // ── Check-in ──────────────────────────────────────────────────────────────
  const [mood, setMood]         = useState(0);
  const [energy, setEnergy]     = useState(0);
  const [moodSaved, setMoodSaved] = useState(false);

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

  const handleSaveMood = () => {
    if (mood === 0) return;
    awardXP(10, 'Registro de humor', 'mental');
    setMoodSaved(true);
    setTimeout(() => setMoodSaved(false), 3000);
  };

  // ── Affirmation ───────────────────────────────────────────────────────────
  const [currentAffirmation] = useState(() => AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)]);
  const selectedMoodLabel = MOOD_DATA.find((item) => item.v === mood)?.lb || 'Pendente';
  const guidedProgress = sessionDone ? 'Completa' : `${sessionStep + 1}/${SESSION_STEPS.length}`;

  // ─────────────────────────────────────────────────────────────────────────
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
        title="Painel mental"
        description="Acompanhe humor, energia e práticas rápidas para atravessar o dia com mais clareza."
        icon={Brain}
        metrics={[
          { icon: Smile, label: 'Humor', value: selectedMoodLabel, helper: mood ? 'Registro em andamento' : 'Aguardando check-in' },
          { icon: Activity, label: 'Energia', value: energy ? `${energy}/5` : '--', helper: energy ? 'Nível selecionado' : 'Sem leitura agora' },
          { icon: Sparkles, label: 'Sessão', value: guidedProgress, helper: sessionDone ? 'Prática concluída' : SESSION_STEPS[sessionStep]?.title },
          { icon: Flame, label: 'Jornada', value: `Dia ${currentDay}`, helper: 'Sequência pessoal' },
        ]}
      />

      <div className="space-y-4">

          {/* Afirmação do Dia */}
          <div className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
            <div className={`absolute top-0 left-0 right-0 h-1 bg-linear-to-r ${A.grad}`} />
            <CardGlow />
            <div className="relative z-10 flex items-start gap-3">
              <Sparkles size={18} className={`${A.text} shrink-0 mt-0.5`} />
              <p className="font-serif text-sm italic text-dk dark:text-white/90 leading-relaxed">"{currentAffirmation}"</p>
            </div>
          </div>

          {/* ── Check-in Hero ─────────────────────────────────────────────── */}
          <div className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
            <div className={`absolute top-0 left-0 right-0 h-1 bg-linear-to-r ${A.grad}`} />
            <CardGlow />
            <div className="relative z-10">
              <SL icon={Smile} label="Registro do dia" />
              <p className="text-xs text-gr dark:text-white/60 mb-4">Como você está agora?</p>
              <div className="flex justify-between gap-1.5 mb-5">
                {MOOD_DATA.map((m) => (
                  <button
                    key={m.v}
                    onClick={() => setMood(m.v)}
                    className={cn(
                      'flex-1 flex flex-col items-center gap-1 py-3 rounded-2xl text-2xl transition-all',
                      mood === m.v ? 'bg-gd scale-[1.04] shadow-md shadow-gd/25' : 'bg-black/3 dark:bg-white/3 grayscale opacity-50 hover:opacity-80'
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
                  ? <motion.span initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="flex items-center gap-2"><CheckCircle2 size={16} /> Registro salvo!</motion.span>
                  : <><CheckCircle2 size={16} /> Salvar registro</>}
              </button>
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
                    <motion.div key={step.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={panelTransition}>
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

      </div>
    </motion.div>
  );
});
