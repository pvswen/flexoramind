import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useAppContext } from '../context/AppContext';
import { cn, glassCardClass } from '../lib/utils';
import { pageTransition, panelTransition } from '../lib/motion';
import { CardGlow } from './CardGlow';
import { PageHero } from './PageHero';
import {
  Moon, Clock, Star, Target, CheckCircle2, Lightbulb,
  Coffee, Smartphone, Thermometer, VolumeX, Sunrise, CalendarDays,
  ChevronDown, ChevronUp, Award, Flame, Zap, Bed, Info,
  type LucideIcon,
} from 'lucide-react';

// ── Accent tokens (segue padrão da app) ───────────────────────────────────────
const A = {
  text:   'text-gd',
  bg:     'bg-gd',
  bgLt:   'bg-gd/10',
  bgMd:   'bg-gd/20',
  border: 'border-gd/30',
  grad:   'from-gd to-gm',
};

// ── Sub-label (padrão reutilizado) ──────────────────────────────────────────
const SL = ({ icon: Icon, label }: { icon: LucideIcon; label: string }) => (
  <div className="flex items-center gap-2 mb-4">
    <div className={`w-8 h-8 rounded-xl border ${A.border} ${A.bgLt} ${A.text} flex items-center justify-center`}>
      <Icon size={15} />
    </div>
    <p className="text-[10px] font-bold uppercase tracking-[2px] text-gr dark:text-white/55">{label}</p>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// Tipos e Constantes
// ─────────────────────────────────────────────────────────────────────────────

type SleepEntry = {
  date: string;
  sleepHours: number;
  sleepQuality: number;
  sleepNotes?: string;
};

type SleepBadge = {
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
  condition: (entries: SleepEntry[]) => boolean;
};

const SLEEP_BADGES: SleepBadge[] = [
  { id: 'sleep-master', name: 'Mestre do Sono', description: '7 noites com qualidade 4+', icon: Award, condition: (e) => e.filter(x => x.sleepQuality >= 4).length >= 7 },
  { id: 'consistent',   name: 'Consistente',   description: '14 dias de registro',       icon: Flame, condition: (e) => e.length >= 14 },
  { id: 'deep-sleeper', name: 'Sono Profundo',  description: '5 dias com 8h+',            icon: Bed,   condition: (e) => e.filter(x => x.sleepHours >= 8).length >= 5 },
];

const QUALITY_META: Record<number, { label: string; hint: string }> = {
  1: { label: 'Muito ruim', hint: 'sono fragmentado' },
  2: { label: 'Ruim',       hint: 'acordou cansado' },
  3: { label: 'Regular',    hint: 'descanso parcial' },
  4: { label: 'Boa',        hint: 'recuperação adequada' },
  5: { label: 'Excelente',  hint: 'energia total' },
};

const NIGHT_PROTOCOL = [
  { id: 'screens',     title: 'Corte de Telas',     text: 'Reduza luz azul 60min antes de dormir.',            window: '60 min antes', icon: Smartphone  },
  { id: 'caffeine',    title: 'Sem Cafeína',        text: 'Evite café e energéticos à tarde.',                    window: '6-8h antes',   icon: Coffee      },
  { id: 'temperature', title: 'Temperatura Ideal',   text: 'Quarto entre 18°C e 22°C para melhor sono.',          window: '18-22°C',      icon: Thermometer },
  { id: 'silence',     title: 'Silêncio',            text: 'Use tampões ou ruído branco se necessário.',           window: 'Toda noite',   icon: VolumeX     },
];

// ─────────────────────────────────────────────────────────────────────────────
// Funções Utilitárias
// ─────────────────────────────────────────────────────────────────────────────

function clamp(v: number, min: number, max: number) { return Math.min(max, Math.max(min, v)); }

function computeSleepScore(hours: number, quality: number) {
  return Math.round(clamp(100 - Math.abs(8 - hours) * 16, 0, 100) * 0.56 + clamp((quality / 5) * 100, 0, 100) * 0.44);
}

function formatDayLabel(date: string) {
  const p = new Date(`${date}T00:00:00`);
  if (Number.isNaN(p.getTime())) return '--';
  return p.toLocaleDateString('pt-BR', { weekday: 'short' }).slice(0, 3).replace('.', '');
}

function getSleepScoreLabel(score: number) {
  if (score >= 90) return 'Excelente';
  if (score >= 75) return 'Boa';
  if (score >= 60) return 'Regular';
  if (score >= 45) return 'Ruim';
  return 'Muito ruim';
}

// Formatação automática de hora: 2230 -> 22:30
function formatTimeInput(value: string): string {
  const nums = value.replace(/\D/g, '').slice(0, 4);
  if (nums.length >= 2) {
    const hours = Math.min(parseInt(nums.slice(0, 2), 10), 23);
    const mins = nums.length > 2 ? Math.min(parseInt(nums.slice(2, 4).padEnd(2, '0'), 10), 59) : 0;
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
  }
  return nums;
}

// ─────────────────────────────────────────────────────────────────────────────
// Sub-componentes
// ─────────────────────────────────────────────────────────────────────────────

const CircularScore = React.memo(({ score, size = 160 }: { score: number; size?: number }) => {
  const radius = useMemo(() => (size - 12) / 2, [size]);
  const circ = useMemo(() => radius * 2 * Math.PI, [radius]);
  const offset = useMemo(() => circ - (score / 100) * circ, [circ, score]);

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90 will-change-transform">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="currentColor" strokeWidth="8" fill="transparent" className="text-black/8 dark:text-white/10" />
        <motion.circle
          cx={size / 2} cy={size / 2} r={radius}
          stroke="currentColor" strokeWidth="8" fill="transparent"
          className="stroke-gd will-change-[stroke-dashoffset]"
          strokeLinecap="round"
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
          style={{ strokeDasharray: circ }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-black text-dk dark:text-white">{score}</span>
        <span className="text-xs text-gr dark:text-white/50">/100</span>
      </div>
    </div>
  );
});

const ProtocolCard = ({ item }: { item: typeof NIGHT_PROTOCOL[0] }) => {
  const [expanded, setExpanded] = useState(false);
  return (
    <article
      className={cn(
        'rounded-2xl border border-white/10 bg-black/5 dark:bg-white/5 p-3 cursor-pointer transition-all',
        expanded && 'ring-1 ring-gd/20'
      )}
      onClick={() => setExpanded(!expanded)}
    >
      <div className="flex items-start gap-2.5">
        <div className={`w-8 h-8 rounded-xl border ${A.border} ${A.bgLt} ${A.text} flex items-center justify-center shrink-0`}>
          <item.icon size={14} />
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-[10px] uppercase tracking-[0.12em] font-bold ${A.text}`}>{item.title}</p>
          <p className="text-[10px] font-bold text-dk dark:text-white mt-0.5">{item.window}</p>
        </div>
        {expanded ? <ChevronUp size={14} className="text-gr dark:text-white/40 mt-0.5" /> : <ChevronDown size={14} className="text-gr dark:text-white/40 mt-0.5" />}
      </div>
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }} 
            animate={{ height: 'auto', opacity: 1 }} 
            exit={{ height: 0, opacity: 0 }} 
            transition={panelTransition}
            className="overflow-hidden will-change-[height,opacity]"
          >
            <p className="pt-2 text-[11px] text-gr dark:text-white/60 leading-relaxed">{item.text}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Componente Principal
// ─────────────────────────────────────────────────────────────────────────────

export const SleepTracker = React.memo(() => {
  const { state, saveCheckin, awardXP } = useAppContext();

  const today = useMemo(() => new Date().toISOString().split('T')[0], []);
  const todayCheckin = state.dailyCheckins?.[today];

  const [sleepHours, setSleepHours] = useState<number>(todayCheckin?.sleepHours ?? 7.5);
  const [sleepQuality, setSleepQuality] = useState<number>(todayCheckin?.sleepQuality ?? 3);
  const [sleepGoal, setSleepGoal] = useState<number>(8);
  const [showHistory, setShowHistory] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSleepHours(todayCheckin?.sleepHours ?? 7.5);
    setSleepQuality(todayCheckin?.sleepQuality ?? 3);
  }, [todayCheckin?.sleepHours, todayCheckin?.sleepQuality]);

  useEffect(() => { if (saved) { const t = setTimeout(() => setSaved(false), 3000); return () => clearTimeout(t); } }, [saved]);

  const sleepEntries = useMemo(() => {
    const entries = Object.values(state.dailyCheckins || {}) as Array<{
      date?: string; sleepHours?: number; sleepQuality?: number; sleepNotes?: string;
    }>;
    return entries
      .filter((e) => typeof e.date === 'string' && typeof e.sleepHours === 'number' && typeof e.sleepQuality === 'number')
      .map((e) => ({ date: e.date as string, sleepHours: Number(e.sleepHours), sleepQuality: Number(e.sleepQuality), sleepNotes: e.sleepNotes }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [state.dailyCheckins]);

  const last30Nights = useMemo(() => sleepEntries.slice(-30), [sleepEntries]);
  const last7Nights  = useMemo(() => sleepEntries.slice(-7), [sleepEntries]);

  const stats = useMemo(() => {
    if (!last7Nights.length) return null;
    const avgH = last7Nights.reduce((s, e) => s + e.sleepHours, 0) / last7Nights.length;
    const avgQ = last7Nights.reduce((s, e) => s + e.sleepQuality, 0) / last7Nights.length;
    const reg  = Math.round((last7Nights.filter(e => e.sleepHours >= 7 && e.sleepHours <= 9).length / last7Nights.length) * 100);
    return { avgH, avgQ, reg };
  }, [last7Nights]);

  const todayScore  = useMemo(() => computeSleepScore(sleepHours, sleepQuality), [sleepHours, sleepQuality]);
  const scoreLabel  = getSleepScoreLabel(todayScore);
  const qualityMeta = QUALITY_META[clamp(Math.round(sleepQuality), 1, 5)] || QUALITY_META[3];
  const earnedBadges = useMemo(() => SLEEP_BADGES.filter(b => b.condition(sleepEntries)), [sleepEntries]);

  const currentStreak = useMemo(() => {
    let s = 0;
    for (let i = sleepEntries.length - 1; i >= 0; i--) { if (sleepEntries[i].sleepHours >= 6) s++; else break; }
    return s;
  }, [sleepEntries]);

  const handleSave = () => {
    saveCheckin({ date: today, sleepHours, sleepQuality });
    awardXP(10, 'Registro de sono', 'physical');
    setSaved(true);
  };

  // Estado para horário de dormir selecionado pelo usuário (modo noturno padrão 22:30)
  const [bedtime, setBedtime] = useState<string>('22:30');
  const [editingBedtime, setEditingBedtime] = useState(false);
  const [tempBedtime, setTempBedtime] = useState('22:30');

  // Calcular horário de acordar baseado no horário de dormir + meta de sono
  const wakeTime = useMemo(() => {
    const [hours, minutes] = bedtime.split(':').map(Number);
    const bed = new Date();
    bed.setHours(hours, minutes, 0, 0);
    const wake = new Date(bed.getTime() + sleepGoal * 3600000);
    return wake.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }, [bedtime, sleepGoal]);

  // Horário ideal calculado (para comparação)
  const idealBedtime = useMemo(() => {
    const w = new Date(); w.setHours(6, 30, 0, 0);
    return new Date(w.getTime() - sleepGoal * 3600000).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }, [sleepGoal]);

  const recommendation = useMemo(() => {
    if (sleepHours < 7) return 'Tente deitar 30-45 min mais cedo hoje.';
    if (sleepQuality <= 2) return 'Revise estresse, cafeína e rotina noturna.';
    if (sleepHours > 9.5) return 'Sono alto. Observe energia ao longo do dia.';
    return 'Bom ritmo. Mantenha horário consistente para consolidar ganhos.';
  }, [sleepHours, sleepQuality]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={pageTransition}
      className="app-page-spacing app-page-stack overflow-x-hidden"
    >
      <PageHero
        eyebrow="Balanço de sono"
        title="Painel de recuperação"
        description="Veja a qualidade da noite, ajuste sua meta e mantenha uma rotina de descanso consistente."
        icon={Moon}
        metrics={[
          { icon: Star, label: 'Score', value: todayScore, helper: scoreLabel },
          { icon: Clock, label: 'Horas', value: `${sleepHours.toFixed(1)}h`, helper: `meta ${sleepGoal}h` },
          { icon: Target, label: 'Qualidade', value: `${sleepQuality}/5`, helper: qualityMeta.label },
          { icon: Award, label: 'Conquistas', value: `${earnedBadges.length}/${SLEEP_BADGES.length}`, helper: `${currentStreak} dias em sequência` },
        ]}
      />
      {/* ══ Score Principal ════════════════════════════════════════════════════ */}
      <div className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
        <div className={`absolute top-0 left-0 right-0 h-1 bg-linear-to-r ${A.grad}`} />
        <CardGlow />
        <div className="relative z-10">
          <SL icon={Moon} label="Pontuação Atual" />

          <div className="flex justify-center mb-4">
            <CircularScore score={todayScore} size={180} />
          </div>

          <div className="text-center mb-4">
            <p className="text-sm font-semibold text-gr dark:text-white/70">{scoreLabel}</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-black/5 dark:bg-white/5 px-3 py-2.5">
            <p className="text-[10px] uppercase tracking-[0.14em] font-bold text-gr dark:text-white/55">Recomendação</p>
            <p className="text-[11px] font-semibold text-dk dark:text-white mt-1">{recommendation}</p>
          </div>
        </div>
      </div>

      {/* ══ Stats Grid ════════════════════════════════════════════════════════ */}
      {stats && (
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { icon: Clock,  label: 'Média 7d', value: `${stats.avgH.toFixed(1)}h`, sub: 'meta: 7-9h' },
            { icon: Star,   label: 'Qualidade', value: stats.avgQ.toFixed(1),      sub: 'de 1 a 5' },
            { icon: Target, label: 'Regular.',  value: `${stats.reg}%`,             sub: 'noites 7-9h' },
          ].map((c) => (
            <article key={c.label} className="rounded-2xl border border-white/10 bg-black/5 dark:bg-white/5 p-3 text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <c.icon size={12} className={A.text} />
                <p className="text-[9px] uppercase tracking-[0.12em] font-bold text-gr dark:text-white/55">{c.label}</p>
              </div>
              <p className="text-lg font-black text-dk dark:text-white leading-none">{c.value}</p>
              <p className="text-[10px] text-gr dark:text-white/55 mt-1">{c.sub}</p>
            </article>
          ))}
        </div>
      )}

      {/* ══ Streak & Badges ═══════════════════════════════════════════════════ */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className={cn(glassCardClass, 'p-4')}>
          <div className="flex items-center gap-2 mb-1">
            <Flame size={14} className="text-orange-500" />
            <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-gr dark:text-white/55">Sequência</span>
          </div>
          <p className="text-2xl font-black text-dk dark:text-white">{currentStreak} <span className="text-sm font-normal text-gr dark:text-white/50">dias</span></p>
        </div>
        <div className={cn(glassCardClass, 'p-4')}>
          <div className="flex items-center gap-2 mb-1">
            <Award size={14} className={A.text} />
            <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-gr dark:text-white/55">Conquistas</span>
          </div>
          <p className="text-2xl font-black text-dk dark:text-white">{earnedBadges.length}<span className="text-sm font-normal text-gr dark:text-white/50">/{SLEEP_BADGES.length}</span></p>
        </div>
      </div>

      {/* ══ Ciclo Circadiano ══════════════════════════════════════════════════ */}
      <div className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
        <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-50`} />
        <CardGlow />
        <div className="relative z-10">
          <SL icon={Sunrise} label="Ciclo Circadiano" />

          {/* Seletor de horário de dormir - Estilo App */}
          <div className="rounded-2xl border border-white/10 bg-black/5 dark:bg-white/5 p-3 mb-4">
            <label className="text-[10px] uppercase tracking-[0.14em] font-bold text-gr dark:text-white/55 block mb-3">
              Quando você quer dormir?
            </label>
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => {
                  const [h, m] = bedtime.split(':').map(Number);
                  const newTime = new Date();
                  newTime.setHours(h, m - 15, 0, 0);
                  setBedtime(`${String(newTime.getHours()).padStart(2, '0')}:${String(newTime.getMinutes()).padStart(2, '0')}`);
                }}
                className="w-10 h-10 rounded-xl border border-white/15 bg-black/5 dark:bg-white/5 text-dk dark:text-white font-black flex items-center justify-center hover:border-gd/50 transition-all"
                aria-label="Diminuir 15 minutos"
              >
                -
              </button>
              {editingBedtime ? (
                <input
                  type="text"
                  value={tempBedtime}
                  onChange={(e) => setTempBedtime(formatTimeInput(e.target.value))}
                  onBlur={() => {
                    if (tempBedtime.length === 5) setBedtime(tempBedtime);
                    else setTempBedtime(bedtime);
                    setEditingBedtime(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      if (tempBedtime.length === 5) setBedtime(tempBedtime);
                      setEditingBedtime(false);
                    }
                    if (e.key === 'Escape') {
                      setTempBedtime(bedtime);
                      setEditingBedtime(false);
                    }
                  }}
                  className={`px-4 py-2 rounded-xl border ${A.border} ${A.bgLt} text-center min-w-[100px] text-lg font-black ${A.text} bg-transparent outline-none focus:ring-2 focus:ring-gd/30 w-28`}
                  autoFocus
                  placeholder="22:30"
                  maxLength={5}
                />
              ) : (
                <button
                  onClick={() => {
                    setTempBedtime(bedtime);
                    setEditingBedtime(true);
                  }}
                  className={`px-4 py-2 rounded-xl border ${A.border} ${A.bgLt} text-center min-w-[100px] cursor-pointer hover:bg-gd/20 transition-all`}
                  title="Clique para editar"
                >
                  <span className={`text-lg font-black ${A.text}`}>{bedtime}</span>
                </button>
              )}
              <button
                onClick={() => {
                  const [h, m] = bedtime.split(':').map(Number);
                  const newTime = new Date();
                  newTime.setHours(h, m + 15, 0, 0);
                  setBedtime(`${String(newTime.getHours()).padStart(2, '0')}:${String(newTime.getMinutes()).padStart(2, '0')}`);
                }}
                className="w-10 h-10 rounded-xl border border-white/15 bg-black/5 dark:bg-white/5 text-dk dark:text-white font-black flex items-center justify-center hover:border-gd/50 transition-all"
                aria-label="Aumentar 15 minutos"
              >
                +
              </button>
            </div>
            <div className="flex justify-center gap-2 mt-3">
              {['21:00', '22:00', '22:30', '23:00', '00:00'].map((t) => (
                <button
                  key={t}
                  onClick={() => setBedtime(t)}
                  className={cn(
                    'px-2.5 py-1.5 rounded-lg text-[10px] font-bold border transition-all',
                    bedtime === t
                      ? 'bg-gd text-white border-gd'
                      : 'bg-black/5 dark:bg-white/5 border-white/10 text-gr dark:text-white/60 hover:border-gd/30'
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between mb-4">
            <div className="text-center flex-1">
              <p className="text-[10px] text-gr dark:text-white/50 mb-1">Você dorme às</p>
              <p className={`text-xl font-black ${A.text}`}>{bedtime}</p>
            </div>
            <div className="flex-1 mx-4 h-1.5 bg-black/8 dark:bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className={`h-full bg-linear-to-r ${A.grad} rounded-full`}
                initial={{ width: 0 }}
                animate={{ width: `${(sleepGoal / 12) * 100}%` }}
              />
            </div>
            <div className="text-center flex-1">
              <p className="text-[10px] text-gr dark:text-white/50 mb-1">Vai acordar às</p>
              <p className="text-xl font-black text-dk dark:text-white">{wakeTime}</p>
            </div>
          </div>

          <div className="flex gap-2">
            {[7, 7.5, 8, 8.5, 9].map((h) => (
              <button
                key={h}
                onClick={() => setSleepGoal(h)}
                className={cn(
                  'flex-1 py-2 rounded-xl text-xs font-bold border transition-all',
                  sleepGoal === h
                    ? 'bg-gd text-white border-gd shadow-md shadow-gd/20'
                    : 'bg-black/3 dark:bg-white/3 border-white/10 text-gr dark:text-white/60 hover:border-gd/30'
                )}
                aria-label={`Meta de ${h} horas`}
              >
                {h}h
              </button>
            ))}
          </div>
          <p className="mt-3 text-[10px] text-center text-gr dark:text-white/50">Meta: {sleepGoal}h de sono</p>
        </div>
      </div>

      {/* ══ Registro do Dia ═══════════════════════════════════════════════════ */}
      <div className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
        <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-50`} />
        <CardGlow />
        <div className="relative z-10">
          <SL icon={Bed} label="Registro de Hoje" />

          {/* Horas slider */}
          <div className="rounded-2xl border border-white/10 bg-black/5 dark:bg-white/5 p-3 space-y-2 mb-4">
            <div className="flex justify-between items-center">
              <label className="text-[10px] uppercase tracking-[0.14em] font-bold text-gr dark:text-white/55">Horas dormidas</label>
              <p className={`text-sm font-black ${A.text}`}>{sleepHours.toFixed(1)}h</p>
            </div>
            <input
              type="range" min="4" max="12" step="0.5" value={sleepHours}
              onChange={(e) => setSleepHours(Number(e.target.value))}
              aria-label="Horas de sono"
              className="w-full accent-gd"
            />
            <div className="flex justify-between text-[10px] text-gr dark:text-white/40">
              <span>4h</span><span>8h</span><span>12h</span>
            </div>
          </div>

          {/* Qualidade */}
          <div className="rounded-2xl border border-white/10 bg-black/5 dark:bg-white/5 p-3 space-y-2 mb-4">
            <div className="flex items-center justify-between">
              <label className="text-[10px] uppercase tracking-[0.14em] font-bold text-gr dark:text-white/55">Qualidade da noite</label>
              <p className={`text-[11px] font-bold ${A.text}`}>{qualityMeta.label}</p>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((v) => (
                <button
                  key={v}
                  onClick={() => setSleepQuality(v)}
                  className={cn(
                    'rounded-xl border py-2 text-center transition-all',
                    sleepQuality === v
                      ? 'bg-gd border-gd text-white shadow-lg shadow-gd/25'
                      : 'bg-black/5 dark:bg-white/5 border-white/10 text-gr dark:text-white/65 hover:border-gd/35'
                  )}
                  aria-label={`Qualidade ${v} de 5`}
                >
                  <p className="text-sm font-black leading-none">{v}</p>
                  <Star size={10} className="mx-auto mt-0.5" />
                </button>
              ))}
            </div>
            <p className="text-[11px] text-gr dark:text-white/60">{qualityMeta.label} — {qualityMeta.hint}</p>
          </div>

          {/* Salvar */}
          <button
            onClick={handleSave}
            disabled={saved}
            className={cn(
              'w-full py-3.5 rounded-2xl font-black text-sm flex items-center justify-center gap-2 transition-all duration-300',
              saved
                ? 'bg-green-500 text-white'
                : 'bg-gd text-white shadow-lg shadow-gd/25 hover:opacity-90 active:scale-[0.98]'
            )}
          >
            {saved
              ? <motion.span initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="flex items-center gap-2"><CheckCircle2 size={16} /> Registro Salvo!</motion.span>
              : <><CheckCircle2 size={16} /> Salvar Registro</>}
          </button>
        </div>
      </div>

      {/* ══ Histórico ═════════════════════════════════════════════════════════ */}
      <div className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
        <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-40`} />
        <CardGlow />
        <div className="relative z-10">
          <button onClick={() => setShowHistory(!showHistory)} className="w-full flex items-center justify-between mb-4" aria-label="Mostrar histórico">
            <SL icon={CalendarDays} label={`Histórico (${showHistory ? '30' : '7'} dias)`} />
            {showHistory ? <ChevronUp size={14} className="text-gr dark:text-white/40" /> : <ChevronDown size={14} className="text-gr dark:text-white/40" />}
          </button>

          <AnimatePresence>
            {showHistory && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {last30Nights.map((entry) => (
                    <div key={entry.date} className="flex items-center gap-3 p-2.5 rounded-xl bg-black/5 dark:bg-white/5">
                      <p className="text-xs font-bold text-gr dark:text-white/60 w-10 text-center">{formatDayLabel(entry.date)}</p>
                      <div className="flex-1 h-2 bg-black/8 dark:bg-white/10 rounded-full overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${(entry.sleepHours / 12) * 100}%` }} className={`h-full bg-linear-to-r ${A.grad} rounded-full`} />
                      </div>
                      <span className="text-sm font-bold text-dk dark:text-white w-10 text-right">{entry.sleepHours}h</span>
                      <div className="flex gap-0.5">
                        {[1,2,3,4,5].map(s => <Star key={s} size={10} className={entry.sleepQuality >= s ? 'text-gd' : 'text-black/15 dark:text-white/20'} fill={entry.sleepQuality >= s ? 'currentColor' : 'none'} />)}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {!showHistory && last7Nights.length > 0 && (
            <div className="flex items-end justify-between gap-1.5 h-20">
              {last7Nights.map((entry, i) => (
                <div key={entry.date} className="flex-1 flex flex-col items-center gap-1">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.min((entry.sleepHours / 12) * 100, 100)}%` }}
                    transition={{ delay: i * 0.05 }}
                    className={`w-full bg-linear-to-t ${A.grad} rounded-t-lg min-h-[4px]`}
                  />
                  <span className="text-[9px] text-gr dark:text-white/40">{formatDayLabel(entry.date)}</span>
                </div>
              ))}
            </div>
          )}

          {last7Nights.length === 0 && !showHistory && (
            <div className="rounded-2xl border border-dashed border-gd/35 bg-gd/8 p-4 text-center">
              <p className="text-sm font-black text-dk dark:text-white">Sem dados de sono ainda</p>
              <p className="text-[11px] text-gr dark:text-white/60 mt-1">Salve seu primeiro registro acima.</p>
            </div>
          )}
        </div>
      </div>

      {/* ══ Protocolo Noturno ══════════════════════════════════════════════════ */}
      <div className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
        <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-40`} />
        <CardGlow />
        <div className="relative z-10">
          <SL icon={Lightbulb} label="Protocolo de Higiene do Sono" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {NIGHT_PROTOCOL.map((item) => <ProtocolCard key={item.id} item={item} />)}
          </div>
        </div>
      </div>

      {/* ══ Insights ══════════════════════════════════════════════════════════ */}
      <div className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
        <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-40`} />
        <CardGlow />
        <div className="relative z-10">
          <SL icon={Zap} label="Insights" />
          <div className="space-y-2.5">
            {sleepHours < 7 && (
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                <Info size={14} className="text-amber-500 shrink-0 mt-0.5" />
                <p className="text-[11px] text-dk dark:text-white/80 leading-relaxed">Você está dormindo menos que o recomendado. Tente adiantar seu horário em 30 minutos.</p>
              </div>
            )}
            {sleepQuality <= 2 && (
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                <Info size={14} className="text-red-500 shrink-0 mt-0.5" />
                <p className="text-[11px] text-dk dark:text-white/80 leading-relaxed">Qualidade baixa. Revise protocolo noturno e evite telas antes de dormir.</p>
              </div>
            )}
            {stats && stats.avgH >= 7 && stats.avgQ >= 4 && (
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-green-500/10 border border-green-500/20">
                <CheckCircle2 size={14} className="text-green-500 shrink-0 mt-0.5" />
                <p className="text-[11px] text-dk dark:text-white/80 leading-relaxed">Excelente padrão de sono! Você está consistentemente bem descansado.</p>
              </div>
            )}
            {earnedBadges.length > 0 && (
              <div className="flex items-start gap-2.5 p-3 rounded-xl border border-gd/20 bg-gd/8">
                <Award size={14} className={`${A.text} shrink-0 mt-0.5`} />
                <p className="text-[11px] text-dk dark:text-white/80 leading-relaxed">Você conquistou {earnedBadges.length} badge{earnedBadges.length > 1 ? 's' : ''} de sono!</p>
              </div>
            )}
            {sleepHours >= 7 && sleepQuality >= 3 && !stats && (
              <div className="flex items-start gap-2.5 p-3 rounded-xl border border-white/10 bg-black/5 dark:bg-white/5">
                <Info size={14} className="text-gr dark:text-white/40 shrink-0 mt-0.5" />
                <p className="text-[11px] text-gr dark:text-white/60 leading-relaxed">Registre mais noites para gerar insights personalizados.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
});
