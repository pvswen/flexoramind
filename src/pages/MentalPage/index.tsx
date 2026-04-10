import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Smile, Heart, Wind, Play, Pause, Book, CheckCircle2, Square, Phone, Eye, Ear, Hand, Flower2, Coffee, Quote, Sparkles, ChevronRight, Flame, Gift, Sun, Sprout, RefreshCcw, Activity, Droplets } from 'lucide-react';
import { cn, glassCardClass } from '../../lib/utils';
import { CardGlow } from '../../components/CardGlow';
import { useAppContext } from '../../context/AppContext';
import { useTimerContext } from '../../context/TimerContext';
import { DIARY_TAGS, MOOD_DATA, AFFIRMATIONS, JOURNALING_PROMPTS } from '../../constants';
import { calculateWeeklySummary } from '../../utils/summary';
import { POSITIVE_THOUGHTS } from '../../data/positiveThoughts';

// ── Accent tokens ─────────────────────────────────────────────────────────────
const A = '#3A86FF';
const accent = {
  text:    'text-[#3A86FF]',
  textLt:  'text-[#3A86FF]/80',
  bg:      'bg-[#3A86FF]',
  bgLt:    'bg-[#3A86FF]/10',
  bgMd:    'bg-[#3A86FF]/20',
  border:  'border-[#3A86FF]/30',
  borderX: 'border-[#3A86FF]/50',
  ring:    'ring-[#3A86FF]/30',
  shadow:  'shadow-[#3A86FF]/20',
  grad:    'from-[#3A86FF] to-[#2EC4B6]',
  gradOv:  'from-[#3A86FF]/20 via-transparent to-[#2EC4B6]/10',
};

const BODY_SCAN_AREAS = [
  {
    id: 'jaw',
    label: 'Rosto e maxilar',
    prompt: 'Solte a testa e descruze os dentes.',
    tip: 'Deixe a lingua descansar e permita que a mandibula fique mais pesada a cada expiracao.',
  },
  {
    id: 'neck',
    label: 'Pescoco e ombros',
    prompt: 'Afaste os ombros das orelhas.',
    tip: 'Inspire pelo nariz e solte o ar mais devagar, deixando o peso dos ombros descer.',
  },
  {
    id: 'chest',
    label: 'Peito e costas',
    prompt: 'Abra espaco para a respiracao.',
    tip: 'Sinta as costelas expandirem para os lados e reduza qualquer aperto no centro do peito.',
  },
  {
    id: 'belly',
    label: 'Abdomen',
    prompt: 'Pare de segurar a barriga.',
    tip: 'Relaxe o centro do corpo e deixe o abdomen amolecer entre uma respiracao e outra.',
  },
  {
    id: 'arms',
    label: 'Bracos e maos',
    prompt: 'Solte punhos, dedos e pegada.',
    tip: 'Descruze os dedos, sinta a temperatura das maos e alivie a forca que nao precisa ficar ativa.',
  },
  {
    id: 'legs',
    label: 'Quadril e pernas',
    prompt: 'Deixe o peso descer para a base.',
    tip: 'Sinta o apoio da cadeira ou do chao e entregue o peso do corpo para os pes e o quadril.',
  },
];

const BODY_SCAN_STEPS = [
  {
    id: 'notice',
    title: 'Perceba antes de corrigir',
    desc: 'Escolha a primeira regiao que pede atencao sem tentar resolver tudo ao mesmo tempo.',
  },
  {
    id: 'touch',
    title: 'Toque nas areas com carga',
    desc: 'Passe da cabeca aos pes e marque os pontos que estao mais duros, apertados ou travados.',
  },
  {
    id: 'release',
    title: 'Use a soltura rapida',
    desc: 'Leia a dica da area marcada e faca uma expiracao lenta para descarregar tensao.',
  },
];

