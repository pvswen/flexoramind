import React, { useMemo, useState } from 'react';
import { useAppContext, DayData } from '../context/AppContext';
import { LEVELS, QUOTES, TOTAL_TASKS, AFFIRMATIONS, MOOD_EMOJIS, MODULES } from '../constants';
import { cn, glassCardClass } from '../lib/utils';
import { panelTransition, softOut, softSpring } from '../lib/motion';
import { CardGlow } from '../components/CardGlow';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, CheckCircle2, Flame, Brain, BicepsFlexed, Moon, BookOpen, Target, ChevronRight, Share2, Sparkles, Edit3, Scale, Droplets, Pill, Dumbbell, Quote, Smile, CalendarDays, HeartPulse, BedDouble, Star, Lightbulb, RefreshCw, Zap, Activity, Bell, X, TrendingUp, Calendar, Frown, Meh, SmilePlus, ArrowRight } from 'lucide-react';
import { StrengthXPIcon, SerenityXPIcon } from '../components/Icons';
import { useSoundContext } from '../context/SoundContext';
import { HomeCarousel } from '../components/HomeCarousel';
import { DailyMissions } from '../components/DailyMissions';
import { PwaInstallCard } from '../components/PwaInstallPrompt';
import { triggerHaptic } from '../utils/haptic';

// Recent changelog preview
const RECENT_UPDATES = [
  { v: 'v0.53.0', t: 'Animações e painéis XP', d: 'Movimentos mais suaves, heros padronizados e novas interfaces para Treinos, Passos e Agenda Geral.', type: 'perf' },
  { v: 'v0.52.0', t: 'Ajuda e notas refeitas', d: 'Páginas de Ajuda, Privacidade e Notas de Atualização com visual minimalista e premium.', type: 'feat' },
  { v: 'v0.52.0', t: 'Exercícios locais em português', d: 'Biblioteca inicial com 500 exercícios de academia e 300 exercícios para casa.', type: 'feat' },
  { v: 'v0.52.0', t: 'Navegação mais leve', d: 'Troca de páginas sem loading com blur e sombras do modo claro suavizadas.', type: 'perf' },
  { v: 'v0.52.0', t: 'Série personalizada filtrada', d: 'Criação de séries usando somente exercícios locais, com filtros por músculo e equipamento.', type: 'fix' },
];

