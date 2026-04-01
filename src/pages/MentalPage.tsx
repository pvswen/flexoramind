import React, { useState, useEffect, useMemo } from 'react';
import { Howl } from 'howler';
import { motion, AnimatePresence } from 'motion/react';
import { Smile, Heart, Wind, Play, Pause, Book, CheckCircle2, Square, Phone, Eye, Ear, Hand, Flower2, Coffee, Repeat, Quote, BarChart3, Sparkles, ChevronRight, Loader2, Flame, Gift, Sun, Sprout, RefreshCcw, Activity, Droplets, CloudRain, Waves, Trees, Moon } from 'lucide-react';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from '../components/CardGlow';
import { useAppContext } from '../context/AppContext';
import { useTimerContext } from '../context/TimerContext';
import { useSoundContext } from '../context/SoundContext';
import { Checklist } from './Checklist';
import { DIARY_TAGS, MOOD_DATA, MOOD_EMOJIS, AFFIRMATIONS, JOURNALING_PROMPTS } from '../constants';
import { calculateWeeklySummary } from '../utils/summary';
import { POSITIVE_THOUGHTS } from '../data/positiveThoughts';

export const MentalPage = React.memo(({ activeTab = 'mental' }: { activeTab?: string }) => {
  const { state, saveDiary, awardXP, updateSleep } = useAppContext();
  
  const todayStr = new Date().toISOString().split('T')[0];
  const todayEntry = state.dailyCheckins?.[todayStr];
  const [sleepHours, setSleepHours] = useState(todayEntry?.sleepHours || 8);
  const [sleepQuality, setSleepQuality] = useState(todayEntry?.sleepQuality || 0);
  const [sleepNotes, setSleepNotes] = useState(todayEntry?.sleepNotes || '');
  const { selfCareTimer, updateSelfCareTimer } = useTimerContext();
  const { playSound } = useSoundContext();
  const [mood, setMood] = useState(0);
  const [energy, setEnergy] = useState(0);
  const [text, setText] = useState('');
  const [textError, setTextError] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [gratitude, setGratitude] = useState(['', '', '']);
  const [gratitudeError, setGratitudeError] = useState('');
  const [moodSaved, setMoodSaved] = useState(false);
  
  const [activeSound, setActiveSound] = useState<string | null>(null);
  const [loadingSound, setLoadingSound] = useState<string | null>(null);
  const [soundInstance, setSoundInstance] = useState<Howl | null>(null);

  // Desapego Feature State
  const [releaseText, setReleaseText] = useState('');
  const [isReleasing, setIsReleasing] = useState(false);

  const handleRelease = () => {
    if (!releaseText.trim()) return;
    playSound('SUCCESS');
    setIsReleasing(true);
    setTimeout(() => {
      setReleaseText('');
      setIsReleasing(false);
      awardXP(5, 'Prática de desapego', 'mental');
    }, 2000);
  };

  const sounds = useMemo(() => [
    { label: 'Chuva Leve', icon: <CloudRain size={20} />, url: 'https://cdn.pixabay.com/download/audio/2024/10/30/audio_42e6870f29.mp3?filename=liecio-calming-rain-257596.mp3' },
    { label: 'Oceano', icon: <Waves size={20} />, url: 'https://cdn.pixabay.com/download/audio/2026/03/10/audio_bd4f80c889.mp3?filename=dragon-studio-gentle-ocean-waves-499666.mp3' },
    { label: 'Floresta', icon: <Trees size={20} />, url: 'https://cdn.pixabay.com/download/audio/2025/02/03/audio_7599bcb342.mp3?filename=audiopapkin-forest-ambience-296528.mp3' },
    { label: 'Fogo', icon: <Flame size={20} />, url: 'https://cdn.pixabay.com/download/audio/2026/03/10/audio_5894d22731.mp3?filename=soundreality-fire-crackling-sound-499636.mp3' },
  ], []);

  // ZOMBIE AUDIO FIX: Stop any active nature sound when the component unmounts.
  // Without this, navigating away (e.g., to Dashboard) leaves a Howl instance
  // playing forever in the browser's audio context with no way to pause it.
  useEffect(() => {
    return () => {
      soundInstance?.stop();
    };
  }, [soundInstance]);

  const toggleSound = React.useCallback((sound: any) => {
    if (activeSound === sound.label) {
      soundInstance?.stop();
      setActiveSound(null);
      setSoundInstance(null);
      setLoadingSound(null);
    } else {
      soundInstance?.stop();
      setLoadingSound(sound.label);
      const newSound = new Howl({
        src: [sound.url],
        loop: true,
        volume: 0.5,
        onload: () => setLoadingSound(null),
        onloaderror: () => setLoadingSound(null),
      });
      newSound.play();
      setActiveSound(sound.label);
      setSoundInstance(newSound);
    }
  }, [activeSound, soundInstance]);
  
  // New State
  const [currentAffirmation] = useState(() => AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)]);
  const [currentPrompt, setCurrentPrompt] = useState('');

  // New States for 5 features
  const [activeGratitude, setActiveGratitude] = useState<string | null>(null);
  const [wisdomQuote, setWisdomQuote] = useState<string | null>(null);
  const [isWisdomFlipped, setIsWisdomFlipped] = useState(false);
  const [scannedAreas, setScannedAreas] = useState<string[]>([]);
  const [checkedWins, setCheckedWins] = useState<string[]>([]);
  const [activeReframing, setActiveReframing] = useState<number | null>(null);

  const positiveThoughts = useMemo(() => POSITIVE_THOUGHTS, []);








  const microWinsList = useMemo(() => [
    { id: 'water', label: 'Bebi água', icon: <Droplets size={14} /> },
    { id: 'breathe', label: 'Respirei fundo', icon: <Wind size={14} /> },
    { id: 'kind', label: 'Fui gentil comigo', icon: <Heart size={14} /> },
    { id: 'sun', label: 'Tomei sol hoje', icon: <Sun size={14} /> },
    { id: 'bed', label: 'Levantei da cama', icon: <Flame size={14} /> },
  ], []);

  const cognitiveDistortions = useMemo(() => [
    { bad: "Tudo vai dar errado hoje.", good: "Não posso prever o futuro. Farei o meu melhor agora." },
    { bad: "Sou uma fraude / não sou bom o suficiente.", good: "Minhas conquistas são reais e merecidas." },
    { bad: "Ninguém se importa comigo.", good: "Minha mente está focando no negativo. Há pessoas que me apoiam." },
    { bad: "Não consigo suportar esse sentimento.", good: "É desconfortável, mas é passageiro e já sobrevivi a dias piores." }
  ], []);

  const allGratitudes = useMemo(() => {
    let list: string[] = [];
    Object.values(state.diary).forEach((entry: any) => {
      if (entry.text) {
        const matches = entry.text.match(/\[Gratidão: (.*?)\]/g);
        if (matches) {
          list.push(...matches.map((m: string) => m.replace('[Gratidão: ', '').replace(']', '')));
        }
      }
    });
    return list;
  }, [state.diary]);

  const drawGratitude = () => {
    if (allGratitudes.length === 0) return;
    playSound('UI');
    const random = allGratitudes[Math.floor(Math.random() * allGratitudes.length)];
    setActiveGratitude(random);
  };

  const today = new Date();
  const currentDay = today.getDate();

  const weeklySummary = useMemo(() => calculateWeeklySummary(state, currentDay), [state, currentDay]);

  const handleSaveDiary = () => {
    if (!text.trim()) {
      setTextError('Por favor, escreva algo no seu diário.');
      return;
    }
    playSound('SUCCESS');
    setTextError('');
    const wc = text.trim().split(/\s+/).length;
    const isNew = !state.diary[String(currentDay)];
    saveDiary(currentDay, {
      text,
      mood,
      energy,
      tags,
      wc,
      ts: Date.now()
    });
    if (isNew) awardXP(20, 'Entrada no diário', 'mental');
    setText('');
    setMood(0);
    setEnergy(0);
    setTags([]);
  };

  const handleSaveGratitude = () => {
    if (gratitude.some(g => !g.trim())) {
      setGratitudeError('Por favor, preencha todos os campos de gratidão.');
      return;
    }
    playSound('SUCCESS');
    setGratitudeError('');
    
    const existingEntry = state.diary[String(currentDay)] || { text: '', mood: 0, energy: 0, tags: [], wc: 0, ts: Date.now() };
    const gratitudeText = gratitude.map(g => `[Gratidão: ${g.trim()}]`).join('\n');
    const newText = existingEntry.text 
      ? `${existingEntry.text}\n\n${gratitudeText}` 
      : gratitudeText;
    
    saveDiary(currentDay, {
      ...existingEntry,
      text: newText,
      ts: Date.now()
    });
    awardXP(15, 'Registro de gratidão', 'mental');
    setGratitude(['', '', '']);
  };

  const handleSaveMood = () => {
    if (mood === 0) return;
    playSound('SUCCESS');
    const existingEntry = state.diary[String(currentDay)] || { text: '', mood: 0, energy: 0, tags: [], wc: 0, ts: Date.now() };
    saveDiary(currentDay, {
      ...existingEntry,
      mood,
      ts: Date.now()
    });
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
      
      saveDiary(currentDay, {
        ...existingEntry,
        text: newText,
        ts: Date.now()
      });
      awardXP(15, 'Técnica de respiração', 'mental');
    }
  };

  const handleSaveSleep = () => {
    playSound('SUCCESS');
    updateSleep(todayStr, sleepHours, sleepQuality, sleepNotes);
    awardXP(15, 'Registro de sono', 'mental');
  };



  const glassStyle = glassCardClass;

  const [activeMeditation, setActiveMeditation] = useState<string | null>(null);

  const meditations = [
    { id: 'focus', title: 'Foco e Clareza', duration: '5 min', desc: 'Ideal para começar o dia ou antes de uma tarefa importante.', steps: ['Sente-se confortavelmente.', 'Feche os olhos e foque na ponta do nariz.', 'Sinta o ar entrando e saindo.', 'Se um pensamento vier, apenas observe e deixe-o passar.', 'Retorne o foco para a respiração.'] },
    { id: 'anxiety', title: 'Alívio de Ansiedade', duration: '10 min', desc: 'Para momentos de agitação ou preocupação excessiva.', steps: ['Apoie os pés firmemente no chão.', 'Coloque uma mão no peito e outra no abdômen.', 'Sinta o movimento da respiração.', 'Imagine uma luz calma preenchendo seu corpo.', 'Repita mentalmente: "Eu estou seguro agora".'] },
    { id: 'sleep', title: 'Sono Profundo', duration: '15 min', desc: 'Prepare sua mente para um descanso restaurador.', steps: ['Deite-se de costas, braços ao lado do corpo.', 'Relaxe cada parte do corpo, começando pelos pés.', 'Sinta o peso do seu corpo no colchão.', 'Respire de forma lenta e profunda.', 'Visualize um lugar tranquilo e silencioso.'] }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.15 }}
      className="space-y-8 pb-8"
    >
      {activeTab === 'mental' && (
        <div className="space-y-6">
          {/* Affirmation Card */}
          <div className={cn(glassStyle, "bg-gradient-to-r from-gd/5 to-gm/5 relative overflow-hidden p-5 sm:p-6 flex flex-col justify-center")}>
            <h3 className="font-serif text-[10px] font-bold tracking-[2px] uppercase text-gd mb-2 flex items-center gap-2">
              <Quote size={14} />
              Afirmação do Dia
            </h3>
            <p className="text-md italic text-dk dark:text-white/90 font-medium leading-relaxed">"{currentAffirmation}"</p>
          </div>



          {/* Grounding Technique (5-4-3-2-1) */}
          <div className={cn(glassStyle, "p-5 sm:p-6")}>
            <h3 className="font-serif text-[10px] font-bold tracking-[2px] uppercase text-gd mb-2 flex items-center gap-2">
              <Hand size={14} />
              Técnica de Aterramento (5-4-3-2-1)
            </h3>
            <p className="text-xs sm:text-sm text-gr dark:text-white/70 mb-4 sm:mb-5">
              Use esta técnica para se acalmar em momentos de ansiedade.
            </p>
            <div className="grid grid-cols-1 gap-2 sm:gap-2.5">
              {[
                { n: 5, icon: Eye, label: 'Coisas que você pode ver' },
                { n: 4, icon: Hand, label: 'Coisas que você pode tocar' },
                { n: 3, icon: Ear, label: 'Coisas que você pode ouvir' },
                { n: 2, icon: Flower2, label: 'Coisas que você pode cheirar' },
                { n: 1, icon: Coffee, label: 'Uma coisa que você pode saborear' },
              ].map((item) => (
                <div key={item.n} className="flex items-center gap-3 sm:gap-4 bg-white/50 dark:bg-black/40 p-3 sm:p-4 rounded-2xl border border-gd/10 dark:border-white/10 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-gd/10 hover:border-gd/30">
                  <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gd/20 flex items-center justify-center text-gd font-black text-[10px] sm:text-xs shrink-0">{item.n}</div>
                  <div className="flex items-center gap-2.5 text-[11px] sm:text-sm text-dk dark:text-white font-medium">
                    <item.icon size={14} className="text-gd shrink-0" />
                    <span>{item.label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Espaço de Desapego */}
          <div className={cn(glassStyle, "p-5 sm:p-6")}>
            <h3 className="font-serif text-[10px] font-bold tracking-[2px] uppercase text-gd mb-2 flex items-center gap-2">
              <Wind size={14} />
              Espaço de Desapego
            </h3>
            <p className="text-sm text-gr dark:text-white/70 mb-4">
              Escreva algo que está te causando ansiedade ou peso. Depois, solte.
            </p>
            <AnimatePresence mode="wait">
              {!isReleasing ? (
                <motion.div
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, filter: 'blur(10px)', scale: 1.05 }}
                  transition={{ duration: 1 }}
                  className="space-y-3"
                >
                  <textarea 
                    value={releaseText}
                    onChange={(e) => setReleaseText(e.target.value)}
                    placeholder="O que está pesando hoje?"
                    className="w-full min-h-[120px] p-4 border-2 border-gd/20 dark:border-white/20 rounded-2xl bg-white/50 dark:bg-black/40 text-sm dark:text-white focus:border-gd outline-none resize-none transition-all shadow-inner"
                  />
                  <button 
                    onClick={handleRelease}
                    disabled={!releaseText.trim()}
                    className={cn(
                      "w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all",
                      releaseText.trim() 
                        ? "bg-gradient-to-r from-gd to-gm text-white border-transparent shadow-sh hover:shadow-shl" 
                        : "bg-gray-100 dark:bg-white/5 text-gray-400 dark:text-white/20 border-gray-200 dark:border-white/10 cursor-not-allowed"
                    )}
                  >
                    <Wind size={16} /> Respirar e Soltar
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="released"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center p-8 gap-4"
                >
                  <Wind size={40} className="text-cd animate-pulse" />
                  <p className="text-sm text-gr italic font-serif">Pensamento liberado para o vento...</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* CVV Help Card */}
          <div className="bg-gradient-to-br from-gd/10 to-gm/10 p-5 sm:p-6 rounded-[24px] sm:rounded-[32px] border border-gd/20 shadow-sm relative overflow-hidden">
            <div className="absolute -right-4 -top-4 text-7xl sm:text-8xl opacity-5 text-gd">
              <Phone />
            </div>
            <div className="relative z-10">
              <h3 className="font-serif text-base sm:text-lg font-bold text-dk dark:text-white mb-2 flex items-center gap-2">
                <Phone size={20} className="text-gd" />
                Precisa de Ajuda?
              </h3>
              <p className="text-xs text-dk/80 dark:text-white/80 mb-5 leading-relaxed">
                O <strong>CVV</strong> oferece apoio emocional gratuito e sigiloso, 24h por dia.
              </p>
              <a 
                href="tel:188"
                onClick={() => playSound('UI')}
                className="inline-flex items-center justify-center gap-2 w-full px-6 py-3 bg-gd text-white rounded-xl font-black transition-colors shadow-sm text-sm"
              >
                <Phone size={16} />
                Ligue 188
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            {/* 1. Pote de Memórias Positivas */}
            <div className={cn(glassStyle, "p-5 sm:p-6 flex flex-col")}>
              <h3 className="font-serif text-[10px] font-bold tracking-[2px] uppercase text-gd mb-2 flex items-center gap-2">
                <Gift size={14} /> Pote de Memórias
              </h3>
              <p className="text-xs sm:text-sm text-gr dark:text-white/70 mb-4 sm:mb-5">
                Reviva um pequeno momento de felicidade dos seus registros.
              </p>
              <div className="flex-1 flex flex-col justify-center items-center">
                <AnimatePresence mode="wait">
                  {!activeGratitude ? (
                    <motion.button
                      key="jar-closed"
                      onClick={drawGratitude}
                      disabled={allGratitudes.length === 0}
                      className={cn(
                        "w-full py-4 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-gd/10",
                        allGratitudes.length > 0 ? "bg-white/50 dark:bg-white/10 border border-gd/20 hover:bg-gd/10" : "bg-gray-100 dark:bg-white/5 opacity-50 cursor-not-allowed"
                      )}
                    >
                      <Gift size={24} className={allGratitudes.length > 0 ? "text-gd" : "text-gray-400"} />
                      <span className="text-[10px] sm:text-xs font-bold text-dk dark:text-white uppercase tracking-wider">
                        {allGratitudes.length > 0 ? "Sacar uma Memória" : "Pote Vazio (Registre Gratidões)"}
                      </span>
                    </motion.button>
                  ) : (
                    <motion.div
                      key="jar-open"
                      initial={{ scale: 0.8, opacity: 0, rotate: -5 }}
                      animate={{ scale: 1, opacity: 1, rotate: 0 }}
                      className="bg-yellow-50 dark:bg-yellow-900/20 p-4 w-full rounded-2xl border border-yellow-200 dark:border-yellow-700/30 shadow-sm relative"
                    >
                      <Quote size={12} className="text-yellow-400 absolute top-3 left-3 opacity-50" />
                      <p className="text-xs sm:text-sm font-medium text-dk dark:text-white text-center italic mt-2">"{activeGratitude}"</p>
                      <button onClick={() => { playSound('UI'); setActiveGratitude(null); }} className="w-full mt-4 py-2 border border-yellow-200/50 dark:border-yellow-700/50 rounded-xl text-[10px] font-bold uppercase text-yellow-600 dark:text-yellow-400">
                        Guardar de Volta
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* 2. Pensamentos Positivos */}
            <div className={cn(glassStyle, "p-5 sm:p-6 flex flex-col")}>
              <h3 className="font-serif text-[10px] font-bold tracking-[2px] uppercase text-gd mb-2 flex items-center gap-2">
                <Sparkles size={14} /> Pensamentos Positivos
              </h3>
              <p className="text-xs sm:text-sm text-gr dark:text-white/70 mb-4 sm:mb-5">
                Puxe uma carta para o seu dia.
              </p>
              <div className="flex-1 flex flex-col justify-center items-center perspective-1000">
                <motion.div
                  className="w-full relative cursor-pointer h-32"
                  style={{ transformStyle: 'preserve-3d' }}
                  animate={{ rotateY: isWisdomFlipped ? 180 : 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                  onClick={() => {
                    if (!isWisdomFlipped) {
                      playSound('SUCCESS');
                      setWisdomQuote(positiveThoughts[Math.floor(Math.random() * positiveThoughts.length)]);
                      setIsWisdomFlipped(true);
                      awardXP(5, 'Pensamento positivo lido', 'mental');
                    } else {
                      playSound('UI');
                      setIsWisdomFlipped(false);
                      setTimeout(() => setWisdomQuote(null), 300);
                    }
                  }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-gd to-gm rounded-2xl flex items-center justify-center shadow-md border border-white/20" style={{ backfaceVisibility: 'hidden' }}>
                    <Sparkles size={32} className="text-white opacity-50" />
                  </div>
                  <div className="absolute inset-0 bg-white dark:bg-white/10 rounded-2xl flex items-center justify-center shadow-md border border-gd/20 p-4" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
                    <p className="text-xs sm:text-sm text-center font-bold italic text-dk dark:text-white">
                      "{wisdomQuote}"
                    </p>
                  </div>
                </motion.div>
                {isWisdomFlipped && (
                  <p className="text-[9px] text-gr dark:text-white/40 mt-3 text-center uppercase tracking-widest">Clique na carta para guardar</p>
                )}
              </div>
            </div>

            {/* 3. Scan Corporal */}
            <div className={cn(glassStyle, "p-5 sm:p-6 flex flex-col")}>
              <h3 className="font-serif text-[10px] font-bold tracking-[2px] uppercase text-gd mb-2 flex items-center gap-2">
                <Activity size={14} /> Scan Corporal
              </h3>
              <p className="text-xs sm:text-sm text-gr dark:text-white/70 mb-4">
                Onde você sente tensão física agora?
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'head', label: 'Rosto / Maxilar', tip: 'Solte a língua do céu da boca.' },
                  { id: 'shoulders', label: 'Ombros / Pescoço', tip: 'Abaixe os ombros e respire fundo.' },
                  { id: 'chest', label: 'Peito / Costas', tip: 'Deixe o ar expandir as costelas.' },
                  { id: 'stomach', label: 'Estômago', tip: 'Relaxe o abdômen completamente.' },
                ].map(area => {
                  const isScanned = scannedAreas.includes(area.id);
                  return (
                    <button
                      key={area.id}
                      onClick={() => {
                        if (!isScanned) {
                          playSound('SUCCESS');
                          setScannedAreas(prev => [...prev, area.id]);
                          awardXP(5, 'Alívio corporal', 'mental');
                        }
                      }}
                      className={cn(
                        "p-2.5 rounded-xl border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:shadow-gd/10 text-left flex flex-col justify-center",
                        isScanned ? "bg-gd/10 border-gd/30" : "bg-white/40 dark:bg-white/5 border-transparent hover:border-gd/10"
                      )}
                    >
                      <span className={cn("text-[10px] sm:text-xs font-bold leading-tight", isScanned ? "text-gd" : "text-dk dark:text-white/90")}>{area.label}</span>
                      {isScanned && (
                        <motion.span initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="text-[9px] sm:text-[10px] text-gr dark:text-white/70 mt-1 italic">
                          {area.tip}
                        </motion.span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Mural de Micro-Vitórias */}
            <div className={cn(glassStyle, "p-5 sm:p-6 flex flex-col")}>
              <h3 className="font-serif text-[10px] font-bold tracking-[2px] uppercase text-gd mb-2 flex items-center gap-2">
                <Sprout size={14} /> Constância
              </h3>
              <p className="text-xs sm:text-sm text-gr dark:text-white/70 mb-4">
                Celebre as pequenas vitórias do seu dia.
              </p>
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {microWinsList.map(win => {
                  const isChecked = checkedWins.includes(win.id);
                  return (
                    <button
                      key={win.id}
                      onClick={() => {
                        if (!isChecked) {
                          setCheckedWins(prev => [...prev, win.id]);
                          awardXP(5, 'Micro-vitória celebrada', 'mental');
                          playSound('SUCCESS');
                        }
                      }}
                      className={cn(
                        "px-3 py-1.5 rounded-full text-[10px] sm:text-[11px] font-bold transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:shadow-gd/10 border flex items-center gap-1.5",
                        isChecked ? "bg-gm border-gm text-white scale-105 shadow-sm" : "bg-white/60 dark:bg-white/5 border-transparent hover:bg-white/80 dark:hover:bg-white/10 text-dk dark:text-white/80"
                      )}
                    >
                      {win.icon} {win.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. Reenquadrador Cognitivo */}
            <div className={cn(glassStyle, "sm:col-span-2 p-5 sm:p-6 flex flex-col")}>
              <h3 className="font-serif text-[10px] font-bold tracking-[2px] uppercase text-gd mb-2 flex items-center gap-2">
                <RefreshCcw size={14} /> Troca de Lente
              </h3>
              <p className="text-xs sm:text-sm text-gr dark:text-white/70 mb-4 sm:mb-5">
                Selecione um pensamento difícil. Deslize para ver outra perspectiva.
              </p>
              <div className="space-y-2">
                {cognitiveDistortions.map((item, idx) => (
                  <div key={idx} className="bg-white/40 dark:bg-white/5 rounded-2xl border border-gd/5 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-gd/10">
                    <button
                      onClick={() => {
                        playSound('UI');
                        setActiveReframing(activeReframing === idx ? null : idx);
                        if (activeReframing !== idx) awardXP(5, 'Reenquadramento cognitivo', 'mental');
                      }}
                      className="w-full flex items-center justify-between p-3 sm:p-4 text-left"
                    >
                      <span className="text-xs sm:text-sm font-bold text-dk dark:text-white/90">"{item.bad}"</span>
                      <ChevronRight size={16} className={cn("text-gd transition-transform", activeReframing === idx && "rotate-90")} />
                    </button>
                    <AnimatePresence>
                      {activeReframing === idx && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="px-3 sm:px-4 pb-3 sm:pb-4 border-t border-gd/5 bg-gd/5 dark:bg-gd/10"
                        >
                          <div className="pt-3 sm:pt-4 flex gap-2 sm:gap-3 items-start">
                            <Sparkles size={16} className="text-gm shrink-0 mt-0.5" />
                            <p className="text-xs sm:text-sm font-medium italic text-gm dark:text-white/90">{item.good}</p>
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

      {activeTab === 'diario' && (
        <div className="space-y-6">
          {/* Weekly Summary Card */}
          <div className={cn(glassStyle, "bg-gradient-to-r from-gd/5 to-gm/5 p-5 sm:p-6 flex flex-col justify-center")}>
            <h3 className="font-serif text-[10px] font-bold tracking-[2px] uppercase text-gd mb-2 flex items-center gap-2">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              >
                <Sparkles size={14} className="text-gd" />
              </motion.div>
              Resumo Semanal
            </h3>
            <p className="text-sm text-dk dark:text-white/90 leading-relaxed">
              {weeklySummary.completedTasks > 0 ? (
                <>
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    Uau! Você completou <span className="font-bold text-gd">{weeklySummary.completedTasks} tarefas</span> e arrasou em <span className="font-bold text-gm">{weeklySummary.workoutsDone} treinos</span>! 
                  </motion.span>
                  <br />
                  <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
                    Sua hidratação média foi de <span className="font-bold text-blue-500">{weeklySummary.avgHydration}ml</span>. 
                    {weeklySummary.completedTasks > 5 ? <> Você está imparável! <Flame size={16} className="inline" /></> : <> Continue mantendo o ritmo! <Sparkles size={16} className="inline" /></>}
                  </motion.span>
                </>
              ) : (
                "Nesta semana, você está construindo a base. Continue registrando seus hábitos para ver seu progresso brilhar! 🌟"
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
            {/* Text Diary */}
            <div className={cn(glassStyle, "p-5 sm:p-6 h-full flex flex-col")}>
            <h3 className="font-serif text-[10px] font-bold tracking-[2px] uppercase text-gd mb-4 flex items-center gap-2">
              <Book size={14} />
              Diário de Reflexão
            </h3>
            <button 
              onClick={() => {
                playSound('UI');
                setCurrentPrompt(JOURNALING_PROMPTS[Math.floor(Math.random() * JOURNALING_PROMPTS.length)]);
              }}
              className="text-[10px] font-black text-gd hover:underline mb-3 uppercase tracking-wider"
            >
              Gerar uma sugestão
            </button>
            {currentPrompt && <p className="text-xs italic text-gr dark:text-white/60 mb-3 bg-gd/5 p-2 rounded-lg border border-gd/10">Sugestão: {currentPrompt}</p>}
            <textarea 
              className={cn(
                "w-full min-h-[180px] flex-1 p-4 border-2 rounded-2xl font-sans text-sm text-dk dark:text-white bg-white/50 dark:bg-black/20 focus:border-gd focus:bg-white dark:focus:bg-black/40 outline-none transition-all resize-none shadow-inner",
                textError ? "border-red-500" : "border-cd dark:border-white/10"
              )}
              placeholder="Como foi seu dia? O que está em sua mente?"
              value={text}
              onChange={e => {
                setText(e.target.value);
                if (textError) setTextError('');
              }}
            />
            {textError && <p className="text-red-500 text-[10px] mt-1 font-bold">{textError}</p>}
            <div className="flex flex-wrap gap-1.5 mt-4">
              {DIARY_TAGS.map(tag => (
                <button 
                  key={tag.label}
                  onClick={() => {
                    playSound('UI');
                    setTags(prev => prev.includes(tag.label) ? prev.filter(t => t !== tag.label) : [...prev, tag.label]);
                  }}
                  className={cn(
                    "px-3 py-1 rounded-full text-[9px] font-bold transition-all border flex items-center gap-1",
                    tags.includes(tag.label) ? "bg-gd border-gd text-white" : "bg-white/40 dark:bg-white/5 border-transparent text-gr dark:text-white/60"
                  )}
                >
                  {tag.icon} {tag.label}
                </button>
              ))}
            </div>
            <div className="mt-auto pt-4">
              <button 
                onClick={() => {
                  handleSaveDiary();
                }}
                className="w-full py-3.5 bg-gd text-white rounded-2xl font-black flex items-center justify-center gap-2 shadow-shl"
              >
                <CheckCircle2 size={18} /> Salvar Diário
              </button>
            </div>
          </div>

          <div className="space-y-6 flex flex-col">
            {/* Mood Diary */}
            <div className={cn(glassStyle, "p-5 sm:p-6")}>
            <h3 className="font-serif text-[10px] font-bold tracking-[2px] uppercase text-gd mb-4 flex items-center gap-2">
              <Smile size={14} />
              Humor no Momento
            </h3>
            <div className="flex justify-between gap-1.5 sm:gap-2">
              {MOOD_DATA.map((m) => (
                <button
                  key={m.v}
                  onClick={() => {
                    playSound('UI');
                    setMood(m.v);
                  }}
                  className={cn(
                    "flex-1 flex items-center justify-center py-3 sm:py-4 rounded-[16px] sm:rounded-2xl text-xl sm:text-2xl transition-all",
                    mood === m.v ? "bg-gd scale-110 shadow-lg" : "bg-white/40 dark:bg-white/5 grayscale opacity-50"
                  )}
                >
                  {m.em}
                </button>
              ))}
            </div>
            <button 
              onClick={() => {
                handleSaveMood();
                setMoodSaved(true);
                setTimeout(() => setMoodSaved(false), 3000);
              }}
              disabled={mood === 0 || moodSaved}
              className={cn(
                "w-full py-3.5 rounded-2xl font-black mt-4 flex items-center justify-center gap-2 transition-all duration-500",
                moodSaved 
                  ? "bg-green-500 text-white shadow-lg scale-[1.02]" 
                  : mood === 0 
                    ? "bg-gray-200 text-gray-400 cursor-not-allowed dark:bg-white/5 dark:text-white/20" 
                    : "bg-gd text-white hover:opacity-90 shadow-sh"
              )}
            >
              {moodSaved ? (
                <motion.div initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="flex items-center gap-2">
                  <CheckCircle2 size={18} /> Humor Salvo com Sucesso!
                </motion.div>
              ) : (
                <>
                  <CheckCircle2 size={18} /> Registrar Humor
                </>
              )}
            </button>
          </div>

            {/* Gratitude Journal */}
            <div className={cn(glassStyle, "p-5 sm:p-6 flex-1 flex flex-col")}>
              <h3 className="font-serif text-[10px] font-bold tracking-[2px] uppercase text-gd mb-4 flex items-center gap-2">
                <Heart size={14} />
                Registro de Gratidão
              </h3>
              <div className="space-y-3 flex-1 flex flex-col">
              {gratitude.map((text, i) => (
                <input
                  key={i}
                  value={text}
                  onChange={(e) => {
                    const newGratitude = [...gratitude];
                    newGratitude[i] = e.target.value;
                    setGratitude(newGratitude);
                    if (gratitudeError) setGratitudeError('');
                  }}
                  placeholder={`Gratidão ${i + 1}...`}
                  className={cn(
                    "w-full p-3.5 rounded-xl bg-white/50 dark:bg-black/20 border text-xs dark:text-white",
                    gratitudeError && !text.trim() ? "border-red-500" : "border-gd/10 dark:border-white/10"
                  )}
                />
              ))}
              {gratitudeError && <p className="text-red-500 text-[10px] font-bold">{gratitudeError}</p>}
              <button 
                onClick={() => {
                  playSound('UI');
                  setGratitude([...gratitude, '']);
                }}
                className="text-[10px] font-bold text-gd hover:underline mt-2 uppercase tracking-wider"
              >
                + Adicionar mais um
              </button>
              <div className="mt-auto pt-4">
                <button 
                  onClick={() => {
                    handleSaveGratitude();
                  }}
                  className="w-full py-3.5 bg-gd text-white rounded-2xl font-black shadow-sh"
                >
                  Salvar Gratidões
                </button>
              </div>
            </div>
          </div>
          </div>
          </div>

          <Checklist isEmbedded={true} />
        </div>
      )}

      {activeTab === 'meditacao' && (
        <div className="space-y-6">
          {/* Breathing Techniques */}
          <div id="selfcare-timer-card" className={cn(glassStyle, "p-5 sm:p-6")}>
            <h3 className="font-serif text-[10px] font-bold tracking-[2px] uppercase text-gd mb-4 flex items-center gap-2">
              <Wind size={14} />
              Técnicas de Respiração
            </h3>
            <div className="flex flex-col items-center gap-6 py-4">
              <div className="flex flex-wrap justify-center gap-2 mb-2">
                {[60, 180, 300].map((seconds) => (
                  <button
                    key={seconds}
                    onClick={() => {
                      playSound('UI');
                      updateSelfCareTimer({ running: false, time: seconds });
                    }}
                    className={cn(
                      "px-4 py-2 rounded-xl text-[10px] font-bold transition-all border",
                      selfCareTimer.time === seconds 
                        ? "bg-gd text-white border-gd shadow-sh" 
                        : "bg-white/50 dark:bg-black/20 text-dk dark:text-white/60 border-white/20 hover:bg-white/80"
                    )}
                  >
                    {seconds / 60} min
                  </button>
                ))}
              </div>

              <div className="relative w-40 h-40 rounded-full border-8 border-gd/5 flex items-center justify-center">
                <motion.div 
                  animate={{ scale: selfCareTimer.running ? [1, 1.6, 1] : 1 }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="w-24 h-24 rounded-full bg-gradient-to-br from-gd to-gm opacity-80 blur-sm"
                />
                <span className="absolute font-black text-3xl text-dk dark:text-white">
                  {Math.floor(selfCareTimer.time / 60)}:{String(selfCareTimer.time % 60).padStart(2, '0')}
                </span>
              </div>
              <div className="flex gap-3 w-full">
                <button 
                  onClick={() => {
                    playSound('UI');
                    if (!selfCareTimer.running && selfCareTimer.time === 0) {
                      updateSelfCareTimer({ running: true, time: 60 });
                    } else {
                      updateSelfCareTimer({ running: !selfCareTimer.running });
                    }
                  }}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-gd text-white rounded-2xl font-black shadow-shl"
                >
                  {selfCareTimer.running ? <Pause size={20} /> : <Play size={20} />}
                  {selfCareTimer.running ? 'Pausar' : (selfCareTimer.time === 0 ? 'Iniciar' : 'Retomar')}
                </button>
                {(selfCareTimer.time > 0 || selfCareTimer.running) && (
                  <button 
                    onClick={() => {
                      playSound('UI');
                      handleStopBreathing();
                    }}
                    className="px-6 py-3.5 bg-red-500 text-white rounded-2xl font-black shadow-sh"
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

          {/* New: Guided Meditations */}
          <div className={cn(glassStyle, "p-5 sm:p-6")}>
            <h3 className="font-serif text-[10px] font-bold tracking-[2px] uppercase text-gd mb-4 flex items-center gap-2">
              <Sparkles size={14} />
              Meditações Guiadas
            </h3>
            <div className="space-y-4">
              {meditations.map((med) => (
                <div key={med.id} className="bg-white/40 dark:bg-white/5 rounded-2xl border border-gd/10 overflow-hidden">
                  <button 
                    onClick={() => {
                      playSound('UI');
                      setActiveMeditation(activeMeditation === med.id ? null : med.id);
                    }}
                    className="w-full flex items-center justify-between p-4 text-left"
                  >
                    <div>
                      <h4 className="text-sm font-bold text-dk dark:text-white">{med.title}</h4>
                      <p className="text-[10px] text-gr dark:text-white/60">{med.duration} • {med.desc}</p>
                    </div>
                    <ChevronRight size={16} className={cn("text-gd transition-transform", activeMeditation === med.id && "rotate-90")} />
                  </button>
                  <AnimatePresence>
                    {activeMeditation === med.id && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="px-4 pb-4 border-t border-gd/5"
                      >
                        <div className="pt-4 space-y-3">
                          {med.steps.map((step, i) => (
                            <div key={i} className="flex gap-3 text-xs text-dk dark:text-white/80 leading-relaxed">
                              <span className="text-gd font-black">{i + 1}.</span>
                              <span>{step}</span>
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

          {/* New: Nature Sounds */}
          <div className={cn(glassStyle, "p-5 sm:p-6")}>
            <h3 className="font-serif text-[10px] font-bold tracking-[2px] uppercase text-gd mb-4 flex items-center gap-2">
              <Repeat size={14} />
              Sons da Natureza
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
              {sounds.map((sound) => (
                <button 
                  key={sound.label}
                  onClick={() => {
                    playSound('UI');
                    toggleSound(sound);
                  }}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-xl border transition-all text-left",
                    activeSound === sound.label 
                      ? "bg-gd border-gd text-white" 
                      : "bg-white/40 dark:bg-white/5 border-gd/5 hover:border-gd/30"
                  )}
                >
                  <span className="text-xl">{sound.icon}</span>
                  <span className={cn("text-[10px] font-bold uppercase tracking-wider", activeSound === sound.label ? "text-white" : "text-dk dark:text-white")}>{sound.label}</span>
                  {loadingSound === sound.label && <Loader2 className="animate-spin text-white ml-auto" size={16} />}
                  {activeSound === sound.label && !loadingSound && <span className="text-[9px] text-white/70 ml-auto italic">Clique para parar</span>}
                </button>
              ))}
            </div>
            <p className="text-[9px] text-gr dark:text-white/40 mt-4 text-center italic">
              Use fones de ouvido para uma experiência mais imersiva.
            </p>
          </div>
        </div>
      )}

      {activeTab === 'sono' && (
        <div className="space-y-6">
          <div className={cn(glassStyle, "p-5 sm:p-6")}>
            <h3 className="font-serif text-[10px] font-bold tracking-[2px] uppercase text-gd mb-6 flex items-center gap-2">
              <Moon size={14} />
              Registro de Sono Diário
            </h3>
            
            <div className="space-y-8">
              {/* Horas */}
              <div>
                <label className="text-xs font-bold text-dk dark:text-white/80 uppercase tracking-wider mb-3 block">1. Horas Dormidas</label>
                <div className="flex items-center justify-between bg-white/40 dark:bg-black/20 p-4 rounded-2xl border border-gd/10">
                  <button 
                    onClick={() => { playSound('UI'); setSleepHours(Math.max(0, sleepHours - 0.5)); }}
                    className="w-10 h-10 rounded-xl bg-white dark:bg-white/5 border border-black/5 dark:border-white/5 shadow-sm flex items-center justify-center hover:bg-gd hover:text-white hover:border-transparent transition-all text-xl text-dk dark:text-white"
                  >-</button>
                  <div className="text-4xl font-serif font-black text-gd">{sleepHours.toFixed(1)} <span className="text-base text-gr">h</span></div>
                  <button 
                    onClick={() => { playSound('UI'); setSleepHours(Math.min(24, sleepHours + 0.5)); }}
                    className="w-10 h-10 rounded-xl bg-white dark:bg-white/5 border border-black/5 dark:border-white/5 shadow-sm flex items-center justify-center hover:bg-gd hover:text-white hover:border-transparent transition-all text-xl text-dk dark:text-white"
                  >+</button>
                </div>
              </div>

              {/* Qualidade */}
              <div>
                <label className="text-xs font-bold text-dk dark:text-white/80 uppercase tracking-wider mb-3 block">2. Qualidade da Noite</label>
                <div className="flex justify-between items-center gap-2">
                  {[
                    { val: 1, icon: '💤', label: 'Péssimo' },
                    { val: 2, icon: '🥱', label: 'Ruim' },
                    { val: 3, icon: '😐', label: 'Razoável' },
                    { val: 4, icon: '🙂', label: 'Bom' },
                    { val: 5, icon: '🤩', label: 'Excelente' }
                  ].map((q) => (
                    <button
                      key={q.val}
                      onClick={() => { playSound('UI'); setSleepQuality(q.val); }}
                      className={cn(
                        "flex-1 flex flex-col items-center justify-center p-3 rounded-2xl transition-all border",
                        sleepQuality === q.val 
                          ? "bg-gd text-white border-gd shadow-sh scale-105" 
                          : "bg-white/40 dark:bg-white/5 border-gd/5 hover:border-gd/30 dark:hover:bg-white/10"
                      )}
                    >
                      <span className="text-2xl mb-1">{q.icon}</span>
                      <span className={cn("text-[9px] font-bold", sleepQuality === q.val ? "text-white" : "text-dk dark:text-white/40")}>{q.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Notas */}
              <div>
                <label className="text-xs font-bold text-dk dark:text-white/80 uppercase tracking-wider mb-3 block">3. Notas (Opcional)</label>
                <textarea
                  value={sleepNotes}
                  onChange={(e) => setSleepNotes(e.target.value)}
                  placeholder="Dificuldade para dormir? Acordou de madrugada? Sentiu frio/calor?"
                  className="w-full p-4 rounded-2xl bg-white/40 dark:bg-black/20 border border-gd/10 resize-none h-24 text-sm focus:border-gd outline-none transition-all dark:text-white placeholder:text-dk/30 dark:placeholder:text-white/20"
                />
              </div>
              
              <button 
                onClick={handleSaveSleep}
                disabled={sleepHours === 0 || sleepQuality === 0}
                className="w-full py-4 text-white rounded-2xl font-black shadow-sh transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed bg-gd hover:bg-gm active:scale-95"
              >
                <Moon size={18} /> {todayEntry?.sleepHours ? 'Atualizar Registro' : 'Salvar Registro'}
              </button>
            </div>
          </div>
          
          <div className={cn(glassStyle, "p-5 sm:p-6")}>
             <h3 className="font-serif text-[10px] font-bold tracking-[2px] uppercase text-gd flex items-center gap-2 mb-5">
               <Sparkles size={14} /> Higiene do Sono
             </h3>
             <ul className="space-y-4">
               <li className="flex gap-4 text-xs text-dk dark:text-white/80 font-medium">
                 <div className="w-6 h-6 rounded-full bg-gd/10 text-gd flex items-center justify-center shrink-0">1</div>
                 <p>Evite contato prolongado com telas azuis (celulares e TVs) ao menos 1h antes de deitar.</p>
               </li>
               <li className="flex gap-4 text-xs text-dk dark:text-white/80 font-medium">
                 <div className="w-6 h-6 rounded-full bg-gd/10 text-gd flex items-center justify-center shrink-0">2</div>
                 <p>Mantenha a temperatura do seu quarto fresca, preferencialmente entre 18°C e 22°C.</p>
               </li>
               <li className="flex gap-4 text-xs text-dk dark:text-white/80 font-medium">
                 <div className="w-6 h-6 rounded-full bg-gd/10 text-gd flex items-center justify-center shrink-0">3</div>
                 <p>Evite o consumo de café, energéticos ou pré-treinos após as 15h da tarde.</p>
               </li>
               <li className="flex gap-4 text-xs text-dk dark:text-white/80 font-medium">
                 <div className="w-6 h-6 rounded-full bg-gd/10 text-gd flex items-center justify-center shrink-0">4</div>
                 <p>Escute os <span className="text-gd font-bold">sons da natureza</span> (aba meditação) se tiver problemas de insônia.</p>
               </li>
             </ul>
          </div>
        </div>
      )}
    </motion.div>
  );
});