export const MentalPage = React.memo(({ activeTab = 'mental' }: { activeTab?: string }) => {
  const { state, saveDiary, awardXP } = useAppContext();
  const { selfCareTimer, updateSelfCareTimer } = useTimerContext();

  const todayStr = new Date().toISOString().split('T')[0];

  const [mood, setMood] = useState(0);
  const [energy, setEnergy] = useState(0);
  const [text, setText] = useState('');
  const [textError, setTextError] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [gratitude, setGratitude] = useState(['', '', '']);
  const [gratitudeError, setGratitudeError] = useState('');
  const [moodSaved, setMoodSaved] = useState(false);

  // Desapego
  const [releaseText, setReleaseText] = useState('');
  const [isReleasing, setIsReleasing] = useState(false);
  const handleRelease = () => {
    if (!releaseText.trim()) return;
    setIsReleasing(true);
    setTimeout(() => { setReleaseText(''); setIsReleasing(false); awardXP(5, 'Prática de desapego', 'mental'); }, 2000);
  };

  const [currentAffirmation] = useState(() => AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)]);
  const [currentPrompt, setCurrentPrompt] = useState('');
  const [activeGratitude, setActiveGratitude] = useState<string | null>(null);
  const [wisdomQuote, setWisdomQuote] = useState<string | null>(null);
  const [isWisdomFlipped, setIsWisdomFlipped] = useState(false);
  const [scannedAreas, setScannedAreas] = useState<string[]>([]);
  const [checkedWins, setCheckedWins] = useState<string[]>([]);
  const [activeReframing, setActiveReframing] = useState<number | null>(null);
  const [activeMeditation, setActiveMeditation] = useState<string | null>(null);

  const positiveThoughts = useMemo(() => POSITIVE_THOUGHTS, []);
  const latestScannedArea = scannedAreas.length > 0
    ? BODY_SCAN_AREAS.find((area) => area.id === scannedAreas[scannedAreas.length - 1]) ?? null
    : null;
  const scanCompletion = Math.round((scannedAreas.length / BODY_SCAN_AREAS.length) * 100);

  const microWinsList = useMemo(() => [
    { id: 'water',   label: 'Bebi água',         icon: <Droplets size={13} /> },
    { id: 'breathe', label: 'Respirei fundo',     icon: <Wind size={13} /> },
    { id: 'kind',    label: 'Fui gentil comigo',  icon: <Heart size={13} /> },
    { id: 'sun',     label: 'Tomei sol hoje',     icon: <Sun size={13} /> },
    { id: 'bed',     label: 'Levantei da cama',   icon: <Flame size={13} /> },
  ], []);

  const cognitiveDistortions = useMemo(() => [
    { bad: "Tudo vai dar errado hoje.", good: "Não posso prever o futuro. Farei o meu melhor agora." },
    { bad: "Sou uma fraude / não sou bom o suficiente.", good: "Minhas conquistas são reais e merecidas." },
    { bad: "Ninguém se importa comigo.", good: "Minha mente está focando no negativo. Há pessoas que me apoiam." },
    { bad: "Não consigo suportar esse sentimento.", good: "É desconfortável, mas é passageiro e já sobrevivi a dias piores." },
  ], []);

  const allGratitudes = useMemo(() => {
    let list: string[] = [];
    Object.values(state.diary).forEach((entry: any) => {
      if (entry.text) {
        const matches = entry.text.match(/\[Gratidão: (.*?)\]/g);
        if (matches) list.push(...matches.map((m: string) => m.replace('[Gratidão: ', '').replace(']', '')));
      }
    });
    return list;
  }, [state.diary]);

  const drawGratitude = () => {
    if (allGratitudes.length === 0) return;
    setActiveGratitude(allGratitudes[Math.floor(Math.random() * allGratitudes.length)]);
  };

  const today = new Date();
  const startDate = useMemo(() => new Date(state.startDate + 'T00:00:00'), [state.startDate]);
  
  const currentDay = useMemo(() => {
    const start = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
    const todayZero = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const diffDays = Math.floor((todayZero.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays + 1;
  }, [today, startDate]);

  const weeklySummary = useMemo(() => calculateWeeklySummary(state, currentDay), [state, currentDay]);

  const handleSaveDiary = () => {
    if (!text.trim()) { setTextError('Por favor, escreva algo no seu diário.'); return; }
    setTextError('');
    const wc = text.trim().split(/\s+/).length;
    const dayKey = String(currentDay);
    const isNew = !state.diary[dayKey];
    saveDiary(dayKey, { text, mood, energy, tags, wc, ts: Date.now() });
    if (isNew) awardXP(20, 'Entrada no diário', 'mental');
    setText(''); setMood(0); setEnergy(0); setTags([]);
  };

  const handleSaveGratitude = () => {
    if (gratitude.some(g => !g.trim())) { setGratitudeError('Por favor, preencha todos os campos de gratidão.'); return; }
    setGratitudeError('');
    const existingEntry = state.diary[String(currentDay)] || { text: '', mood: 0, energy: 0, tags: [], wc: 0, ts: Date.now() };
    const gratitudeText = gratitude.map(g => `[Gratidão: ${g.trim()}]`).join('\n');
    const newText = existingEntry.text ? `${existingEntry.text}\n\n${gratitudeText}` : gratitudeText;
    saveDiary(currentDay, { ...existingEntry, text: newText, ts: Date.now() });
    awardXP(15, 'Registro de gratidão', 'mental');
    setGratitude(['', '', '']);
  };

  const handleSaveMood = () => {
    if (mood === 0) return;
    const existingEntry = state.diary[String(currentDay)] || { text: '', mood: 0, energy: 0, tags: [], wc: 0, ts: Date.now() };
    saveDiary(currentDay, { ...existingEntry, mood, ts: Date.now() });
    awardXP(10, 'Registro de humor', 'mental');
  };

  const handleStopBreathing = () => {
    const time = selfCareTimer.time;
    updateSelfCareTimer({ running: false, time: 0 });
    if (time > 0) {
      const existingEntry = state.diary[String(currentDay)] || { text: '', mood: 0, energy: 0, tags: [], wc: 0, ts: Date.now() };
      const newText = existingEntry.text
        ? `${existingEntry.text}\n\n[Respiração Guiada: ${time} segundos concluídos]`
        : `[Respiração Guiada: ${time} segundos concluídos]`;
      saveDiary(currentDay, { ...existingEntry, text: newText, ts: Date.now() });
      awardXP(15, 'Técnica de respiração', 'mental');
    }
  };

  const meditations = [
    { id: 'focus',   title: 'Foco e Clareza',      duration: '5 min',  desc: 'Ideal para começar o dia ou antes de uma tarefa importante.',   steps: ['Sente-se confortavelmente.', 'Feche os olhos e foque na ponta do nariz.', 'Sinta o ar entrando e saindo.', 'Se um pensamento vier, apenas observe e deixe-o passar.', 'Retorne o foco para a respiração.'] },
    { id: 'anxiety', title: 'Alívio de Ansiedade', duration: '10 min', desc: 'Para momentos de agitação ou preocupação excessiva.',           steps: ['Apoie os pés firmemente no chão.', 'Coloque uma mão no peito e outra no abdômen.', 'Sinta o movimento da respiração.', 'Imagine uma luz calma preenchendo seu corpo.', 'Repita mentalmente: "Eu estou seguro agora".'] },
    { id: 'sleep',   title: 'Sono Profundo',        duration: '15 min', desc: 'Prepare sua mente para um descanso restaurador.',               steps: ['Deite-se de costas, braços ao lado do corpo.', 'Relaxe cada parte do corpo, começando pelos pés.', 'Sinta o peso do seu corpo no colchão.', 'Respire de forma lenta e profunda.', 'Visualize um lugar tranquilo e silencioso.'] },
  ];

  // ── Section header helper ──────────────────────────────────────────────────
  const SectionHeader = ({ icon: Icon, label }: { icon: any; label: string }) => (
    <div className={`text-[10px] font-bold tracking-[2.5px] uppercase mb-4 flex items-center gap-2 ${accent.text}`}>
      <Icon size={13} /> ✦ {label}
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.15 }}
      className="space-y-6 pb-8"
    >

      {/* ══════════════ TAB: MENTAL ══════════════ */}
      {activeTab === 'mental' && (
        <div className="space-y-4">

          {/* Afirmação do Dia */}
          <div className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-6')}>
            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${accent.grad}`} />
            <CardGlow />
            <div className="relative z-10">
              <SectionHeader icon={Quote} label="Afirmação do Dia" />
              <p className="font-serif text-base italic text-dk dark:text-white/90 leading-relaxed">
                "{currentAffirmation}"
              </p>
            </div>
          </div>

          {/* Espaço de Desapego */}
          <div className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-6')}>
            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${accent.grad} opacity-50`} />
            <CardGlow />
            <div className="relative z-10">
              <SectionHeader icon={Wind} label="Espaço de Desapego" />
              <p className="text-xs text-gr dark:text-white/60 mb-4 leading-relaxed">
                Escreva algo que está te causando ansiedade ou peso. Depois, solte.
              </p>
              <AnimatePresence mode="wait">
                {!isReleasing ? (
                  <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, filter: 'blur(10px)', scale: 1.05 }} transition={{ duration: 1 }} className="space-y-3">
                    <textarea
                      value={releaseText}
                      onChange={(e) => setReleaseText(e.target.value)}
                      placeholder="O que está pesando hoje?"
                      className={`w-full min-h-[120px] p-4 border-2 ${accent.border} dark:border-white/10 rounded-2xl bg-black/3 dark:bg-white/3 text-sm dark:text-white focus:border-[#3A86FF] outline-none resize-none transition-all`}
                    />
                    <button
                      onClick={handleRelease}
                      disabled={!releaseText.trim()}
                      className={cn(
                        'w-full py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all',
                        releaseText.trim()
                          ? `bg-gradient-to-r ${accent.grad} text-white shadow-lg hover:opacity-90 hover:scale-[1.01]`
                          : 'bg-black/5 dark:bg-white/5 text-gr cursor-not-allowed'
                      )}
                    >
                      <Wind size={16} /> Respirar e Soltar
                    </button>
                  </motion.div>
                ) : (
                  <motion.div key="released" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center p-8 gap-4">
                    <Wind size={40} className="text-[#3A86FF]/80 animate-pulse" />
                    <p className="text-sm text-gr italic font-serif">Pensamento liberado para o vento...</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>


          {/* Pensamentos Positivos */}
          <div className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-6 flex flex-col')}>
            <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${accent.grad} opacity-60`} />
            <CardGlow />
            <div className="relative z-10 flex flex-col flex-1">
              <SectionHeader icon={Sparkles} label="Pensamentos Positivos" />
              <p className="text-xs text-gr dark:text-white/60 mb-4">Puxe uma carta para o seu dia.</p>
              <div className="flex-1 flex flex-col justify-center items-center" style={{ perspective: '1000px' }}>
                <motion.div
                  className="w-full relative cursor-pointer h-32"
                  style={{ transformStyle: 'preserve-3d' }}
                  animate={{ rotateY: isWisdomFlipped ? 180 : 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  onClick={() => {
                    if (!isWisdomFlipped) {
                      const q = positiveThoughts[Math.floor(Math.random() * positiveThoughts.length)];
                      setWisdomQuote(typeof q === 'string' ? q : (q as any).text || String(q));
                      setIsWisdomFlipped(true);
                      awardXP(5, 'Pensamento positivo lido', 'mental');
                    } else {
                      setIsWisdomFlipped(false);
                      setTimeout(() => setWisdomQuote(null), 300);
                    }
                  }}
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${accent.grad} rounded-2xl flex items-center justify-center shadow-lg`} style={{ backfaceVisibility: 'hidden' }}>
                    <Sparkles size={32} className="text-white opacity-50" />
                  </div>
                  <div className={`absolute inset-0 bg-dk dark:bg-white/10 rounded-2xl flex items-center justify-center shadow-lg border ${accent.border} p-4`} style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
                    <p className="text-xs text-center font-bold italic text-dk dark:text-white">"{wisdomQuote}"</p>
                  </div>
                </motion.div>
                {isWisdomFlipped && <p className="text-[9px] text-gr dark:text-white/40 mt-3 text-center uppercase tracking-widest">Clique na carta para guardar</p>}
              </div>
            </div>
          </div>

          {/* Scan Corporal */}
          <div className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-6')}>
            <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${accent.grad} opacity-60`} />
            <CardGlow />
            <div className="relative z-10">
              <SectionHeader icon={Activity} label="Scan Corporal" />
              <div className="grid gap-4 lg:grid-cols-[0.95fr_1.35fr]">
                <div className="rounded-[28px] border border-black/5 bg-black/4 p-4 dark:border-white/8 dark:bg-white/4 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.22em] text-gr dark:text-white/45">Varredura guiada</p>
                      <h3 className="mt-2 text-lg font-black text-dk dark:text-white">Leia o corpo antes de reagir</h3>
                    </div>
                    <div className={`shrink-0 rounded-2xl border ${accent.border} ${accent.bgLt} px-3 py-2 text-right`}>
                      <div className={`text-lg font-black ${accent.text}`}>{scannedAreas.length}/{BODY_SCAN_AREAS.length}</div>
                      <div className="text-[9px] font-black uppercase tracking-[0.18em] text-gr dark:text-white/50">areas</div>
                    </div>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-gr dark:text-white/65">
                    Passe da cabeca aos pes sem pressa. Toque nas regioes com mais carga e use a dica curta para soltar essa area agora.
                  </p>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-black/5 dark:bg-white/6">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${accent.grad} transition-all duration-500`}
                      style={{ width: `${scanCompletion}%` }}
                    />
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {BODY_SCAN_STEPS.map((step, index) => (
                      <div key={step.id} className="flex items-start gap-3 rounded-2xl border border-black/5 bg-white/40 px-3.5 py-3 dark:border-white/8 dark:bg-black/10">
                        <div className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-black ${accent.bgLt} ${accent.text}`}>
                          {index + 1}
                        </div>
                        <div>
                          <div className="text-[11px] font-black uppercase tracking-[0.18em] text-dk dark:text-white/85">{step.title}</div>
                          <p className="mt-1 text-[11px] leading-relaxed text-gr dark:text-white/60">{step.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className={cn(
                    'mt-4 rounded-[24px] border p-4 transition-all',
                    latestScannedArea ? `${accent.bgLt} ${accent.border}` : 'border-black/5 bg-black/3 dark:border-white/8 dark:bg-white/3'
                  )}>
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gr dark:text-white/45">
                      {latestScannedArea ? 'Ultimo ponto observado' : 'Comece pela area que mais chama atencao'}
                    </p>
                    {latestScannedArea ? (
                      <>
                        <div className={`mt-2 text-sm font-black ${accent.text}`}>{latestScannedArea.label}</div>
                        <p className="mt-2 text-xs leading-relaxed text-dk dark:text-white/80">{latestScannedArea.tip}</p>
                      </>
                    ) : (
                      <p className="mt-2 text-xs leading-relaxed text-gr dark:text-white/60">
                        Escolha uma regiao ao lado para revelar uma orientacao curta de soltura corporal.
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {BODY_SCAN_AREAS.map((area, index) => {
                    const isScanned = scannedAreas.includes(area.id);

                    return (
                      <button
                        key={area.id}
                        onClick={() => {
                          if (!isScanned) {
                            setScannedAreas((prev) => [...prev, area.id]);
                            awardXP(5, 'Alívio corporal', 'mental');
                          }
                        }}
                        className={cn(
                          'rounded-[24px] border p-4 text-left transition-all duration-300',
                          isScanned
                            ? `${accent.bgLt} ${accent.border} shadow-sm shadow-[#3A86FF]/10`
                            : 'bg-black/3 dark:bg-white/3 border-white/10 hover:border-[#3A86FF]/20 hover:-translate-y-0.5'
                        )}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-[10px] font-black uppercase tracking-[0.18em] text-gr dark:text-white/45">Zona {index + 1}</div>
                            <div className={cn('mt-1 text-sm font-black', isScanned ? accent.text : 'text-dk dark:text-white/90')}>
                              {area.label}
                            </div>
                            <p className="mt-1 text-[11px] leading-relaxed text-gr dark:text-white/60">{area.prompt}</p>
                          </div>
                          <div className={cn(
                            'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl border',
                            isScanned ? `${accent.bg} border-[#3A86FF] text-white` : 'border-black/5 text-gr dark:border-white/10 dark:text-white/40'
                          )}>
                            {isScanned ? <CheckCircle2 size={16} /> : <Square size={16} />}
                          </div>
                        </div>

                        <AnimatePresence initial={false}>
                          {isScanned && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="mt-3 rounded-2xl border border-[#3A86FF]/15 bg-white/45 px-3.5 py-3 dark:bg-black/10">
                                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gr dark:text-white/45">Soltura rapida</p>
                                <p className={`mt-1 text-xs leading-relaxed ${accent.text}`}>{area.tip}</p>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Micro-Vitórias */}
          <div className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-6 flex flex-col')}>
            <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${accent.grad} opacity-60`} />
            <CardGlow />
            <div className="relative z-10 flex flex-col flex-1">
              <SectionHeader icon={Sprout} label="Constância" />
              <p className="text-xs text-gr dark:text-white/60 mb-4">Celebre as pequenas vitórias do seu dia.</p>
              <div className="flex flex-wrap gap-2">
                {microWinsList.map((win) => {
                  const isChecked = checkedWins.includes(win.id);

                  return (
                    <button
                      key={win.id}
                      onClick={() => {
                        if (!isChecked) {
                          setCheckedWins((prev) => [...prev, win.id]);
                          awardXP(5, 'Micro-vitória celebrada', 'mental');
                        }
                      }}
                      className={cn(
                        'px-3 py-1.5 rounded-full text-[11px] font-bold transition-all duration-300 border flex items-center gap-1.5',
                        isChecked
                          ? 'bg-[#3A86FF] border-[#3A86FF] text-white scale-105 shadow-sm'
                          : `bg-black/3 dark:bg-white/3 border-white/10 hover:${accent.border} text-dk dark:text-white/80`
                      )}
                    >
                      {win.icon} {win.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Reenquadrador Cognitivo */}
          <div className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-6 flex flex-col')}>
            <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${accent.grad} opacity-60`} />
            <CardGlow />
            <div className="relative z-10">
              <SectionHeader icon={RefreshCcw} label="Troca de Lente" />
              <p className="text-xs text-gr dark:text-white/60 mb-4">Selecione um pensamento difícil. Clique para ver outra perspectiva.</p>
              <div className="space-y-2.5">
                {cognitiveDistortions.map((item, idx) => (
                  <div key={idx} className={cn(
                    'rounded-2xl border overflow-hidden transition-all duration-300',
                    activeReframing === idx ? `${accent.bgLt} ${accent.border}` : 'bg-black/3 dark:bg-white/3 border-white/10 hover:border-[#3A86FF]/20'
                  )}>
                    <button
                      onClick={() => {
                        setActiveReframing(activeReframing === idx ? null : idx);
                        if (activeReframing !== idx) awardXP(5, 'Reenquadramento cognitivo', 'mental');
                      }}
                      className="w-full flex items-center justify-between p-4 text-left"
                    >
                      <span className="text-xs font-bold text-dk dark:text-white/90 pr-4">"{item.bad}"</span>
                      <ChevronRight size={16} className={cn(`${accent.text} transition-transform shrink-0`, activeReframing === idx && 'rotate-90')} />
                    </button>
                    <AnimatePresence>
                      {activeReframing === idx && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="px-4 pb-4 border-t border-[#3A86FF]/10"
                        >
                          <div className="pt-3 flex gap-3 items-start">
                            <Sparkles size={15} className="text-[#3A86FF]/80 shrink-0 mt-0.5" />
                            <p className="text-xs font-medium italic text-[#3A86FF] dark:text-[#3A86FF]/80 leading-relaxed">{item.good}</p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Aterramento 5-4-3-2-1 */}
          <div className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-6')}>
            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${accent.grad}`} />
            <CardGlow />
            <div className="relative z-10">
              <SectionHeader icon={Hand} label="Aterramento: Método 5-4-3-2-1" />
              <p className="text-xs text-gr dark:text-white/70 mb-5 leading-relaxed">
                Este é um exercício desenhado para ancorá-lo de volta à realidade em momentos de crise emocional ou estresse elevado. Realize cada passo abaixo lentamente, concentrando sua máxima atenção de forma focada e exclusiva nos seus cinco sentidos corporais percebendo o agora.
              </p>
              <div className="flex flex-col gap-3">
                {[
                  { n: 5, icon: Eye, title: 'Visão — 5 Coisas ao seu redor', desc: 'Olhe em volta e encontre discretamente 5 itens que você normalmente não notaria (uma sombra projetada, a textura de uma parede, a tonalidade de uma folha).' },
                  { n: 4, icon: Hand, title: 'Tato — 4 Coisas que possa tocar', desc: 'Toque fisicamente e sinta com cuidado 4 texturas diferentes em suas mãos. Passe a mão no tecido de sua roupa, avalie a temperatura de uma mesa ou sinta a pulseira do seu relógio.' },
                  { n: 3, icon: Ear, title: 'Audição — 3 Sons distintos', desc: 'Feche os olhos. Isole e ouça 3 barulhos distintos do ambiente. O som sutil da sua meditação, os passos de cães distantes, os pássaros da rua ou até a sua própria respiração rítmica.' },
                  { n: 2, icon: Flower2, title: 'Olfato — 2 Cheiros próximos', desc: 'Traga sua atenção afiada para o longo de cada narina. Sinta 2 odores (ou foque mentalmente em evocar aromas calmos caso não haja cheiros, lembrando do frescor de grama ou lavanda).' },
                  { n: 1, icon: Coffee, title: 'Paladar — 1 Sabor que reconheça', desc: 'Concentre-se lentamente em toda interior da sua boca. Dê um gole de água natural, pegue uma bala, ou sequer apenas sintonize no gosto que flui da saliva do momento atual.' },
                ].map((item) => (
                  <div key={item.n} className="flex items-start gap-4 rounded-2xl border border-black/5 bg-black/3 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#3A86FF]/20 hover:shadow-sm dark:border-white/8 dark:bg-white/3">
                    <div className={`w-10 h-10 rounded-xl ${accent.bgLt} ${accent.text} flex items-center justify-center font-black text-lg shrink-0 mt-0.5`}>{item.n}</div>
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-2 text-sm text-dk dark:text-white font-bold">
                        <item.icon size={15} className={`${accent.text} shrink-0`} />
                        <span>{item.title}</span>
                      </div>
                      <p className="text-xs text-gr dark:text-white/60 leading-relaxed font-medium">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-4">
            {/* Pote de Memórias */}
            <div className={cn(glassCardClass, 'relative overflow-hidden p-5 flex flex-col')}>
              <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${accent.grad} opacity-60`} />
              <CardGlow />
              <div className="relative z-10 flex flex-col flex-1">
                <SectionHeader icon={Gift} label="Pote de Memórias" />
                <p className="text-xs text-gr dark:text-white/60 mb-4">Reviva um pequeno momento de felicidade dos seus registros.</p>
                <div className="flex-1 flex flex-col justify-center">
                  <AnimatePresence mode="wait">
                    {!activeGratitude ? (
                      <motion.button
                        key="jar-closed"
                        onClick={drawGratitude}
                        disabled={allGratitudes.length === 0}
                        className={cn(
                          'w-full py-5 rounded-2xl flex flex-col items-center justify-center gap-2 border transition-all duration-300',
                          allGratitudes.length > 0
                            ? `${accent.bgLt} ${accent.border} hover:${accent.bgMd} hover:-translate-y-0.5`
                            : 'bg-black/3 dark:bg-white/3 border-white/10 opacity-50 cursor-not-allowed'
                        )}
                      >
                        <Gift size={24} className={allGratitudes.length > 0 ? accent.text : 'text-gr'} />
                        <span className={`text-[10px] font-black uppercase tracking-wider ${allGratitudes.length > 0 ? accent.text : 'text-gr'}`}>
                          {allGratitudes.length > 0 ? 'Sacar uma Memória' : 'Pote Vazio'}
                        </span>
                      </motion.button>
                    ) : (
                      <motion.div
                        key="jar-open"
                        initial={{ scale: 0.85, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className={`${accent.bgLt} p-4 w-full rounded-2xl border ${accent.border}`}
                      >
                        <Quote size={12} className={`${accent.text} opacity-50 mb-2`} />
                        <p className="text-xs font-medium text-dk dark:text-white italic text-center">"{activeGratitude}"</p>
                        <button onClick={() => setActiveGratitude(null)} className={`w-full mt-4 py-2 border ${accent.border} rounded-xl text-[10px] font-black uppercase ${accent.text}`}>
                          Guardar de Volta
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* CVV */}
            <div className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-6 bg-dk dark:bg-white/5 border-[#3A86FF]/20')}>
              <div className={`absolute inset-0 bg-gradient-to-br ${accent.gradOv} pointer-events-none`} />
              <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-[#3A86FF]/8 blur-2xl pointer-events-none" />
              <div className="relative z-10 flex items-start gap-4">
                <div className={`w-12 h-12 rounded-2xl ${accent.bgLt} ${accent.text} flex items-center justify-center shrink-0`}>
                  <Phone size={22} />
                </div>
                <div className="flex-1">
                  <h3 className="text-base font-black text-dk dark:text-white mb-1">Precisa de Ajuda?</h3>
                  <p className="text-xs text-gr dark:text-white/60 mb-4 leading-relaxed">
                    O <strong className="text-dk dark:text-white">CVV</strong> oferece apoio emocional gratuito e sigiloso, 24h por dia.
                  </p>
                  <a
                    href="tel:188"
                    className="inline-flex items-center justify-center gap-2 w-full px-6 py-3.5 bg-[#3A86FF] text-white rounded-2xl font-black shadow-lg shadow-[#3A86FF]/25 hover:opacity-90 hover:scale-[1.01] transition-all text-sm"
                  >
                    <Phone size={16} /> Ligue 188
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════ TAB: DIÁRIO ══════════════ */}
      {activeTab === 'diario' && (
        <div className="space-y-4">

          {/* Resumo Semanal */}
          <div className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-6')}>
            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${accent.grad}`} />
            <CardGlow />
            <div className="relative z-10">
              <div className={`text-[10px] font-bold tracking-[2.5px] uppercase mb-3 flex items-center gap-2 ${accent.text}`}>
                <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}>
                  <Sparkles size={13} />
                </motion.div>
                ✦ Resumo Semanal
              </div>
              <p className="text-sm text-dk dark:text-white/90 leading-relaxed">
                {weeklySummary.completedTasks > 0 ? (
                  <>
                    <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      Uau! Você completou <span className="font-black text-[#3A86FF]/80">{weeklySummary.completedTasks} tarefas</span> e arrasou em <span className="font-black text-blue-400">{weeklySummary.workoutsDone} treinos</span>!{' '}
                    </motion.span>
                    <br />
                    <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
                      Sua hidratação média foi de <span className="font-black text-blue-400">{weeklySummary.avgHydration}ml</span>.{' '}
                      {weeklySummary.completedTasks > 5 ? <>Você está imparável! 🔥</> : <>Continue mantendo o ritmo! ✨</>}
                    </motion.span>
                  </>
                ) : (
                  'Nesta semana, você está construindo a base. Continue registrando seus hábitos para ver seu progresso brilhar! 🌟'
                )}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-4">

            {/* Diário de Reflexão */}
            <div className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-6 flex flex-col')}>
              <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${accent.grad} opacity-70`} />
              <CardGlow />
              <div className="relative z-10 flex flex-col flex-1">
                <SectionHeader icon={Book} label="Diário de Reflexão" />
                <button
                  onClick={() => setCurrentPrompt(JOURNALING_PROMPTS[Math.floor(Math.random() * JOURNALING_PROMPTS.length)])}
                  className={`text-[10px] font-black ${accent.text} hover:opacity-70 mb-3 uppercase tracking-wider text-left`}
                >
                  ✦ Gerar uma sugestão
                </button>
                {currentPrompt && (
                  <p className={`text-xs italic text-gr dark:text-white/60 mb-3 ${accent.bgLt} p-3 rounded-xl border ${accent.border}`}>
                    Sugestão: {currentPrompt}
                  </p>
                )}
                <textarea
                  className={cn(
                    'w-full min-h-[180px] flex-1 p-4 border-2 rounded-2xl font-sans text-sm text-dk dark:text-white bg-black/3 dark:bg-white/3 focus:border-[#3A86FF] outline-none transition-all resize-none',
                    textError ? 'border-red-500' : 'border-black/5 dark:border-white/8'
                  )}
                  placeholder="Como foi seu dia? O que está em sua mente?"
                  value={text}
                  onChange={e => { setText(e.target.value); if (textError) setTextError(''); }}
                />
                {textError && <p className="text-red-500 text-[10px] mt-1 font-bold">{textError}</p>}
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {DIARY_TAGS.map(tag => (
                    <button
                      key={tag.label}
                      onClick={() => setTags(prev => prev.includes(tag.label) ? prev.filter(t => t !== tag.label) : [...prev, tag.label])}
                      className={cn(
                        'px-2.5 py-1 rounded-full text-[9px] font-black transition-all border flex items-center gap-1',
                        tags.includes(tag.label) ? `bg-[#3A86FF] border-[#3A86FF] text-white` : `bg-black/3 dark:bg-white/3 border-white/10 text-gr dark:text-white/60`
                      )}
                    >
                      {tag.icon} {tag.label}
                    </button>
                  ))}
                </div>
                <div className="mt-4">
                  <button
                    onClick={handleSaveDiary}
                    className={`w-full py-3.5 bg-[#3A86FF] text-white rounded-2xl font-black flex items-center justify-center gap-2 shadow-lg shadow-[#3A86FF]/25 hover:opacity-90 hover:scale-[1.01] transition-all`}
                  >
                    <CheckCircle2 size={18} /> Salvar Diário
                  </button>
                </div>
              </div>
            </div>

            {/* Coluna direita: Humor + Gratidão */}
            <div className="space-y-4 flex flex-col">

              {/* Humor */}
              <div className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
                <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${accent.grad} opacity-60`} />
                <CardGlow />
                <div className="relative z-10">
                  <SectionHeader icon={Smile} label="Humor no Momento" />
                  <div className="flex justify-between gap-1.5">
                    {MOOD_DATA.map((m) => (
                      <button
                        key={m.v}
                        onClick={() => setMood(m.v)}
                        className={cn(
                          'flex-1 flex items-center justify-center py-3 rounded-2xl text-2xl transition-all',
                          mood === m.v ? 'bg-[#3A86FF] scale-110 shadow-lg shadow-[#3A86FF]/30' : 'bg-black/3 dark:bg-white/3 grayscale opacity-50 hover:opacity-70'
                        )}
                      >
                        {m.em}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => { handleSaveMood(); setMoodSaved(true); setTimeout(() => setMoodSaved(false), 3000); }}
                    disabled={mood === 0 || moodSaved}
                    className={cn(
                      'w-full py-3.5 rounded-2xl font-black mt-4 flex items-center justify-center gap-2 transition-all duration-500',
                      moodSaved
                        ? 'bg-green-500 text-white shadow-lg scale-[1.02]'
                        : mood === 0
                          ? 'bg-black/5 dark:bg-white/5 text-gr cursor-not-allowed'
                          : 'bg-[#3A86FF] text-white hover:opacity-90 shadow-lg shadow-[#3A86FF]/25'
                    )}
                  >
                    {moodSaved ? (
                      <motion.div initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="flex items-center gap-2">
                        <CheckCircle2 size={18} /> Humor Salvo!
                      </motion.div>
                    ) : (
                      <><CheckCircle2 size={18} /> Registrar Humor</>
                    )}
                  </button>
                </div>
              </div>

              {/* Gratidão */}
              <div className={cn(glassCardClass, 'relative overflow-hidden p-5 flex-1 flex flex-col')}>
                <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${accent.grad} opacity-60`} />
                <CardGlow />
                <div className="relative z-10 flex flex-col flex-1">
                  <SectionHeader icon={Heart} label="Registro de Gratidão" />
                  <div className="space-y-2.5 flex-1">
                    {gratitude.map((g, i) => (
                      <input
                        key={i}
                        value={g}
                        onChange={(e) => {
                          const ng = [...gratitude]; ng[i] = e.target.value; setGratitude(ng);
                          if (gratitudeError) setGratitudeError('');
                        }}
                        placeholder={`Gratidão ${i + 1}...`}
                        className={cn(
                          'w-full p-3.5 rounded-xl bg-black/3 dark:bg-white/3 border text-xs dark:text-white outline-none focus:border-[#3A86FF] transition-all',
                          gratitudeError && !g.trim() ? 'border-red-500' : 'border-black/5 dark:border-white/8'
                        )}
                      />
                    ))}
                    {gratitudeError && <p className="text-red-500 text-[10px] font-bold">{gratitudeError}</p>}
                    <button
                      onClick={() => setGratitude([...gratitude, ''])}
                      className={`text-[10px] font-black ${accent.text} hover:opacity-70 uppercase tracking-wider`}
                    >
                      + Adicionar mais um
                    </button>
                  </div>
                  <button
                    onClick={handleSaveGratitude}
                    className={`w-full py-3.5 bg-[#3A86FF] text-white rounded-2xl font-black shadow-lg shadow-[#3A86FF]/25 hover:opacity-90 hover:scale-[1.01] transition-all mt-4`}
                  >
                    Salvar Gratidões
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============== TAB: MEDITACAO ============== */}
      {activeTab === 'meditacao' && (
        <div className="space-y-4">

          {/* Técnicas de Respiração */}
          <div id="selfcare-timer-card" className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-6')}>
            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${accent.grad}`} />
            <CardGlow />
            <div className="relative z-10">
              <SectionHeader icon={Wind} label="Técnicas de Respiração" />
              <div className="flex flex-col items-center gap-6 py-4">
                {/* Duration selector */}
                <div className="flex flex-wrap justify-center gap-2">
                  {[60, 180, 300].map((seconds) => (
                    <button
                      key={seconds}
                      onClick={() => updateSelfCareTimer({ running: false, time: seconds })}
                      className={cn(
                        'px-5 py-2.5 rounded-xl text-[11px] font-black transition-all border',
                        selfCareTimer.time === seconds
                          ? `bg-[#3A86FF] text-white border-[#3A86FF] shadow-lg shadow-[#3A86FF]/25`
                          : `bg-black/3 dark:bg-white/3 text-dk dark:text-white/70 border-white/10 hover:${accent.border}`
                      )}
                    >
                      {seconds / 60} min
                    </button>
                  ))}
                </div>

                {/* Timer ring */}
                <div className="relative w-44 h-44 rounded-full border-8 border-[#3A86FF]/10 flex items-center justify-center">
                  <motion.div
                    animate={{ scale: selfCareTimer.running ? [1, 1.6, 1] : 1 }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                    className="w-28 h-28 rounded-full bg-gradient-to-br from-[#3A86FF] to-[#2EC4B6] opacity-70 blur-sm"
                  />
                  <span className="absolute font-black text-3xl text-dk dark:text-white">
                    {Math.floor(selfCareTimer.time / 60)}:{String(selfCareTimer.time % 60).padStart(2, '0')}
                  </span>
                </div>

                {/* Controls */}
                <div className="flex gap-3 w-full">
                  <button
                    onClick={() => {
                      if (!selfCareTimer.running && selfCareTimer.time === 0) updateSelfCareTimer({ running: true, time: 60 });
                      else updateSelfCareTimer({ running: !selfCareTimer.running });
                    }}
                    className={`flex-1 flex items-center justify-center gap-2 py-3.5 bg-[#3A86FF] text-white rounded-2xl font-black shadow-lg shadow-[#3A86FF]/25 hover:opacity-90 transition-all`}
                  >
                    {selfCareTimer.running ? <Pause size={20} /> : <Play size={20} />}
                    {selfCareTimer.running ? 'Pausar' : selfCareTimer.time === 0 ? 'Iniciar' : 'Retomar'}
                  </button>
                  {(selfCareTimer.time > 0 || selfCareTimer.running) && (
                    <button
                      onClick={handleStopBreathing}
                      className="px-5 py-3.5 bg-red-500/90 text-white rounded-2xl font-black shadow-sm hover:opacity-90 transition-all"
                    >
                      <Square size={20} />
                    </button>
                  )}
                </div>
                <p className="text-[10px] text-gr dark:text-white/50 text-center font-medium">
                  Inspire quando o círculo expandir, expire quando contrair.
                </p>
              </div>
            </div>
          </div>

          {/* Meditações Guiadas */}
          <div className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-6')}>
            <div className={`absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r ${accent.grad} opacity-70`} />
            <CardGlow />
            <div className="relative z-10">
              <SectionHeader icon={Sparkles} label="Meditações Guiadas" />
              <div className="space-y-3">
                {meditations.map((med, idx) => (
                  <div
                    key={med.id}
                    className={cn(
                      'rounded-2xl border overflow-hidden transition-all duration-300',
                      activeMeditation === med.id ? `${accent.bgLt} ${accent.border}` : 'bg-black/3 dark:bg-white/3 border-white/10 hover:border-[#3A86FF]/20'
                    )}
                  >
                    <button
                      onClick={() => setActiveMeditation(activeMeditation === med.id ? null : med.id)}
                      className="w-full flex items-center justify-between p-4 text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl ${accent.bgLt} ${accent.text} flex items-center justify-center font-black text-sm shrink-0`}>
                          {idx + 1}
                        </div>
                        <div>
                          <h4 className="text-sm font-black text-dk dark:text-white">{med.title}</h4>
                          <p className="text-[10px] text-gr dark:text-white/50">{med.duration} · {med.desc}</p>
                        </div>
                      </div>
                      <ChevronRight size={16} className={cn(`${accent.text} transition-transform shrink-0 ml-2`, activeMeditation === med.id && 'rotate-90')} />
                    </button>
                    <AnimatePresence>
                      {activeMeditation === med.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="px-4 pb-4 border-t border-[#3A86FF]/10"
                        >
                          <div className="pt-4 space-y-2.5">
                            {med.steps.map((step, i) => (
                              <div key={i} className="flex gap-3 items-start">
                                <span className={`${accent.text} font-black text-xs shrink-0 mt-0.5`}>{i + 1}.</span>
                                <span className="text-xs text-dk dark:text-white/80 leading-relaxed">{step}</span>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      )}

    </motion.div>
  );
});

