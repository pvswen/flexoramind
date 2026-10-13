import { localDateKey, dateKeyFromTimestamp, daysUntil } from '../utils/dateKey';
import { useLocalDateKey } from '../hooks/useLocalDateKey';
import { useJourneyDay } from '../hooks/useJourneyDay';
import { getLevelInfo, calculateStreak, calculateTaskProgress } from '../utils/gamification';
import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight, Bell, BookOpen, Brain, Calendar, CalendarDays, CheckCircle2, ChevronRight,
  Dumbbell, Droplets, Edit3, Flame, Frown, Lightbulb, Meh, Moon, Pill,
  RefreshCw, Scale, Share2, Smile, SmilePlus, Sparkles, Star, Target,
  Trophy, X, Zap,
} from 'lucide-react';
import { useAppContext, DayData } from '../context/AppContext';
import { useSoundContext } from '../context/SoundContext';
import { LEVELS, QUOTES, TOTAL_TASKS, AFFIRMATIONS, MODULES } from '../constants';
import {
  cn, glassCardClass, appSectionLabelClass, appIconBadgeClass,
  appInteractiveCardClass, appAccentLineClass, appSubtlePanelClass,
} from '../lib/utils';
import { pageTransition, panelTransition, softOut, softSpring } from '../lib/motion';
import { PageHero, type PageHeroMetric } from '../components/PageHero';
import { DayBalance } from '../components/SplitRing';
import { CardGlow } from '../components/CardGlow';
import { StrengthXPIcon, SerenityXPIcon } from '../components/Icons';
import { HomeCarousel } from '../components/HomeCarousel';
import { DailyMissions } from '../components/DailyMissions';
import { PwaInstallCard } from '../components/PwaInstallPrompt';
import { triggerHaptic } from '../utils/haptic';
import { useModalDismiss } from '../hooks/useModalDismiss';

// ─── Constants ────────────────────────────────────────────────────────────────

const RECENT_UPDATES = [
  { v: 'v0.54.5', t: 'Série personalizada desktop', d: 'Catálogo com pré-carregamento, busca responsiva e layout desktop 2 colunas.', type: 'feat' },
  { v: 'v0.53.0', t: 'Animações e painéis XP', d: 'Movimentos mais suaves, heros padronizados e novas interfaces para Treinos e Passos.', type: 'perf' },
  { v: 'v0.52.0', t: 'Exercícios locais em português', d: 'Biblioteca com 800+ exercícios de academia e casa.', type: 'feat' },
];

const MOOD_OPTIONS = [
  { mood: 1, Icon: Frown, label: 'Muito mal', color: 'text-red-400', active: 'bg-red-400/15 border-red-400/30' },
  { mood: 2, Icon: Meh, label: 'Mal', color: 'text-orange-400', active: 'bg-orange-400/15 border-orange-400/30' },
  { mood: 3, Icon: Smile, label: 'Ok', color: 'text-yellow-400', active: 'bg-yellow-400/15 border-yellow-400/30' },
  { mood: 4, Icon: Smile, label: 'Bem', color: 'text-green-400', active: 'bg-green-400/15 border-green-400/30' },
  { mood: 5, Icon: SmilePlus, label: 'Ótimo', color: 'text-gd', active: 'bg-gd/10 border-gd/30' },
] as const;

const DAILY_TIPS = [
  { icon: Droplets, text: 'Beba água antes de cada refeição — ajuda na digestão e evita comer em excesso.', tone: 'text-blue-500 bg-blue-500/10' },
  { icon: Moon, text: 'Durma e acorde no mesmo horário todos os dias para ter um sono mais regular.', tone: 'text-gm bg-gm/10' },
  { icon: Brain, text: '5 minutos de respiração profunda por dia ajudam a reduzir o estresse e a ansiedade.', tone: 'text-gd bg-gd/10' },
];

// ─── Component ────────────────────────────────────────────────────────────────