export const Dashboard = React.memo(({ setActiveTab, setSubTab }: { setActiveTab: (id: string) => void, setSubTab: (tab: string | null) => void }) => {
  const { state, saveCheckin, updateHydration, dismissWeeklyReview } = useAppContext();
  const { playSound } = useSoundContext();
  const [notificationPermission, setNotificationPermission] = React.useState<string>('granted');
  const [showNotificationBanner, setShowNotificationBanner] = React.useState<boolean>(false);
  const [quickLogWeight, setQuickLogWeight] = useState('');
  const [quickLogWeightFocus, setQuickLogWeightFocus] = useState(false);

  React.useEffect(() => {
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission);
      setShowNotificationBanner(Notification.permission === 'default' || Notification.permission === 'denied');
    }
  }, []);

  const handleRequestNotification = async () => {
    if ('Notification' in window) {
      const perm = await Notification.requestPermission();
      setNotificationPermission(perm);
      if (perm === 'granted') {
        setShowNotificationBanner(false);
      }
    }
  };

  const todayDate = useMemo(() => new Date().toISOString().split('T')[0], []);
  const todayCheckin = state.dailyCheckins?.[todayDate];
  
  const today = useMemo(() => new Date(), []);
  const daysInMonth = useMemo(() => new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate(), [today]);
  const startDate = useMemo(() => new Date(state.startDate + 'T00:00:00'), [state.startDate]);
  const currentDay = useMemo(() => {
    const diffTime = Math.abs(today.getTime() - startDate.getTime());
    return Math.min(daysInMonth, Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1);
  }, [today, startDate, daysInMonth]);

  const dayKey = useMemo(() => String(currentDay), [currentDay]);
  const dayData = useMemo(() => (state.days[dayKey] as DayData) || { tasks: new Array(24).fill(false), completed: false }, [state.days, dayKey]);
  const todayPct = useMemo(() => Math.round((dayData.tasks.filter(Boolean).length / TOTAL_TASKS) * 100), [dayData.tasks]);

  const lIdx = useMemo(() => {
    for (let i = LEVELS.length - 1; i >= 0; i--) if (state.xp >= LEVELS[i].min) return i;
    return 0;
  }, [state.xp]);
  const lv = useMemo(() => LEVELS[lIdx], [lIdx]);
  const lN = useMemo(() => LEVELS[Math.min(lIdx + 1, LEVELS.length - 1)], [lIdx]);
  const xpIn = useMemo(() => state.xp - lv.min, [state.xp, lv]);
  const xpNeed = useMemo(() => lN.min - lv.min, [lN, lv]);
  const xpPct = useMemo(() => xpNeed > 0 ? Math.min(100, Math.round((xpIn / xpNeed) * 100)) : 100, [xpIn, xpNeed]);

  const streak = useMemo(() => {
    let s = 0;
    for (let d = currentDay; d >= 1; d--) {
      if (state.days[String(d)]?.completed) s++;
      else break;
    }
    return s;
  }, [currentDay, state.days]);

  const hydrationGoal = state.hydrationGoal || 2000;
  const todayHydration = todayCheckin?.hydration || 0;
  const hydrationPct = Math.min(100, Math.round((todayHydration / hydrationGoal) * 100));

  const nextWorkout = useMemo(() => {
    const workoutsA = state.customWorkouts?.['academia'] || [];
    const workoutsC = state.customWorkouts?.['casa'] || [];
    const all = [...workoutsA, ...workoutsC];
    return all.length > 0 ? all[0] : null;
  }, [state.customWorkouts]);

  const supplementsToday = useMemo(() => state.supplementLogs?.[todayDate] || [], [state.supplementLogs, todayDate]);
  const suppsTaken = useMemo(() => supplementsToday.filter(s => s.taken).length, [supplementsToday]);
  const suppsTotal = supplementsToday.length;

  const recentMoods = useMemo(() => {
    const checkins = Object.values(state.dailyCheckins || {}) as any[];
    checkins.sort((a,b) => b.date.localeCompare(a.date));
    const recent = [];
    for (let i = 0; i < checkins.length && recent.length < 7; i++) {
        if (checkins[i].mood) recent.push({ date: checkins[i].date, mood: checkins[i].mood });
    }
    return recent.reverse();
  }, [state.dailyCheckins]);

  const randomAffirmation = useMemo(() => AFFIRMATIONS[currentDay % AFFIRMATIONS.length], [currentDay]);

  const showWeeklyReview = useMemo(() => {
    const day = new Date().getDay();
    const isReviewDay = day === 1 || day === 0;
    const dismissed = state.lastWeeklyReviewDate === todayDate;
    return isReviewDay && !dismissed;
  }, [state.lastWeeklyReviewDate, todayDate]);

  const weeklyStats = useMemo(() => {
    const now = new Date();
    let workouts = 0, checkins = 0;
    for (let i = 1; i <= 7; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dk = d.toISOString().split('T')[0];
      if (state.dailyCheckins?.[dk]) checkins++;
      if ((state.workoutHistory || []).some((s: any) => s.date?.startsWith(dk))) workouts++;
    }
    return { workouts, checkins, streak, xp: state.xp };
  }, [state.dailyCheckins, state.workoutHistory, streak, state.xp]);
  const timelineModuleProgress = useMemo(() => {
    const visibleModules = MODULES.slice(0, 4);
    let offset = 0;
    return visibleModules.map((mod) => {
      let done = 0;
      for (let index = 0; index < mod.tasks.length; index++) {
        if (dayData.tasks[offset + index]) done++;
      }
      offset += mod.tasks.length;
      return { ...mod, done, pct: Math.round((done / mod.tasks.length) * 100) };
    });
  }, [dayData.tasks]);

  // Premium Accent tokens — use theme CSS vars so they adapt to chosen palette
  const accent = {
    text: 'text-gd',
    textGrad: 'text-transparent bg-clip-text bg-linear-to-b from-gd to-gm',
    bgGrad: 'bg-linear-to-b from-gd to-gm',
    gradH: 'bg-linear-to-r from-gd to-gm',
    border: 'border-gd/30',
    borderLight: 'border-gd/10',
    glow: 'shadow-lg shadow-gd/25',
    iconBg: 'bg-gd/10',
  };

  const SectionHeader = ({ icon: Icon, label }: { icon: any; label: string }) => (
    <div className={`text-[10px] font-bold tracking-[2.5px] uppercase mb-4 flex items-center gap-2 ${accent.text}`}>
      <Icon size={14} /> ✦ {label}
    </div>
  );

  const handleQuickMood = (mood: number) => {
    playSound('UI');
    triggerHaptic('light');
    saveCheckin({ date: todayDate, mood });
  };

  const handleQuickHydration = () => {
    playSound('UI');
    triggerHaptic('light');
    updateHydration(todayDate, 250);
  };

  const handleQuickWeight = () => {
    const val = parseFloat(quickLogWeight);
    if (!val || val < 20 || val > 300) return;
    playSound('SUCCESS');
    triggerHaptic('success');
    saveCheckin({ date: todayDate, weight: val });
    setQuickLogWeight('');
    setQuickLogWeightFocus(false);
  };

  return (
    <div className="app-page-spacing app-page-stack animate-fade-up">

      {/* Weekly Review Modal */}
      <AnimatePresence>
        {showWeeklyReview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={dismissWeeklyReview}
          >
            <motion.div
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 60 }}
              transition={softSpring}
              onClick={(e) => e.stopPropagation()}
              className={cn(glassCardClass, 'w-full max-w-sm p-6 relative overflow-hidden')}
            >
              <div className={`absolute top-0 left-0 right-0 h-1 ${accent.gradH}`} />
              <CardGlow />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-xl ${accent.iconBg} ${accent.text} flex items-center justify-center`}>
                      <Calendar size={16} />
                    </div>
                    <div>
                      <div className="text-[10px] font-black uppercase tracking-widest text-gr">Revisão Semanal</div>
                      <div className="text-sm font-bold text-dk dark:text-white">Sua semana em números</div>
                    </div>
                  </div>
                  <button onClick={dismissWeeklyReview} className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/8 flex items-center justify-center" aria-label="Fechar revisão">
                    <X size={14} className="text-gr" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-5">
                  {([
                    { Icon: Flame,        label: 'Sequência',  value: `${weeklyStats.streak} dias`,    colorTxt: 'text-orange-400', colorBg: 'bg-orange-400/10', nav: 'calendario' },
                    { Icon: Dumbbell,     label: 'Treinos',    value: `${weeklyStats.workouts}x`,       colorTxt: accent.text,       colorBg: accent.iconBg,      nav: 'treinos' },
                    { Icon: CheckCircle2, label: 'Registros',   value: `${weeklyStats.checkins}/7`,      colorTxt: 'text-emerald-400',colorBg: 'bg-emerald-400/10',nav: 'saude' },
                    { Icon: Zap,          label: 'XP Total',   value: `${weeklyStats.xp} XP`,          colorTxt: 'text-yellow-400', colorBg: 'bg-yellow-400/10', nav: 'xp' },
                  ] as const).map((s, i) => (
                    <button
                      key={i}
                      onClick={() => { dismissWeeklyReview(); playSound('UI'); setActiveTab(s.nav); }}
                      className="flex items-center gap-3 p-3 bg-black/3 dark:bg-white/3 border border-black/5 dark:border-white/8 rounded-2xl hover:border-gd/20 hover:bg-black/5 dark:hover:bg-white/5 transition-all active:scale-[0.97] text-left"
                    >
                      <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center shrink-0', s.colorBg)}>
                        <s.Icon size={18} className={s.colorTxt} />
                      </div>
                      <div>
                        <div className="text-[10px] text-gr font-bold">{s.label}</div>
                        <div className="text-base font-black text-dk dark:text-white">{s.value}</div>
                      </div>
                    </button>
                  ))}
                </div>

                <button
                  onClick={dismissWeeklyReview}
                  className={`w-full py-3 rounded-2xl ${accent.bgGrad} text-white font-bold text-sm flex items-center justify-center gap-2`}
                >
                  Continuar essa semana <ArrowRight size={16} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

              {/* Notification Banner */}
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
              <button
                onClick={handleRequestNotification}
                className="bg-gd text-white px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap"
              >
                Permitir
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      {/* Quick Log */}
      <section>
        <div className={cn(glassCardClass, 'relative overflow-hidden px-4 py-3.5')}>
          <div className={`absolute top-0 left-0 right-0 h-0.5 ${accent.gradH} opacity-60`} />

          {/* Header — estático, sem redirecionamento */}
          <div className="flex items-center gap-2 mb-3">
            <Zap size={12} className={accent.text} />
            <span className="text-[10px] font-black uppercase tracking-[2px] text-gr">Registro Rápido</span>
          </div>

          {/* Linha 1: Hidratação + Humor */}
          <div className="flex items-center gap-2 mb-2">
            {/* Água */}
            <button
              onClick={handleQuickHydration}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold hover:bg-blue-500/20 active:scale-95 transition-all shrink-0"
              aria-label="Adicionar 250ml de água"
            >
              <Droplets size={13} />
              <span>+250ml</span>
              {todayHydration > 0 && (
                <span className="text-[9px] text-blue-300/60 font-medium">{todayHydration}ml</span>
              )}
            </button>

            {/* Separador */}
            <div className="w-px h-5 bg-black/8 dark:bg-white/8 shrink-0" />

            {/* Humor — ícones compactos sem label */}
            <div className="flex items-center gap-1.5 flex-1 justify-between">
              {([
                { mood: 1, Icon: Frown,     label: 'Muito mal', color: 'text-red-400',    activeCls: 'bg-red-400/15 border-red-400/30' },
                { mood: 2, Icon: Meh,       label: 'Mal',       color: 'text-orange-400', activeCls: 'bg-orange-400/15 border-orange-400/30' },
                { mood: 3, Icon: Smile,     label: 'Ok',        color: 'text-yellow-400', activeCls: 'bg-yellow-400/15 border-yellow-400/30' },
                { mood: 4, Icon: Smile,     label: 'Bem',       color: 'text-green-400',  activeCls: 'bg-green-400/15 border-green-400/30' },
                { mood: 5, Icon: SmilePlus, label: 'Ótimo',     color: accent.text,       activeCls: `${accent.iconBg} ${accent.border}` },
              ] as const).map(({ mood, Icon, label, color, activeCls }) => {
                const active = todayCheckin?.mood === mood;
                return (
                  <button
                    key={mood}
                    onClick={() => handleQuickMood(mood)}
                    className={cn(
                      'flex-1 flex items-center justify-center py-2 rounded-xl border transition-all active:scale-95',
                      active ? cn(activeCls, 'scale-105') : 'bg-black/3 dark:bg-white/3 border-black/5 dark:border-white/8 hover:bg-black/6'
                    )}
                    aria-label={label}
                    title={label}
                  >
                    <Icon size={16} className={active ? color : 'text-gr/60'} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Linha 2: Peso */}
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
              <button onClick={handleQuickWeight} className={`px-4 py-2 rounded-xl ${accent.bgGrad} text-white text-xs font-black shrink-0`}>Salvar</button>
              <button onClick={() => { setQuickLogWeightFocus(false); setQuickLogWeight(''); }} className="p-2 rounded-xl bg-black/5 dark:bg-white/8 text-gr shrink-0" aria-label="Cancelar"><X size={14} /></button>
            </div>
          ) : (
            <button
              onClick={() => setQuickLogWeightFocus(true)}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-black/3 dark:bg-white/3 border border-black/5 dark:border-white/8 text-xs font-bold text-gr hover:bg-black/6 active:scale-[0.99] transition-all group"
              aria-label="Registrar peso"
            >
              <div className="flex items-center gap-2">
                <Scale size={13} className="text-gr/60" />
                <span>Registrar peso</span>
              </div>
              {todayCheckin?.weight
                ? <span className={`text-xs font-black ${accent.text}`}>{todayCheckin.weight} kg</span>
                : <span className="text-[10px] text-gr/40 font-medium">Toque para adicionar</span>
              }
            </button>
          )}
        </div>
      </section>

      {/* 1. Hero / Foco do Dia */}
      <section className="flex flex-col gap-4">
        <HomeCarousel setActiveTab={setActiveTab} />
        <PwaInstallCard />
      </section>

      {/* 2. Próximas Ações de Contexto */}
      <section>
        <SectionHeader icon={Target} label="O Que Fazer Agora" />
        <motion.div
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05, duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => { playSound('UI'); setActiveTab('diario'); }}
          className={cn(glassCardClass, "relative p-5 cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all group flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 overflow-hidden")}
        >
          <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${accent.bgGrad} opacity-70`} />
          <CardGlow />
          <div className="relative z-10 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl ${accent.iconBg} ${accent.text} flex items-center justify-center shrink-0`}>
              <BookOpen size={24} />
            </div>
            <div>
              <h3 className="font-serif text-lg font-black text-dk dark:text-white mb-0.5">Momento de Descompressão</h3>
              <p className="text-sm text-gr dark:text-white/60">Como você está se sentindo hoje?</p>
            </div>
          </div>
          <button className={`relative z-10 w-full sm:w-auto px-5 py-2.5 ${accent.bgGrad} text-white rounded-xl text-sm font-bold shadow-md hover:opacity-90 hover:scale-[1.02] transition-all flex justify-center items-center gap-2`}>
            <Edit3 size={16} /> Registrar
          </button>
        </motion.div>
      </section>

      {/* 3. Meus Números */}
      <section>
        <SectionHeader icon={Trophy} label="Seus Números" />
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
          
          <div className="col-span-2 md:col-span-2">
            <motion.div 
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => { playSound('UI'); setActiveTab('xp'); }}
              className={cn(glassCardClass, "relative overflow-hidden p-5 h-full cursor-pointer hover:-translate-y-1 hover:shadow-lg transition-all group flex flex-col justify-between")}
            >
              <div className={`absolute top-0 left-0 right-0 h-1 ${accent.gradH} opacity-80`} />
              <CardGlow />
              <div className="relative z-10 flex items-start justify-between mb-2">
                <div>
                  <div className={`text-[10px] font-black ${accent.text} tracking-[2px] uppercase mb-1`}>Nível Atual</div>
                  <div className="text-xl font-serif font-black text-dk dark:text-white uppercase tracking-tight">{lv.name}</div>
                </div>
                <div className={`w-12 h-12 rounded-2xl ${accent.iconBg} ${accent.text} flex items-center justify-center shrink-0 shadow-sm opacity-90 transition-transform duration-300 group-hover:scale-[1.04]`}>
                  {lv.icon}
                </div>
              </div>
              
              <div className="flex flex-col gap-2 relative z-10 mt-2">
                <div className="flex items-end gap-1.5">
                  <div className="text-3xl font-serif font-black text-dk dark:text-white leading-none">{state.xp}</div>
                  <div className="text-sm text-gr font-bold leading-none pb-[3px]">XP</div>
                </div>
                <div>
                  <div className="flex justify-between text-[10px] font-bold text-gr/70 uppercase mb-1.5 px-0.5">
                    <span>Faltam {xpNeed - xpIn} XP</span>
                    <span className={accent.text}>Nível {lIdx+2}</span>
                  </div>
                  <div className="h-2.5 bg-black/5 dark:bg-white/8 rounded-full overflow-hidden p-[1.5px] border border-black/5 dark:border-white/5">
                    <div className={`h-full ${accent.gradH} rounded-full transition-all duration-1000 shadow-sm`} style={{ width: `${xpPct}%` }} />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {[
            { id: 'calendario', title: 'Constância', icon: <Flame size={32} />, val: streak, sub: 'Dias Seguidos' },
            { id: 'xp', title: 'Força', icon: <StrengthXPIcon />, val: state.xpPhysical, sub: 'XP Físico' },
            { id: 'xp', title: 'Paz', icon: <SerenityXPIcon />, val: state.xpMental, sub: 'XP Mental' }
          ].map((item, i, arr) => (
            <div key={i} className={cn("col-span-1", i === arr.length - 1 ? "col-span-2 md:col-span-4 lg:col-span-1" : "")}>
              <motion.div 
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ...panelTransition, delay: 0.04 + i * 0.035 }}
                onClick={() => { playSound('UI'); setActiveTab(item.id); }}
                className={cn(glassCardClass, "relative overflow-hidden p-4 sm:p-5 h-full cursor-pointer hover:-translate-y-0.5 hover:shadow-lg transition-[transform,box-shadow,border-color,background-color] duration-300 flex flex-col justify-center items-center text-center group")}
              >
                <div className={`absolute top-0 left-0 right-0 h-0.5 ${accent.gradH} opacity-70`} />
                <CardGlow />
                <div className={`text-[10px] font-bold ${accent.text} tracking-[2px] uppercase mb-2 relative z-10`}>{item.title}</div>
                <div className={`text-3xl ${accent.text} mb-1 transition-transform duration-300 group-hover:scale-[1.04] relative z-10`}>{item.icon}</div>
                <div className="text-2xl font-serif font-black text-dk dark:text-white relative z-10">{item.val}</div>
                <div className="text-[10px] text-gr/70 font-bold uppercase relative z-10">{item.sub}</div>
              </motion.div>
            </div>
          ))}
        </div>

      </section>

      {/* Daily Missions */}
      <section>
        <DailyMissions currentDay={currentDay} />
      </section>

      {/* 4. Métricas Adicionais */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          {
            id: 'hidro', nav: ['saude', 'overview'], icon: Droplets, title: 'Hidratação',
            sub: `${todayHydration} / ${hydrationGoal} ml`,
            content: (
              <div className="w-full relative z-10">
                <div className={`flex justify-between text-[10px] font-bold mb-1.5 ${accent.text}`}>
                  <span>Progresso</span><span>{hydrationPct}%</span>
                </div>
                <div className="h-2 bg-black/5 dark:bg-white/8 rounded-full overflow-hidden">
                  <div className={`h-full ${accent.gradH} transition-all duration-1000`} style={{ width: `${hydrationPct}%` }} />
                </div>
              </div>
            )
          },
          {
            id: 'treino', nav: ['treinos', null], icon: Dumbbell, title: 'Meu Treino',
            sub: 'Próxima sessão',
            content: (
              <div className={`mt-2 bg-black/3 dark:bg-white/3 border border-black/5 dark:border-white/8 rounded-xl p-3 flex items-center justify-between relative z-10 group-hover:${accent.borderLight} transition-all`}>
                <span className="text-xs font-bold dark:text-white">{nextWorkout ? nextWorkout.title : 'Nenhum treino montado'}</span>
                <ChevronRight size={14} className="text-gr group-hover:text-gd transition-transform group-hover:translate-x-1" />
              </div>
            )
          },
          {
            id: 'supps', nav: ['saude', 'supplements'], icon: Pill, title: 'Suplementação',
            sub: `${suppsTaken} de ${suppsTotal} tomados hoje`,
            content: suppsTotal > 0 ? (
              <div className="flex gap-1 overflow-hidden mt-1 relative z-10">
                {supplementsToday.map((s: any, i: number) => (
                  <div key={i} className={cn("h-1.5 flex-1 rounded-full", s.taken ? accent.bgGrad : "bg-black/5 dark:bg-white/8")} />
                ))}
              </div>
            ) : (
              <div className="text-[10px] text-gr/50 font-bold uppercase mt-2 relative z-10">Nenhum suplemento adicionado</div>
            )
          }
        ].map((card, i) => (
          <motion.div 
            key={card.id}
            initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ delay: i * 0.05, duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => { playSound('UI'); setActiveTab(card.nav[0] as string); if (card.nav[1]) setSubTab(card.nav[1] as string); }}
            className={cn(glassCardClass, "relative overflow-hidden p-5 cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all flex flex-col justify-between group")}
          >
            <div className={`absolute top-0 left-0 right-0 h-0.5 ${accent.gradH} opacity-60`} />
            <CardGlow />
            <div className="flex items-start justify-between mb-4 relative z-10">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-2xl ${accent.iconBg} ${accent.text} flex items-center justify-center`}>
                  <card.icon size={24} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-dk dark:text-white">{card.title}</h3>
                  <p className="text-xs text-gr dark:text-white/60">{card.sub}</p>
                </div>
              </div>
            </div>
            {card.content}
          </motion.div>
        ))}

        {/* Rastreador de Sono */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ delay: 0.16, duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => { playSound('UI'); setActiveTab('sono'); }}
          className={cn(glassCardClass, "relative overflow-hidden p-5 cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all flex flex-col justify-between group")}
        >
          <div className={`absolute top-0 left-0 right-0 h-0.5 ${accent.gradH} opacity-60`} />
          <CardGlow />
          <div className="flex items-start justify-between mb-2 relative z-10">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-2xl ${accent.iconBg} ${accent.text} flex items-center justify-center`}>
                <Moon size={24} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-dk dark:text-white">Sono Recente</h3>
                <p className="text-xs text-gr dark:text-white/60">Noite Anterior</p>
              </div>
            </div>
          </div>
          {todayCheckin?.sleepHours ? (
            <div className={`mt-2 flex items-center justify-between p-3 bg-black/3 dark:bg-white/3 border border-black/5 dark:border-white/8 rounded-xl relative z-10 group-hover:${accent.borderLight} transition-all`}>
              <div className="text-lg font-black text-dk dark:text-white">{todayCheckin.sleepHours}h</div>
              <div className={`text-xs font-bold uppercase ${accent.text}`}>
                {['Péssima', 'Ruim', 'Regular', 'Boa', 'Ótima'][todayCheckin.sleepQuality ? todayCheckin.sleepQuality - 1 : 2]}
              </div>
            </div>
          ) : (
            <div className="mt-2 flex items-center justify-between p-3 bg-black/3 dark:bg-white/3 border border-black/5 dark:border-white/8 rounded-xl opacity-80 relative z-10">
              <span className="text-[10px] font-bold uppercase tracking-widest text-gr">Pendente</span>
              <ChevronRight size={14} className="text-gr" />
            </div>
          )}
        </motion.div>
      </section>

      {/* 5. Atalhos Diretos */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          { id: 'saude', subId: 'metrics', icon: Scale, title: 'Meu Peso', sub: `${state.weight} kg ${state.weightGoal ? `(Meta: ${state.weightGoal} kg)` : ''}` },
          { id: 'calendario', subId: null, icon: CalendarDays, title: 'Minha Agenda', sub: 'Acompanhe seu registro' },
          { id: 'compartilhar', subId: null, icon: Share2, title: 'Compartilhar', sub: 'Gere um card visual' }
        ].map((card, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ delay: idx * 0.05, duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => { playSound('UI'); setActiveTab(card.id); if (card.subId) setSubTab(card.subId); }}
            className={cn(glassCardClass, "relative overflow-hidden p-5 cursor-pointer hover:shadow-lg hover:-translate-y-1 transition-all flex items-center justify-between group min-h-[100px]")}
          >
            <div className={`absolute top-0 left-0 right-0 h-0.5 ${accent.gradH} opacity-40`} />
            <CardGlow />
            <div className="flex items-center gap-4 relative z-10">
              <div className={`w-12 h-12 rounded-2xl ${accent.iconBg} ${accent.text} flex items-center justify-center`}>
                <card.icon size={20} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-dk dark:text-white">{card.title}</h3>
                <p className="text-xs text-gr dark:text-white/60">{card.sub}</p>
              </div>
            </div>
            <ChevronRight size={18} className="text-gr group-hover:text-gd transition-transform group-hover:translate-x-1 relative z-10" />
          </motion.div>
        ))}
      </section>

      {/* 8. Timeline de Hábitos */}
      <section>
        <SectionHeader icon={Star} label="Hábitos de Hoje" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ delay: 0, duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => { playSound('UI'); setActiveTab('checklist'); }}
            className={cn(glassCardClass, 'relative overflow-hidden p-5 cursor-pointer hover:-translate-y-1 hover:shadow-lg transition-all group')}
          >
            <div className={`absolute top-0 left-0 right-0 h-1 ${accent.gradH} opacity-80`} />
            <div className={`absolute left-0 top-0 bottom-0 w-1 ${accent.bgGrad}`} />
            <CardGlow />
            <div className="relative z-10">
              {/* Header */}
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-2xl ${accent.iconBg} ${accent.text} flex items-center justify-center shrink-0`}>
                    <CheckCircle2 size={18} />
                  </div>
                  <div>
                    <div className={`text-[10px] font-black uppercase tracking-[2px] ${accent.text}`}>Rotina Diária</div>
                    <h3 className="text-base font-black text-dk dark:text-white">Linha do tempo de hábitos</h3>
                  </div>
                </div>
                <div className={cn(
                  'flex flex-col items-center justify-center w-14 h-14 rounded-2xl border transition-all',
                  todayPct === 100 ? `${accent.bgGrad} border-transparent shadow-lg shadow-gd/20` : `${accent.iconBg} ${accent.border}`
                )}>
                  <span className={cn('text-lg font-black leading-none', todayPct === 100 ? 'text-white' : accent.text)}>{todayPct}%</span>
                  <span className={cn('text-[8px] font-bold uppercase', todayPct === 100 ? 'text-white/70' : 'text-gr')}>feito</span>
                </div>
              </div>

              {/* Module rows */}
              <div className="space-y-3">
                {timelineModuleProgress.map((mod) => {
                  const done = mod.pct === 100;
                  return (
                    <div key={mod.id}>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <div className={cn(
                            'w-5 h-5 rounded-lg flex items-center justify-center shrink-0 text-[10px] font-black transition-all',
                            done ? `${accent.bgGrad} text-white` : 'bg-black/5 dark:bg-white/8 text-gr'
                          )}>
                            {done ? '✓' : mod.icon}
                          </div>
                          <span className={cn('text-xs font-bold transition-colors', done ? accent.text : 'text-dk dark:text-white')}>
                            {mod.title}
                          </span>
                        </div>
                        <span className={cn('text-[10px] font-black tabular-nums', done ? accent.text : 'text-gr/70')}>
                          {mod.done}/{mod.tasks.length}
                        </span>
                      </div>
                      <div className="h-2 bg-black/5 dark:bg-white/5 rounded-full overflow-hidden">
                        <motion.div
                          className={`h-full ${accent.gradH} rounded-full`}
                          initial={{ width: 0 }}
                          animate={{ width: `${mod.pct}%` }}
                          transition={{ duration: 0.9, ease: 'easeOut', delay: 0.1 }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer CTA */}
              <div className="mt-4 pt-4 border-t border-black/5 dark:border-white/5 flex items-center justify-between">
                <span className={cn('text-xs font-bold', todayPct === 100 ? accent.text : 'text-gr')}>
                  {todayPct === 100 ? '🎯 Rotina concluída!' : 'Ver rotina completa'}
                </span>
                <ChevronRight size={15} className="text-gr group-hover:text-gd group-hover:translate-x-1 transition-all" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ delay: 0.05, duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className={cn(glassCardClass, 'relative overflow-hidden p-5')}
          >
            <div className={`absolute top-0 left-0 right-0 h-0.5 ${accent.gradH} opacity-60`} />
            <div className="flex items-center gap-3 mb-4 relative z-10">
              <div className={`w-10 h-10 rounded-2xl ${accent.iconBg} ${accent.text} flex items-center justify-center`}>
                <Lightbulb size={20} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-dk dark:text-white">Dica do Dia</h3>
                <p className="text-xs text-gr">Sabedoria prática para hoje</p>
              </div>
            </div>
            <div className="space-y-3 relative z-10">
              {[
                { icon: <Droplets size={14} />, text: 'Beba água antes de cada refeição — ajuda na digestão e evita comer em excesso.', color: 'text-blue-500 bg-blue-500/10' },
                { icon: <Moon size={14} />, text: 'Durma e acorde no mesmo horário todos os dias para ter um sono mais regular.', color: 'text-gm bg-gm/10' },
                { icon: <Brain size={14} />, text: '5 minutos de respiração profunda por dia ajudam a reduzir o estresse e a ansiedade.', color: 'text-gd bg-gd/10' },
              ][currentDay % 3] && [
                { icon: <Droplets size={14} />, text: 'Beba água antes de cada refeição — ajuda na digestão e evita comer em excesso.', color: 'text-blue-500 bg-blue-500/10' },
                { icon: <Moon size={14} />, text: 'Durma e acorde no mesmo horário todos os dias para ter um sono mais regular.', color: 'text-gm bg-gm/10' },
                { icon: <Brain size={14} />, text: '5 minutos de respiração profunda por dia ajudam a reduzir o estresse e a ansiedade.', color: 'text-gd bg-gd/10' },
              ].map((tip, i) => (
                <div key={i} className={cn('flex gap-3 p-3 rounded-2xl border border-black/3 dark:border-white/5', tip.color.split(' ')[1])}>
                  <div className={cn('shrink-0 mt-0.5', tip.color.split(' ')[0])}>{tip.icon}</div>
                  <p className="text-[12px] text-dk dark:text-white leading-relaxed font-medium">{tip.text}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* 9. Notas de Atualização */}
      <section>
        <SectionHeader icon={RefreshCw} label="Notas de Atualização" />
        <motion.div
          initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ delay: 0, duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-6')}
        >
          <div className={`absolute top-0 left-0 right-0 h-0.5 ${accent.gradH} opacity-60`} />
          <div className="flex items-center justify-between mb-5 relative z-10">
            <div className="flex items-center gap-2">
              <Zap size={14} className={accent.text} />
              <span className="text-[10px] font-black uppercase tracking-widest text-gr">Últimas atualizações</span>
            </div>
            <button
              onClick={() => { playSound('UI'); setActiveTab('changelog'); }}
              className={`text-[10px] font-bold ${accent.text} flex items-center gap-1 hover:opacity-70 transition-opacity`}
            >
              Ver tudo <ChevronRight size={12} />
            </button>
          </div>
          <div className="space-y-3 relative z-10">
            {RECENT_UPDATES.map((u, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 6 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ delay: i * 0.04, duration: 0.24, ease: softOut }}
                className={`flex gap-3 p-3.5 bg-black/3 dark:bg-white/3 rounded-2xl border border-black/5 dark:border-white/8 hover:${accent.borderLight} transition-all`}
              >
                <div className={cn(
                  'w-8 h-8 rounded-xl flex items-center justify-center shrink-0',
                  u.type === 'feat' ? `${accent.iconBg} ${accent.text}` : u.type === 'fix' ? 'bg-red-50 text-red-500' : 'bg-purple-50 text-purple-500'
                )}>
                  {u.type === 'feat' ? <Sparkles size={14} /> : u.type === 'fix' ? <Zap size={14} /> : <RefreshCw size={14} />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[9px] font-black uppercase px-1.5 py-0.5 bg-cr dark:bg-white/5 text-gr rounded-full">{u.v}</span>
                    <span className={cn(
                      'text-[8px] font-black uppercase px-1.5 py-0.5 rounded-full',
                      u.type === 'feat' ? `${accent.bgGrad} text-white` : u.type === 'fix' ? 'bg-red-500 text-white' : 'bg-purple-500 text-white'
                    )}>{u.type === 'feat' ? 'Novo' : u.type === 'fix' ? 'Correção' : u.type === 'perf' ? 'Desempenho' : 'Visual'}</span>
                  </div>
                  <div className="text-[12px] font-bold text-dk dark:text-white">{u.t}</div>
                  <div className="text-[11px] text-gr leading-tight mt-0.5">{u.d}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
        className="w-full text-center mt-4 border-t border-black/5 dark:border-white/5 pt-8 max-w-lg lg:max-w-3xl mx-auto"
      >
        <Sparkles size={16} className={`${accent.text} mx-auto mb-2 opacity-30`} />
        <p className="font-serif text-[13px] italic text-gr flex-1 dark:text-white/40 leading-relaxed font-medium px-4">
           "{QUOTES[Math.min(currentDay - 1, 29)]}"
        </p>
      </motion.div>

    </div>
  );
});