export const Dashboard = React.memo(({ setActiveTab, setSubTab }: {
  setActiveTab: (id: string) => void;
  setSubTab: (tab: string | null) => void;
}) => {
  const { state, saveCheckin, updateHydration, dismissWeeklyReview } = useAppContext();
  const { playSound } = useSoundContext();

  const [showNotificationBanner, setShowNotificationBanner] = useState(false);
  const [quickLogWeight, setQuickLogWeight] = useState('');
  const [quickLogWeightFocus, setQuickLogWeightFocus] = useState(false);

  useEffect(() => {
    if ('Notification' in window && Notification.permission !== 'granted') {
      setShowNotificationBanner(true);
    }
  }, []);

  // ── Derived data ────────────────────────────────────────────────────────────

  const todayDate = useLocalDateKey();
  const todayCheckin = state.dailyCheckins?.[todayDate];

  const today = useMemo(() => new Date(), []);
  const currentDay = useJourneyDay(state.startDate);

  const dayKey = String(currentDay);
  const dayData = useMemo(
    () => (state.days[dayKey] as DayData) || { tasks: new Array(24).fill(false), completed: false },
    [state.days, dayKey],
  );
  const todayPct = useMemo(() => calculateTaskProgress(dayData.tasks), [dayData.tasks]);
  const doneCount = useMemo(() => dayData.tasks.filter(Boolean).length, [dayData.tasks]);

  const { lIdx, lv, lN, xpIn, xpNeed, xpPct } = useMemo(() => getLevelInfo(state.xp), [state.xp]);

  const streak = useMemo(() => calculateStreak(state.days, currentDay), [currentDay, state.days]);

  const hydrationGoal = state.hydrationGoal || 2000;
  const todayHydration = todayCheckin?.hydration || 0;
  const hydrationPct = Math.min(100, Math.round((todayHydration / hydrationGoal) * 100));

  const nextWorkout = useMemo(() => {
    const all = [...(state.customWorkouts?.['academia'] || []), ...(state.customWorkouts?.['casa'] || [])];
    return all[0] ?? null;
  }, [state.customWorkouts]);

  const supplementsToday = useMemo(() => state.supplementLogs?.[todayDate] || [], [state.supplementLogs, todayDate]);
  const suppsTaken = supplementsToday.filter((s: any) => s.taken).length;
  const suppsTotal = supplementsToday.length;

  const showWeeklyReview = useMemo(() => {
    const day = new Date().getDay();
    return (day === 0 || day === 1) && state.lastWeeklyReviewDate !== todayDate;
  }, [state.lastWeeklyReviewDate, todayDate]);
  // Voltar e Esc fecham o modal (B12).
  useModalDismiss(showWeeklyReview, dismissWeeklyReview);

  const weeklyStats = useMemo(() => {
    const now = new Date();
    let workouts = 0, checkins = 0;
    for (let i = 1; i <= 7; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dk = localDateKey(d);
      if (state.dailyCheckins?.[dk]) checkins++;
      if ((state.workoutHistory || []).some((s: any) => typeof s.date === 'string' && dateKeyFromTimestamp(s.date) === dk)) workouts++;
    }
    return { workouts, checkins, streak, xp: state.xp };
  }, [state.dailyCheckins, state.workoutHistory, streak, state.xp]);

  const timelineModuleProgress = useMemo(() => {
    let offset = 0;
    return MODULES.slice(0, 4).map((mod) => {
      let done = 0;
      for (let i = 0; i < mod.tasks.length; i++) if (dayData.tasks[offset + i]) done++;
      offset += mod.tasks.length;
      return { ...mod, done, pct: Math.round((done / mod.tasks.length) * 100) };
    });
  }, [dayData.tasks]);

  const heroMetrics = useMemo<PageHeroMetric[]>(() => [
    { icon: Zap, label: 'XP Total', value: state.xp, helper: `Nível ${lv.name} • ${xpPct}%` },
    { icon: Flame, label: 'Sequência', value: `${streak} dias`, helper: streak > 0 ? 'Mantendo consistência' : 'Comece hoje' },
    { icon: () => <StrengthXPIcon />, label: 'XP Físico', value: state.xpPhysical },
    { icon: () => <SerenityXPIcon />, label: 'XP Mental', value: state.xpMental },
  ], [state.xp, state.xpPhysical, state.xpMental, lv.name, xpPct, streak]);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return { text: 'Bom dia', emoji: '☀️' };
    if (hour >= 12 && hour < 18) return { text: 'Boa tarde', emoji: '🌤️' };
    return { text: 'Boa noite', emoji: '🌙' };
  }, []);

  const heroDescription = useMemo(() => {
    if (todayPct === 100) return 'Incrível! Você concluiu todos os hábitos de hoje.';
    if (todayPct >= 50) return `Você já completou ${todayPct}% da sua rotina de hoje. Continue no ritmo!`;
    if (streak > 0) return `${streak} ${streak === 1 ? 'dia' : 'dias'} de sequência ativa. Mantenha a chama acesa!`;
    return 'Dê o primeiro passo hoje e construa seu legado diário.';
  }, [todayPct, streak]);

  const hasWorkoutToday = useMemo(
    () => (state.workoutHistory || []).some((s: any) => typeof s.date === 'string' && dateKeyFromTimestamp(s.date) === todayDate),
    [state.workoutHistory, todayDate]
  );

  const nextBestAction = useMemo(() => {
    const hour = new Date().getHours();
    const hasCheckinToday = Boolean(todayCheckin?.mood);
    const hasDiaryToday = Boolean(state.diary?.[String(currentDay)]);

    if (hour < 12 && todayPct < 40) {
      return {
        title: 'Iniciar Hábitos Matinais',
        desc: `Você tem ${TOTAL_TASKS - doneCount} hábitos pendentes para energizar seu dia.`,
        actionText: 'Abrir Rotina',
        icon: CheckCircle2,
        nav: 'checklist',
      };
    }
    if (!hasWorkoutToday && hour >= 10 && hour < 20) {
      return {
        title: 'Sessão de Treino',
        desc: nextWorkout ? `Hora de treinar: ${nextWorkout.title}.` : 'Coloque o corpo em movimento hoje!',
        actionText: 'Ver Treinos',
        icon: Dumbbell,
        nav: 'treinos',
      };
    }
    if (hydrationPct < 60 && hour >= 11) {
      return {
        title: 'Hidratação Pendente',
        desc: `Você bebeu ${todayHydration}ml de ${hydrationGoal}ml. Beba um copo de água agora!`,
        actionText: 'Registrar Água',
        icon: Droplets,
        nav: 'refeicoes',
      };
    }
    if (hour >= 19 && !hasDiaryToday) {
      return {
        title: 'Reflexão Noturna',
        desc: 'Reserve 3 minutos para registrar seus pensamentos e vitórias do dia.',
        actionText: 'Escrever no Diário',
        icon: BookOpen,
        nav: 'diario',
      };
    }
    if (!hasCheckinToday) {
      return {
        title: 'Check-in Emocional',
        desc: 'Como você está se sentindo hoje? Monitore sua energia e humor.',
        actionText: 'Registrar Mente',
        icon: Brain,
        nav: 'mental',
      };
    }
    if (todayPct === 100) {
      return {
        title: 'Dia Impecável!',
        desc: 'Você completou 100% dos seus hábitos de hoje. Veja suas conquistas!',
        actionText: 'Ver Conquistas',
        icon: Trophy,
        nav: 'xp',
      };
    }
    return {
      title: 'Momento de Foco',
      desc: 'Continue avançando em sua rotina diária no seu próprio ritmo.',
      actionText: 'Ver Rotina',
      icon: Target,
      nav: 'checklist',
    };
  }, [todayPct, doneCount, hasWorkoutToday, nextWorkout, hydrationPct, todayHydration, hydrationGoal, todayCheckin?.mood, state.diary, currentDay]);

  // ── Handlers ────────────────────────────────────────────────────────────────

  const nav = useCallback((tab: string, sub?: string | null) => {
    playSound('UI');
    setActiveTab(tab);
    if (sub) setSubTab(sub);
  }, [playSound, setActiveTab, setSubTab]);

  const handleQuickMood = useCallback((mood: number) => {
    playSound('UI');
    triggerHaptic('light');
    saveCheckin({ date: todayDate, mood });
  }, [playSound, saveCheckin, todayDate]);

  const handleQuickHydration = useCallback((amount = 250) => {
    playSound('UI');
    triggerHaptic('light');
    updateHydration(todayDate, amount);
  }, [playSound, updateHydration, todayDate]);

  const handleQuickWeight = useCallback(() => {
    const val = parseFloat(quickLogWeight);
    if (!val || val < 20 || val > 300) return;
    playSound('SUCCESS');
    triggerHaptic('success');
    saveCheckin({ date: todayDate, weight: val });
    setQuickLogWeight('');
    setQuickLogWeightFocus(false);
  }, [playSound, saveCheckin, todayDate, quickLogWeight]);

  const handleRequestNotification = useCallback(async () => {
    if ('Notification' in window) {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') setShowNotificationBanner(false);
    }
  }, []);

  // ── Helpers ──────────────────────────────────────────────────────────────────

  const SectionHeader = ({ icon: Icon, label }: { icon: any; label: string }) => (
    <div className={appSectionLabelClass}>
      <Icon size={14} /> {label}
    </div>
  );

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <motion.div
      className="app-page-spacing app-page-stack"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={pageTransition}
    >

      {/* ── Weekly Review Modal ───────────────────────────────────────────── */}
      {typeof document !== 'undefined' && createPortal(
      <AnimatePresence>
        {showWeeklyReview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[3000] flex min-h-[100dvh] items-center justify-center bg-black/55 dark:bg-black/70 p-4 backdrop-blur-md sm:p-6 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]"
            onClick={dismissWeeklyReview}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className={cn(glassCardClass, 'relative w-full max-w-sm overflow-hidden p-6 shadow-2xl')}
            >
              <div className={appAccentLineClass} style={{ height: 4 }} />
              <CardGlow />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-gd/10 text-gd flex items-center justify-center">
                      <Calendar size={16} />
                    </div>
                    <div>
                      <div className="text-xs font-black tracking-widest text-gr">Revisão Semanal</div>
                      <div className="text-sm font-bold text-dk dark:text-white">Sua semana em números</div>
                    </div>
                  </div>
                  <button onClick={dismissWeeklyReview} className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/8 flex items-center justify-center" aria-label="Fechar revisão">
                    <X size={14} className="text-gr" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-5">
                  {([
                    { Icon: Flame,        label: 'Sequência', value: `${weeklyStats.streak} dias`, colorTxt: 'text-orange-400', colorBg: 'bg-orange-400/10', nav: 'calendario' },
                    { Icon: Dumbbell,     label: 'Treinos',   value: `${weeklyStats.workouts}x`,   colorTxt: 'text-gd',         colorBg: 'bg-gd/10',         nav: 'treinos' },
                    { Icon: CheckCircle2, label: 'Registros', value: `${weeklyStats.checkins}/7`,  colorTxt: 'text-emerald-400', colorBg: 'bg-emerald-400/10', nav: 'saude' },
                    { Icon: Zap,          label: 'XP Total',  value: `${weeklyStats.xp} XP`,      colorTxt: 'text-yellow-400',  colorBg: 'bg-yellow-400/10',  nav: 'xp' },
                  ] as const).map((s, i) => (
                    <button
                      key={i}
                      onClick={() => { dismissWeeklyReview(); nav(s.nav); }}
                      className={cn(appSubtlePanelClass, 'flex items-center gap-3 p-3 rounded-2xl hover:border-gd/20 transition-all active:scale-[0.97] text-left')}
                    >
                      <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center shrink-0', s.colorBg)}>
                        <s.Icon size={18} className={s.colorTxt} />
                      </div>
                      <div>
                        <div className="text-xs text-gr font-bold">{s.label}</div>
                        <div className="text-base font-black text-dk dark:text-white">{s.value}</div>
                      </div>
                    </button>
                  ))}
                </div>

                <button
                  onClick={dismissWeeklyReview}
                  className="w-full py-3 rounded-2xl bg-gd text-white font-bold text-sm flex items-center justify-center gap-2"
                >
                  Continuar essa semana <ArrowRight size={16} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body
      )}

      {/* ── Notification Banner ───────────────────────────────────────────── */}
      <AnimatePresence>
        {showNotificationBanner && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-gd/10 border border-gd/20 rounded-2xl p-4 flex gap-3 items-center backdrop-blur-md"
          >
            <div className="w-10 h-10 rounded-full bg-gd/20 flex items-center justify-center shrink-0">
              <Bell className="text-gd" size={20} />
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-bold text-dk dark:text-white">Ligue as notificações</h3>
              <p className="text-xs text-gr dark:text-white/60">Você está perdendo lembretes importantes.</p>
            </div>
            <button onClick={handleRequestNotification} className="bg-gd text-white px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap">
              Permitir
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Hero Contextual Dinâmico ───────────────────────────────────────── */}
      <PageHero
        eyebrow={today.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}
        title={`${greeting.emoji} ${greeting.text}, ${state.name || 'Guerreiro'}`}
        description={heroDescription}
        icon={Sparkles}
        metrics={heroMetrics}
      >
        <DayBalance
          corpo={[
            { label: 'Água', value: todayHydration / hydrationGoal },
            { label: 'Passos', value: (todayCheckin?.steps || 0) / 6000 },
            { label: 'Treino', value: hasWorkoutToday ? 1 : 0 },
          ]}
          mente={[
            { label: 'Humor', value: todayCheckin?.mood ? 1 : 0 },
            { label: 'Sono', value: (todayCheckin?.sleepHours || 0) / 8 },
            { label: 'Diário', value: state.diary?.[todayDate] || state.diary?.[String(currentDay)] ? 1 : 0 },
          ]}
        />
      </PageHero>

      {/* ── Painel dos 4 Pilares da Vida (Grid 2x2 Mobile) ────────────────── */}
      <section>
        <div className="flex items-center justify-between mb-2.5 px-0.5">
          <SectionHeader icon={Target} label="Pilares da Vida" />
          <span className="text-xs font-bold text-gr dark:text-white/45">Toque para acessar</span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {([
            {
              id: 'checklist',
              icon: CheckCircle2,
              label: 'Físico',
              value: `${todayPct}%`,
              sub: hasWorkoutToday ? 'Treino feito hoje' : `${doneCount}/${TOTAL_TASKS} hábitos`,
              color: 'text-gd bg-gd/10 border-gd/25',
              barPct: todayPct,
              barColor: 'from-gd to-gl',
            },
            {
              id: 'mental',
              icon: Brain,
              label: 'Mental',
              value: todayCheckin?.mood ? ['😞 Mal', '😕 Baixo', '😐 Neutro', '😊 Bem', '🤩 Ótimo'][todayCheckin.mood - 1] : 'Sem registro',
              sub: todayCheckin?.mood ? 'Check-in feito' : 'Registrar humor',
              color: 'text-violet-400 bg-violet-400/10 border-violet-400/25',
              barPct: todayCheckin?.mood ? (todayCheckin.mood / 5) * 100 : 0,
              barColor: 'from-violet-500 to-fuchsia-400',
            },
            {
              id: 'refeicoes',
              icon: Droplets,
              label: 'Nutrição',
              value: `${todayHydration}ml`,
              sub: `${hydrationPct}% da meta (${hydrationGoal}ml)`,
              color: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/25',
              barPct: hydrationPct,
              barColor: 'from-cyan-500 to-blue-500',
            },
            {
              id: 'sono',
              icon: Moon,
              label: 'Sono',
              value: todayCheckin?.sleepHours ? `${todayCheckin.sleepHours}h` : 'Pendente',
              sub: todayCheckin?.sleepQuality ? `${['Péssima', 'Ruim', 'Regular', 'Boa', 'Ótima'][todayCheckin.sleepQuality - 1]} noite` : 'Registrar descanso',
              color: 'text-indigo-400 bg-indigo-400/10 border-indigo-400/25',
              barPct: todayCheckin?.sleepHours ? Math.min(100, Math.round((todayCheckin.sleepHours / 8) * 100)) : 0,
              barColor: 'from-indigo-500 to-purple-400',
            },
          ] as const).map((p) => (
            <motion.button
              key={p.id}
              onClick={() => nav(p.id)}
              whileTap={{ scale: 0.96 }}
              className={cn(
                'group flex flex-col justify-between rounded-2xl border p-3.5 sm:p-4 text-left transition-all select-none active:scale-95 hover:border-gd/35',
                p.color
              )}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-black opacity-80">{p.label}</span>
                <div className="w-7 h-7 rounded-xl bg-white/10 dark:bg-black/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                  <p.icon size={15} />
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-base sm:text-lg font-black text-dk dark:text-white leading-tight truncate">{p.value}</div>
                <div className="text-xs text-gr dark:text-white/60 truncate font-medium">{p.sub}</div>
              </div>
              <div className="mt-2.5 h-1.5 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${p.barPct}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className={cn('h-full rounded-full bg-linear-to-r', p.barColor)}
                />
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* ── Hoje no FlexoraMind — Fase 1.5 ───────────────────────────────── */}
      {(() => {
        const events: { emoji: string; label: string }[] = [];
        if (todayCheckin?.mood) events.push({ emoji: '😊', label: 'Check-in mental' });
        if ((state.workoutHistory || []).some((s: any) => typeof s.date === 'string' && dateKeyFromTimestamp(s.date) === todayDate)) events.push({ emoji: '🏋️', label: 'Treino' });
        if (suppsTaken > 0) events.push({ emoji: '💊', label: `${suppsTaken} supl.` });
        if (hydrationPct >= 100) events.push({ emoji: '💧', label: 'Hidratado!' });
        if (todayCheckin?.sleepHours) events.push({ emoji: '😴', label: `${todayCheckin.sleepHours}h sono` });
        if (events.length === 0) return null;
        return (
          <section>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-black text-gr dark:text-white/45">Hoje:</span>
              {events.map((ev, i) => (
                <span key={i} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-gd/8 border border-gd/15 text-[12.5px] font-bold text-gd">
                  {ev.emoji} {ev.label}
                </span>
              ))}
            </div>
          </section>
        );
      })()}

      {/* ── Quick Log ─────────────────────────────────────────────────────── */}
      <section>
        <div className={cn(glassCardClass, 'relative overflow-hidden px-4 py-3.5')}>
          <div className={appAccentLineClass} />

          <div className="flex items-center gap-2 mb-3">
            <Zap size={12} className="text-gd" />
            <span className="text-xs font-black text-gr">Registro Rápido</span>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 mb-2">
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => handleQuickHydration(250)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold hover:bg-blue-500/20 active:scale-95 transition-all select-none"
                aria-label="Adicionar 250ml de água"
              >
                <Droplets size={13} />
                <span>+250ml</span>
              </button>
              <button
                onClick={() => handleQuickHydration(500)}
                className="flex items-center gap-1 px-2.5 py-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold hover:bg-blue-500/20 active:scale-95 transition-all select-none"
                aria-label="Adicionar 500ml de água"
              >
                <span>+500ml</span>
              </button>
              {todayHydration > 0 && (
                <span className="text-[12.5px] text-blue-400 font-bold ml-1">
                  {todayHydration} <span className="text-[11px] text-blue-300/60 font-medium">/ {hydrationGoal}ml</span>
                </span>
              )}
            </div>
            <div className="hidden sm:block w-px h-5 bg-black/8 dark:bg-white/8 shrink-0" />
            <div className="flex items-center gap-1.5 flex-1 justify-between">
              {MOOD_OPTIONS.map(({ mood, Icon, label, color, active: activeCls }) => {
                const isActive = todayCheckin?.mood === mood;
                return (
                  <button
                    key={mood}
                    onClick={() => handleQuickMood(mood)}
                    className={cn(
                      'flex-1 flex items-center justify-center py-2 rounded-xl border transition-all active:scale-95 select-none',
                      isActive ? cn(activeCls, 'scale-105') : 'bg-black/3 dark:bg-white/3 border-black/5 dark:border-white/8 hover:bg-black/6',
                    )}
                    aria-label={label}
                    title={label}
                  >
                    <Icon size={16} className={isActive ? color : 'text-gr/60'} />
                  </button>
                );
              })}
            </div>
          </div>

          {todayHydration > 0 && (
            <div className="mb-2.5 h-1.5 w-full rounded-full bg-blue-500/10 overflow-hidden">
              <div
                className="h-full bg-linear-to-r from-blue-500 to-cyan-400 rounded-full transition-all duration-700"
                style={{ width: `${hydrationPct}%` }}
              />
            </div>
          )}

          {quickLogWeightFocus ? (
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={quickLogWeight}
                onChange={(e) => setQuickLogWeight(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleQuickWeight()}
                placeholder="Ex: 75.5"
                autoFocus
                className="flex-1 px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-xs font-bold text-dk dark:text-white outline-none"
                aria-label="Peso em kg"
              />
              <button onClick={handleQuickWeight} className="px-4 py-2 rounded-xl bg-gd text-white text-xs font-black shrink-0">Salvar</button>
              <button onClick={() => { setQuickLogWeightFocus(false); setQuickLogWeight(''); }} className="p-2 rounded-xl bg-black/5 dark:bg-white/8 text-gr shrink-0" aria-label="Cancelar"><X size={14} /></button>
            </div>
          ) : (
            <button
              onClick={() => setQuickLogWeightFocus(true)}
              className={cn(appSubtlePanelClass, 'w-full flex items-center justify-between px-3 py-2 text-xs font-bold text-gr hover:bg-black/6 active:scale-[0.99] transition-all group')}
              aria-label="Registrar peso"
            >
              <div className="flex items-center gap-2">
                <Scale size={13} className="text-gr/60" />
                <span>Registrar peso</span>
              </div>
              {todayCheckin?.weight
                ? <span className="text-xs font-black text-gd">{todayCheckin.weight} kg</span>
                : <span className="text-xs text-gr/40 font-medium">Toque para adicionar</span>
              }
            </button>
          )}
        </div>
      </section>

      {/* ── Card de Ação Imediata (Next Best Action) ────────────────────────── */}
      <section>
        <SectionHeader icon={Target} label="Próxima Melhor Ação" />
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...panelTransition, delay: 0.05 }}
          onClick={() => nav(nextBestAction.nav)}
          className={cn(appInteractiveCardClass, 'p-4 sm:p-5 cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4')}
        >
          <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-gd opacity-80" />
          <CardGlow />
          <div className="relative z-10 flex items-center gap-3.5 min-w-0">
            <div className={cn(appIconBadgeClass, 'shrink-0')}><nextBestAction.icon size={22} /></div>
            <div className="min-w-0">
              <span className="text-[11px] font-black text-gd">Ação Recomendada</span>
              <h3 className="font-serif text-base sm:text-lg font-black text-dk dark:text-white leading-tight truncate">{nextBestAction.title}</h3>
              <p className="text-xs text-gr dark:text-white/65 line-clamp-1 mt-0.5">{nextBestAction.desc}</p>
            </div>
          </div>
          <button
            type="button"
            className="relative z-10 w-full sm:w-auto px-4 py-2.5 bg-gd text-white rounded-xl text-xs sm:text-sm font-bold shadow-md hover:opacity-90 active:scale-95 transition-all flex justify-center items-center gap-2 shrink-0 select-none"
          >
            {nextBestAction.actionText} <ArrowRight size={14} />
          </button>
        </motion.div>
      </section>

      {/* ── Daily Missions ────────────────────────────────────────────────── */}
      <section>
        <DailyMissions currentDay={currentDay} />
      </section>

      {/* ── Meus Números ─────────────────────────────────────────────── */}
      <section>
        <SectionHeader icon={Trophy} label="Seus Números" />
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
          <div className="col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={panelTransition}
              onClick={() => nav('xp')}
              className={cn(appInteractiveCardClass, 'p-5 h-full cursor-pointer flex flex-col justify-between')}
            >
              <div className={appAccentLineClass} style={{ height: 4 }} />
              <CardGlow />
              <div className="relative z-10 flex items-start justify-between mb-2">
                <div>
                  <div className="text-xs font-black text-gd mb-1">Nível Atual</div>
                  <div className="text-xl font-serif font-black text-dk dark:text-white tracking-tight">{lv.name}</div>
                </div>
                <div className={cn(appIconBadgeClass, 'shadow-sm opacity-90 transition-transform duration-300 group-hover:scale-[1.04]')}>
                  {lv.icon}
                </div>
              </div>
              <div className="flex flex-col gap-2 relative z-10 mt-2">
                <div className="flex items-end gap-1.5">
                  <div className="text-3xl font-serif font-black text-dk dark:text-white leading-none">{state.xp}</div>
                  <div className="text-sm text-gr font-bold leading-none pb-[3px]">XP</div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-bold text-gr/70 mb-1.5 px-0.5">
                    <span>Faltam {xpNeed - xpIn} XP</span>
                    <span className="text-gd">Nível {lIdx + 2}</span>
                  </div>
                  <div className="h-2.5 bg-black/5 dark:bg-white/8 rounded-full overflow-hidden p-[1.5px] border border-black/5 dark:border-white/5">
                    <div className="h-full bg-gd rounded-full transition-all duration-1000 shadow-sm" style={{ width: `${xpPct}%` }} />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {([
            { id: 'calendario', title: 'Constância', icon: <Flame size={32} />, val: streak, sub: 'Dias Seguidos' },
            { id: 'xp', title: 'Força', icon: <StrengthXPIcon />, val: state.xpPhysical, sub: 'XP Físico' },
            { id: 'xp', title: 'Paz', icon: <SerenityXPIcon />, val: state.xpMental, sub: 'XP Mental' },
          ] as const).map((item, i, arr) => (
            <div key={i} className={cn('col-span-1', i === arr.length - 1 && 'col-span-2 md:col-span-4 lg:col-span-1')}>
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...panelTransition, delay: 0.04 + i * 0.035 }}
                onClick={() => nav(item.id)}
                className={cn(appInteractiveCardClass, 'p-4 sm:p-5 h-full cursor-pointer flex flex-col justify-center items-center text-center')}
              >
                <div className={appAccentLineClass} />
                <CardGlow />
                <div className="text-xs font-bold text-gd mb-2 relative z-10">{item.title}</div>
                <div className="text-3xl text-gd mb-1 transition-transform duration-300 group-hover:scale-[1.04] relative z-10">{item.icon}</div>
                <div className="text-2xl font-serif font-black text-dk dark:text-white relative z-10">{item.val}</div>
                <div className="text-xs text-gr/70 font-bold relative z-10">{item.sub}</div>
              </motion.div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Métricas ──────────────────────────────────────────────────────── */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {([
          {
            id: 'hidro', nav: ['saude', 'overview'] as const, icon: Droplets, title: 'Hidratação',
            sub: `${todayHydration} / ${hydrationGoal} ml`,
            content: (
              <div className="w-full relative z-10">
                <div className="flex justify-between text-xs font-bold mb-1.5 text-gd">
                  <span>Progresso</span><span>{hydrationPct}%</span>
                </div>
                <div className="h-2 bg-black/5 dark:bg-white/8 rounded-full overflow-hidden">
                  <div className="h-full bg-gd transition-all duration-1000" style={{ width: `${hydrationPct}%` }} />
                </div>
              </div>
            ),
          },
          {
            id: 'treino', nav: ['treinos', null] as const, icon: Dumbbell, title: 'Meu Treino',
            sub: 'Próxima sessão',
            content: (
              <div className={cn(appSubtlePanelClass, 'mt-2 p-3 flex items-center justify-between relative z-10 transition-all')}>
                <span className="text-xs font-bold dark:text-white">{nextWorkout ? nextWorkout.title : 'Nenhum treino montado'}</span>
                <ChevronRight size={14} className="text-gr group-hover:text-gd transition-transform group-hover:translate-x-1" />
              </div>
            ),
          },
          {
            id: 'supps', nav: ['saude', 'supplements'] as const, icon: Pill, title: 'Suplementação',
            sub: `${suppsTaken} de ${suppsTotal} tomados hoje`,
            content: suppsTotal > 0 ? (
              <div className="flex gap-1 overflow-hidden mt-1 relative z-10">
                {supplementsToday.map((s: any, i: number) => (
                  <div key={i} className={cn('h-1.5 flex-1 rounded-full', s.taken ? 'bg-gd' : 'bg-black/5 dark:bg-white/8')} />
                ))}
              </div>
            ) : (
              <div className="text-xs text-gr/50 font-bold mt-2 relative z-10">Nenhum suplemento adicionado</div>
            ),
          },
        ]).map((card, i) => (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ delay: i * 0.05, ...panelTransition }}
            onClick={() => { nav(card.nav[0]); if (card.nav[1]) setSubTab(card.nav[1]); }}
            className={cn(appInteractiveCardClass, 'p-5 cursor-pointer flex flex-col justify-between')}
          >
            <div className={appAccentLineClass} />
            <CardGlow />
            <div className="flex items-start justify-between mb-4 relative z-10">
              <div className="flex items-center gap-3">
                <div className={appIconBadgeClass}><card.icon size={24} /></div>
                <div>
                  <h3 className="text-sm font-bold text-dk dark:text-white">{card.title}</h3>
                  <p className="text-xs text-gr dark:text-white/60">{card.sub}</p>
                </div>
              </div>
            </div>
            {card.content}
          </motion.div>
        ))}

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ delay: 0.16, ...panelTransition }}
          onClick={() => nav('sono')}
          className={cn(appInteractiveCardClass, 'p-5 cursor-pointer flex flex-col justify-between')}
        >
          <div className={appAccentLineClass} />
          <CardGlow />
          <div className="flex items-start justify-between mb-2 relative z-10">
            <div className="flex items-center gap-3">
              <div className={appIconBadgeClass}><Moon size={24} /></div>
              <div>
                <h3 className="text-sm font-bold text-dk dark:text-white">Sono Recente</h3>
                <p className="text-xs text-gr dark:text-white/60">Noite Anterior</p>
              </div>
            </div>
          </div>
          {todayCheckin?.sleepHours ? (
            <div className={cn(appSubtlePanelClass, 'mt-2 p-3 flex items-center justify-between relative z-10 transition-all')}>
              <div className="text-lg font-black text-dk dark:text-white">{todayCheckin.sleepHours}h</div>
              <div className="text-xs font-bold text-gd">
                {['Péssima', 'Ruim', 'Regular', 'Boa', 'Ótima'][todayCheckin.sleepQuality ? todayCheckin.sleepQuality - 1 : 2]}
              </div>
            </div>
          ) : (
            <div className={cn(appSubtlePanelClass, 'mt-2 p-3 flex items-center justify-between opacity-80 relative z-10')}>
              <span className="text-xs font-bold tracking-widest text-gr">Pendente</span>
              <ChevronRight size={14} className="text-gr" />
            </div>
          )}
        </motion.div>
      </section>

      {/* ── Atalhos ───────────────────────────────────────────────────────── */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {([
          { id: 'saude', subId: 'metrics', icon: Scale, title: 'Meu Peso', sub: `${state.weight} kg ${state.weightGoal ? `(Meta: ${state.weightGoal} kg)` : ''}` },
          { id: 'calendario', subId: null, icon: CalendarDays, title: 'Minha Agenda', sub: 'Acompanhe seu registro' },
          { id: 'compartilhar', subId: null, icon: Share2, title: 'Compartilhar', sub: 'Gere um card visual' },
        ] as const).map((card, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ delay: idx * 0.05, ...panelTransition }}
            onClick={() => { nav(card.id); if (card.subId) setSubTab(card.subId); }}
            className={cn(appInteractiveCardClass, 'p-5 cursor-pointer flex items-center justify-between min-h-[100px]')}
          >
            <div className={appAccentLineClass} style={{ opacity: 0.4 }} />
            <CardGlow />
            <div className="flex items-center gap-4 relative z-10">
              <div className={appIconBadgeClass}><card.icon size={20} /></div>
              <div>
                <h3 className="text-sm font-bold text-dk dark:text-white">{card.title}</h3>
                <p className="text-xs text-gr dark:text-white/60">{card.sub}</p>
              </div>
            </div>
            <ChevronRight size={18} className="text-gr group-hover:text-gd transition-transform group-hover:translate-x-1 relative z-10" />
          </motion.div>
        ))}
      </section>

      {/* ── Hábitos de Hoje ───────────────────────────────────────────────── */}
      <section>
        <SectionHeader icon={Star} label="Hábitos de Hoje" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={panelTransition}
            onClick={() => nav('checklist')}
            className={cn(appInteractiveCardClass, 'p-5 cursor-pointer')}
          >
            <div className={appAccentLineClass} style={{ height: 4 }} />
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gd" />
            <CardGlow />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gd/10 text-gd flex items-center justify-center shrink-0">
                    <CheckCircle2 size={18} />
                  </div>
                  <div>
                    <div className="text-xs font-black text-gd">Rotina Diária</div>
                    <h3 className="text-base font-black text-dk dark:text-white">Linha do tempo de hábitos</h3>
                  </div>
                </div>
                <div className={cn(
                  'flex flex-col items-center justify-center w-14 h-14 rounded-2xl border transition-all',
                  todayPct === 100
                    ? 'bg-gd border-transparent shadow-lg shadow-gd/20'
                    : 'bg-gd/10 border-gd/30',
                )}>
                  <span className={cn('text-lg font-black leading-none', todayPct === 100 ? 'text-white' : 'text-gd')}>{todayPct}%</span>
                  <span className={cn('text-[11px] font-bold ', todayPct === 100 ? 'text-white/70' : 'text-gr')}>feito</span>
                </div>
              </div>

              <div className="space-y-3">
                {timelineModuleProgress.map((mod) => {
                  const done = mod.pct === 100;
                  return (
                    <div key={mod.id}>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <div className={cn(
                            'w-5 h-5 rounded-lg flex items-center justify-center shrink-0 text-xs font-black transition-all',
                            done ? 'bg-gd text-white' : 'bg-black/5 dark:bg-white/8 text-gr',
                          )}>
                            {done ? '✓' : mod.icon}
                          </div>
                          <span className={cn('text-xs font-bold transition-colors', done ? 'text-gd' : 'text-dk dark:text-white')}>
                            {mod.title}
                          </span>
                        </div>
                        <span className={cn('text-xs font-black tabular-nums', done ? 'text-gd' : 'text-gr/70')}>
                          {mod.done}/{mod.tasks.length}
                        </span>
                      </div>
                      <div className="h-2 bg-black/5 dark:bg-white/5 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-gd rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${mod.pct}%` }}
                          transition={{ duration: 0.9, ease: 'easeOut', delay: 0.1 }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 pt-4 border-t border-black/5 dark:border-white/5 flex items-center justify-between">
                <span className={cn('text-xs font-bold', todayPct === 100 ? 'text-gd' : 'text-gr')}>
                  {todayPct === 100 ? 'Rotina concluída!' : 'Ver rotina completa'}
                </span>
                <ChevronRight size={15} className="text-gr group-hover:text-gd group-hover:translate-x-1 transition-all" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ ...panelTransition, delay: 0.05 }}
            className={cn(glassCardClass, 'relative overflow-hidden p-5')}
          >
            <div className={appAccentLineClass} />
            <div className="flex items-center gap-3 mb-4 relative z-10">
              <div className="w-10 h-10 rounded-2xl bg-gd/10 text-gd flex items-center justify-center">
                <Lightbulb size={20} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-dk dark:text-white">Dica do Dia</h3>
                <p className="text-xs text-gr">Sabedoria prática para hoje</p>
              </div>
            </div>
            <div className="space-y-3 relative z-10">
              {DAILY_TIPS.map((tip, i) => {
                const [textCls, bgCls] = tip.tone.split(' ');
                return (
                  <div key={i} className={cn('flex gap-3 p-3 rounded-2xl border border-black/3 dark:border-white/5', bgCls)}>
                    <div className={cn('shrink-0 mt-0.5', textCls)}><tip.icon size={14} /></div>
                    <p className="text-[13px] text-dk dark:text-white leading-relaxed font-medium">{tip.text}</p>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Notas de Atualização ─── compacto com link (Fase 1.6) ─────────── */}
      <section>
        <motion.button
          onClick={() => nav('changelog')}
          whileTap={{ scale: 0.97 }}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className={cn(glassCardClass, 'relative overflow-hidden w-full flex items-center justify-between px-4 py-3 text-left active:scale-[0.99] select-none')}
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gd/10 text-gd flex items-center justify-center">
              <RefreshCw size={14} />
            </div>
            <div>
              <p className="text-[12.5px] font-black text-dk dark:text-white">Novidades do app</p>
              <p className="text-xs text-gr dark:text-white/55">{RECENT_UPDATES[0]?.t} · {RECENT_UPDATES[0]?.v}</p>
            </div>
          </div>
          <ChevronRight size={14} className="text-gr" />
        </motion.button>
      </section>

      {/* ── Metas Ativas no Dashboard — Fase 6.1 ─────────────────────────── */}
      {(() => {
        const activeGoals = (state.goals || []).filter((g: any) => g.isActive && !g.completedAt);
        if (activeGoals.length === 0) return null;
        const topGoals = activeGoals.slice(0, 2);
        return (
          <section>
            <SectionHeader icon={Target} label="Minhas Metas" />
            <div className={cn(glassCardClass, 'relative overflow-hidden p-4')}>
              <CardGlow />
              <div className="relative z-10 space-y-3">
                {topGoals.map((goal: any) => {
                  const pct = goal.targetValue > 0 ? Math.min(100, Math.max(0, Math.round((goal.currentValue / goal.targetValue) * 100))) : 0;
                  const deadlineDays = daysUntil(goal.deadline);
                  return (
                    <div key={goal.id} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-dk dark:text-white truncate max-w-[60%]">{goal.title}</span>
                        <div className="flex items-center gap-2">
                          {deadlineDays !== null && (
                            <span className={cn(
                              'text-xs font-black px-1.5 py-0.5 rounded-full',
                              deadlineDays > 14 ? 'text-gd bg-gd/10' : deadlineDays > 7 ? 'text-yellow-400 bg-yellow-400/10' : 'text-red-400 bg-red-400/10'
                            )}>
                              {deadlineDays < 0 ? 'Atrasada' : `${deadlineDays}d`}
                            </span>
                          )}
                          <span className="text-[12.5px] font-black text-gd">{pct}%</span>
                        </div>
                      </div>
                      <div className="h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.6, ease: 'easeOut' }}
                          className="h-full rounded-full bg-gd"
                        />
                      </div>
                    </div>
                  );
                })}
                <button
                  onClick={() => nav('metas')}
                  className="w-full text-[12.5px] font-bold text-gd flex items-center justify-center gap-1 pt-1 hover:opacity-70 transition-opacity"
                >
                  Ver todas as metas <ChevronRight size={12} />
                </button>
              </div>
            </div>
          </section>
        );
      })()}

      {/* ── Carousel + PWA ────────────────────────────────────────────────── */}
      <section className="flex flex-col gap-4">
        <HomeCarousel setActiveTab={setActiveTab} />
        <PwaInstallCard />
      </section>


      {/* ── Quote Footer ──────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="w-full text-center mt-4 border-t border-black/5 dark:border-white/5 pt-8 max-w-lg lg:max-w-3xl mx-auto"
      >
        <Sparkles size={16} className="text-gd mx-auto mb-2 opacity-30" />
        <p className="font-serif text-[13px] italic text-gr dark:text-white/40 leading-relaxed font-medium px-4">
          &ldquo;{QUOTES[Math.min(currentDay - 1, 29)]}&rdquo;
        </p>
        {/* Botão de Emergência discreto — Fase 12.2 */}
        <button
          onClick={() => nav('crise')}
          className="mt-6 inline-flex items-center gap-1.5 text-xs text-gr/40 hover:text-red-400/60 transition-colors font-medium"
          aria-label="Modo de Emergência"
        >
          <span>🛡️</span> Emergência
        </button>
      </motion.div>

    </motion.div>
  );
});
