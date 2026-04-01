import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useAppContext, DayData } from '../context/AppContext';
import { LEVELS, QUOTES, MODULES, TOTAL_TASKS, MEAL_PLAN } from '../constants';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from '../components/CardGlow';
import { motion, AnimatePresence } from 'motion/react';
import { Calculator, Utensils, Calendar, Sparkles, CheckCircle2, Trophy, ArrowRight, BookOpen, Share2, Scale, Target, Plus, Bell, Heart, Dumbbell, ChevronRight, MessageSquare, X, Brain, Wind, User, AlertCircle, Edit3, Flame, Smile, Coffee, Apple, Moon, Zap, Soup } from 'lucide-react';
import { StrengthXPIcon, SerenityXPIcon, TotalXPIcon, LevelIcon } from '../components/Icons';
import Logo from '../assets/logo.svg?url';
import { useSoundContext } from '../context/SoundContext';
import { HomeCarousel } from '../components/HomeCarousel';
import { calculateWeeklySummary } from '../utils/summary';
import { CheckinGrid } from '../components/CheckinGrid';
import { useMediaQuery } from '../hooks/useMediaQuery';


export const Dashboard = React.memo(({ setActiveTab, setSubTab }: { setActiveTab: (id: string) => void, setSubTab: (tab: string | null) => void }) => {
  const { state, updateWeight, setWeightGoal, saveCheckin, setAppMode } = useAppContext();
  const { playSound } = useSoundContext();
  const { appMode } = state;
  const [showCalcs, setShowCalcs] = useState(false);
  const todayDate = new Date().toISOString().split('T')[0];
  const todayCheckin = state.dailyCheckins?.[todayDate];
  const hasCheckinToday = !!todayCheckin && Object.keys(todayCheckin).length > 0;
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>('default');
  const [showNotifCard, setShowNotifCard] = useState(true);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotifPermission(Notification.permission);
      
      // Monitor permission changes if supported
      if ('permissions' in navigator) {
        navigator.permissions.query({ name: 'notifications' as PermissionName }).then((status) => {
          status.onchange = () => {
            setNotifPermission(Notification.permission);
            if (Notification.permission === 'default') {
              setShowNotifCard(true);
            }
          };
        });
      }
    } else {
      setNotifPermission('unsupported');
    }
  }, []);

  const requestNotifPermission = React.useCallback(async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'denied') {
        setActiveTab('notificacoes-ajuda');
        return;
      }
      const permission = await Notification.requestPermission();
      setNotifPermission(permission);
    }
  }, [setActiveTab]);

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

  const overallCompleted = useMemo(() => (Object.values(state.days) as DayData[]).filter(d => d.completed).length, [state.days]);
  const overallPct = useMemo(() => Math.round((overallCompleted / daysInMonth) * 100), [overallCompleted, daysInMonth]);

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

  const weeklySummary = useMemo(() => calculateWeeklySummary(state, currentDay), [state, currentDay]);

  // BMI & TDEE Calculation
  const h = useMemo(() => state.height > 3 ? state.height / 100 : state.height, [state.height]);
  const bmi = useMemo(() => state.weight / Math.pow(h, 2), [state.weight, h]);
  const bmiCategory = useMemo(() => bmi < 18.5 ? 'Abaixo do peso' : bmi < 25 ? 'Peso normal' : bmi < 30 ? 'Sobrepeso' : 'Obesidade', [bmi]);

  // Basal Metabolic Rate (Mifflin-St Jeor)
  const bmr = useMemo(() => state.gender === 'male' 
    ? (10 * state.weight) + (6.25 * (h * 100)) - (5 * state.age) + 5
    : (10 * state.weight) + (6.25 * (h * 100)) - (5 * state.age) - 161, [state.gender, state.weight, h, state.age]);
  
  // TDEE (Sedentary factor 1.2)
  const tdee = useMemo(() => isNaN(bmr) ? 0 : Math.round(bmr * 1.2), [bmr]);

  const currentMealPlan = useMemo(() => MEAL_PLAN[(currentDay - 1) % 7], [currentDay]);

  // Reactive media query — re-renders when the viewport crosses the 1024px breakpoint
  // (e.g., tablet rotation or browser resize), unlike the static window.innerWidth check.
  const isMobile = useMediaQuery('(max-width: 1023px)');

  return (
    <div className="animate-fade-up w-full max-w-full overflow-x-hidden p-0.5 pb-28 md:pb-10">
      <div className="xl:grid xl:grid-cols-[1fr_360px] xl:gap-8 xl:items-start">
      {/* ===== LEFT COLUMN ===== */}
      <div className="space-y-4 sm:space-y-6">
      
      {/* Brand Header (Mobile Only) */}
      <div className="flex md:hidden items-center gap-1 mb-2 px-1">
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-10 h-10">
          <defs>
            <linearGradient id="logo-grad-dash" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--theme-gd)" />
              <stop offset="100%" stopColor="var(--theme-gm)" />
            </linearGradient>
          </defs>
          <path d="M20 2C10.06 2 2 10.06 2 20C2 29.94 10.06 38 20 38C29.94 38 38 29.94 38 20C38 10.06 29.94 2 20 2ZM20 34C12.28 34 6 27.72 6 20C6 12.28 12.28 6 20 6C27.72 6 34 12.28 34 20C34 27.72 27.72 34 20 34Z" fill="url(#logo-grad-dash)"/>
          <path d="M20 10C15 10 10 15 10 20C10 25 15 30 20 30C25 30 30 25 30 20C30 15 25 10 20 10ZM20 26C17.24 26 15 23.76 15 21C15 18.24 17.24 16 20 16C22.76 16 25 18.24 25 21C25 23.76 22.76 26 20 26Z" fill="url(#logo-grad-dash)"/>
          <path d="M20 10V30" stroke="url(#logo-grad-dash)" strokeWidth="2"/>
        </svg>
        <div className="flex flex-col items-start">
          <span className="text-[8px] font-black uppercase tracking-widest text-gd">BETA</span>
          <h1 className="text-2xl font-serif font-black text-dk dark:text-white tracking-tight">
            Fit<span className="bg-gradient-to-r from-gd to-gm bg-clip-text text-transparent">Routine</span>
          </h1>
        </div>
      </div>

      {/* Notification Alert Card (Web Only) */}
      <AnimatePresence>
        {notifPermission !== 'granted' && notifPermission !== 'unsupported' && showNotifCard && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: 'auto', marginBottom: 16 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            className={cn(
              glassCardClass,
              "p-3 sm:p-4 flex items-center justify-between gap-3 sm:gap-4 relative overflow-hidden group cursor-pointer",
              notifPermission === 'denied' 
                ? "bg-red-50/60 dark:bg-red-900/10 border-red-100 dark:border-red-800" 
                : "bg-blue-50/60 dark:bg-blue-900/20 border-blue-100 dark:border-blue-800"
            )}
            onClick={() => {
              if (notifPermission === 'denied') {
                setActiveTab('notificacoes-ajuda');
              } else {
                requestNotifPermission();
              }
            }}
          >
            <div className="flex items-center gap-2 sm:gap-3">
              <div className={cn(
                "w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0",
                notifPermission === 'denied' ? "bg-red-500/10 text-red-500" : "bg-blue-500/10 text-blue-500"
              )}>
                <Bell size={16} className={notifPermission === 'default' ? "animate-bounce" : ""} />
              </div>
              <div className="flex-1">
                <h4 className="text-xs sm:text-sm font-bold text-dk">
                  {notifPermission === 'denied' ? 'Notificações Bloqueadas' : 'Ative as Notificações'}
                </h4>
                <p className="text-[10px] sm:text-xs text-gr leading-tight">
                  {notifPermission === 'denied' 
                    ? <><span className="sm:hidden">Notificações bloqueadas. Clique para ver instruções.</span><span className="hidden sm:inline">Notificações bloqueadas. Clique aqui para ver as instruções de como ativá-las.</span></>
                    : <><span className="sm:hidden">Receba lembretes de treinos.</span><span className="hidden sm:inline">Receba lembretes de hidratação e treinos diretamente no seu navegador.</span></>}
                </p>
              </div>
              <ChevronRight size={16} className={cn("shrink-0 transition-transform group-hover:translate-x-1", notifPermission === 'denied' ? "text-red-400" : "text-blue-400")} />
            </div>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setShowNotifCard(false);
              }}
              className={cn(
                "p-1 sm:p-2 rounded-full text-gr hover:text-dk transition-colors",
                notifPermission === 'denied' ? "hover:bg-red-100 dark:hover:bg-red-800/40" : "hover:bg-blue-100 dark:hover:bg-blue-800/40"
              )}
            >
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pending Profile Card */}
      {(!state.dob || !state.height || !state.weight) && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
          className={cn(
            glassCardClass,
            "p-3 sm:p-4 flex items-center justify-between gap-3 sm:gap-4 relative overflow-hidden group cursor-pointer",
            "bg-orange-50/60 dark:bg-orange-900/10 border-orange-100 dark:border-orange-800"
          )}
          onClick={() => {
            playSound('UI');
            setActiveTab('perfil');
          }}
        >
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 bg-orange-500/10 text-orange-500">
              <AlertCircle size={16} className="animate-pulse" />
            </div>
            <div className="flex-1">
              <h4 className="text-xs sm:text-sm font-bold text-dk">
                Complete seu Cadastro
              </h4>
              <p className="text-[10px] sm:text-xs text-gr leading-tight">
                Faltam algumas informações no seu perfil. Clique aqui para preencher e personalizar sua experiência.
              </p>
            </div>
            <ChevronRight size={16} className="text-orange-500 shrink-0 transition-transform group-hover:translate-x-1" />
          </div>
        </motion.div>
      )}

      {/* Carousel */}
      <HomeCarousel setActiveTab={setActiveTab} />

      {/* Quote Card - mobile/tablet only; desktop shows in right sidebar */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.15, delay: 0.1 }}
        className={cn(
          glassCardClass,
          "xl:hidden p-5 sm:p-6 border-l-4 border-gd dark:border-gl flex flex-col justify-center"
        )}
      >
        <CardGlow />
        <div className={cn("absolute font-serif text-[70px] sm:text-[90px] text-gl -top-2 sm:-top-3 left-2 sm:left-3.5 leading-none opacity-20 select-none")}>"“</div>
        <div className="font-serif text-[13px] sm:text-[15px] italic text-dk leading-relaxed relative z-10">
          {QUOTES[Math.min(currentDay - 1, 29)]}
        </div>
        <div className="text-[9px] sm:text-[10px] font-bold text-gd mt-3 sm:mt-4 tracking-[1px] uppercase">
          — Inspiração Diária
        </div>
      </motion.div>


      {/* Main Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-6 lg:grid-cols-5 gap-3 sm:gap-4">
        {[
          { 
            label: 'Streak Atual', 
            val: streak, 
            sub: 'DIAS', 
            icon: <Flame size={24} className="text-gd" />,
            tab: 'calendario',
            colSpan: 'md:col-span-2 xl:col-span-1'
          },
          ...(appMode === 'physical' ? [{ 
            label: 'XP de Força', 
            val: state.xpPhysical || 0, 
            sub: 'XP', 
            icon: <StrengthXPIcon />,
            tab: 'xp',
            colSpan: 'md:col-span-2 xl:col-span-1'
          }] : [{ 
            label: 'XP de Paz', 
            val: state.xpMental || 0, 
            sub: 'XP', 
            icon: <SerenityXPIcon />,
            tab: 'xp',
            colSpan: 'md:col-span-2 xl:col-span-1'
          }]),
          { 
            label: 'XP Total', 
            val: state.xp || 0, 
            sub: 'XP', 
            icon: <TotalXPIcon />,
            tab: 'xp',
            colSpan: 'md:col-span-2 xl:col-span-1'
          },
          { 
            label: 'Nível', 
            val: lv.name, 
            icon: lv.icon,
            pct: xpPct, 
            tab: 'xp',
            isLevel: true,
            colSpan: 'md:col-span-3 xl:col-span-1'
          },
          { 
            label: 'Progresso Hoje', 
            val: `${todayPct}%`, 
            sub: 'CONCLUÍDO', 
            icon: <CheckCircle2 size={24} className="text-gd" />,
            tab: appMode === 'physical' ? 'checklist' : 'diario',
            pct: todayPct,
            colSpan: 'col-span-2 sm:col-span-1 md:col-span-3 xl:col-span-1'
          }
        ].map((s: any, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.15, delay: 0.05 + (i * 0.03), ease: 'easeOut' }}
            style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }}
            onClick={() => {
              playSound('UI');
              setActiveTab(s.tab);
            }}
            className={cn(
              glassCardClass,
              "p-4 sm:p-5 relative cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-gd/10 group overflow-hidden",
              s.colSpan
            )}
          >
            <CardGlow />
            <div className={cn("text-[8px] sm:text-[10px] font-bold tracking-[1px] sm:tracking-[2px] uppercase mb-2 leading-tight text-center transition-colors", s.isLevel ? "text-gd" : "text-gm")}>{s.label}</div>
            <div className={cn("flex flex-col items-center justify-center gap-1 sm:gap-2 min-h-[60px]")}>
              {s.icon ? (
                <div className="flex flex-col items-center relative">
                  <span className={cn("text-xl sm:text-2xl transition-transform group-hover:scale-110 duration-300", (s.isLevel || s.label.includes('XP')) && "text-gd")}>{s.icon}</span>
                </div>
              ) : (
                <div className={cn("w-6 sm:w-8", (s.label === 'Progresso Hoje') && "hidden")} />
              )}
              <div className={cn(
                "font-serif font-black text-dk leading-none break-words text-center transition-all",
                (s.label === 'Nível' || s.label.includes('XP')) ? "text-lg sm:text-xl text-gd" : (s.label === 'Streak Atual' || s.label === 'Sono' ? "text-3xl sm:text-4xl" : "text-2xl sm:text-3xl")
              )}>
                {s.val}
              </div>
              {s.sub && <div className="text-[10px] sm:text-[12px] text-gr font-bold uppercase">{s.sub}</div>}
              {s.isLevel && (
                <div className="text-[8px] text-gr font-bold mt-1">
                  {xpNeed - xpIn} XP para {lN.name}
                </div>
              )}
            </div>
            {s.pct !== undefined && (
              <div className="h-1 sm:h-1.5 bg-black/5 dark:bg-white/10 rounded-full overflow-hidden mt-2.5 sm:mt-3">
                <div className={cn("h-full rounded-full transition-all duration-1000", (s.isLevel || s.label === 'Progresso Hoje') ? "bg-gd" : "bg-gradient-to-r from-gd to-gm")} style={{ width: `${s.pct}%` }} />
              </div>
            )}
            <div
              className={cn("absolute right-2 top-2 w-8 h-8 flex items-center justify-center rounded-full transition-all text-gr group-hover:text-gd group-hover:translate-x-0.5")}
            >
              <ChevronRight size={18} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Feature Cards Grid (Desktop Optimized) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-4 sm:gap-6">
        {/* Dynamic Card: Onboarding vs Progresso Geral */}
        {currentDay <= 7 ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15, delay: 0.1 }}
            onClick={() => {
              playSound('UI');
              setActiveTab('sobre');
            }}
            className={cn(
              glassCardClass,
              "p-6 sm:p-7 flex flex-col xl:flex-row items-center xl:justify-between gap-6 bg-gradient-to-r from-gd/10 to-gm/10 border-gd/20 cursor-pointer hover:bg-gd/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-gd/10",
              "md:min-h-[220px] xl:min-h-[160px]"
            )}
          >
            <CardGlow />
            <div className="flex flex-col items-center xl:flex-row xl:items-center gap-4 w-full text-center xl:text-left">
              <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 bg-gd text-white shadow-lg mb-2 xl:mb-0")}>
                <Sparkles size={28} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg sm:text-xl font-bold text-dk mb-1">O que é FitRoutine?</h3>
                <p className="text-sm text-gr max-w-[300px] xl:max-w-none">Seu guia completo para uma vida mais saudável, equilibrando corpo e mente.</p>
              </div>
            </div>
            <button 
              className={cn("w-full sm:w-auto px-4 py-2 sm:px-5 sm:py-3 text-white rounded-xl font-bold shadow-md transition-all flex items-center justify-center gap-2 text-xs sm:text-sm", "bg-gd hover:bg-gm")}
            >
              <BookOpen size={16} /> Saiba Mais
            </button>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.15, delay: 0.1 }}
            onClick={() => {
              playSound('UI');
              setActiveTab('xp');
            }}
            className={cn(
              glassCardClass,
              "p-6 sm:p-7 flex flex-col xl:flex-row items-center xl:justify-between gap-6 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-gd/10",
              "md:min-h-[220px] xl:min-h-[160px]"
            )}
          >
            <CardGlow />
            <div className="flex flex-col items-center xl:flex-row xl:items-center gap-4 w-full text-center xl:text-left">
              <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center shrink-0", "bg-gp text-gd shadow-sm mb-2 xl:mb-0")}>
                <Trophy size={28} />
              </div>
              <div className="flex-1">
                <h3 className="text-lg sm:text-xl font-bold text-dk mb-1">{appMode === 'physical' ? 'Acompanhe seu Progresso' : 'Sua Jornada de Paz'}</h3>
                <p className="text-sm text-gr max-w-[300px] xl:max-w-none">{appMode === 'physical' ? 'Veja sua evolução completa ao longo do tempo.' : 'Visualize seu crescimento mental e emocional.'}</p>
              </div>
            </div>
            <button 
              className={cn("w-full sm:w-auto px-4 py-2 sm:px-5 sm:py-3 text-white rounded-xl font-bold shadow-md transition-all flex items-center justify-center gap-2 text-xs sm:text-sm", "bg-gd hover:bg-gm")}
            >
              <Trophy size={16} /> Ver Progresso
            </button>
          </motion.div>
        )}

        {/* Share Progress Card */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          transition={{ duration: 0.15, delay: 0.1 }}
          onClick={() => {
            playSound('UI');
            setActiveTab('compartilhar');
          }}
          className={cn(
            glassCardClass,
            "p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-4 sm:gap-6 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-gd/10 w-full h-full",
            "md:min-h-[100px]"
          )}
        >
          <CardGlow />
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <div className={cn("w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0", "bg-gp text-gd")}>
              <Share2 size={20} className="sm:hidden" />
              <Share2 size={24} className="hidden sm:block" />
            </div>
            <div className="flex-1">
              <h3 className="text-sm sm:text-base font-bold text-dk">{appMode === 'physical' ? 'Compartilhe sua Evolução' : 'Espalhe Positividade'}</h3>
              <p className="text-[10px] sm:text-xs text-gr">{appMode === 'physical' ? 'Mostre seu progresso e inspire outras pessoas!' : 'Compartilhe sua jornada de autoconhecimento.'}</p>
            </div>
            <ChevronRight size={20} className="text-gd sm:hidden" />
          </div>
        </motion.div>
      </div>

      {/* Weight Goal & Progress Widget - mobile/tablet only */}
      <div className="xl:hidden">
      {appMode === 'physical' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => {
              playSound('UI');
              setActiveTab('saude');
              setSubTab('metrics');
            }}
            className={cn(glassCardClass, "p-5 md:p-6 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-all md:min-h-[180px] flex flex-col justify-between")}
          >
            <CardGlow />
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <Scale size={18} className="text-gd" />
                <h3 className="text-xs font-bold tracking-[2px] uppercase text-gm">Meta de Peso</h3>
              </div>
              <button 
                onClick={() => { playSound('UI'); setActiveTab('saude'); setSubTab('metrics'); }}
                className="text-[10px] font-bold text-gd hover:underline flex items-center gap-1"
              >
                <Target size={12} /> Definir Meta
              </button>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <div className="text-[10px] font-bold text-gr uppercase mb-1">Peso Atual</div>
                <div className="text-3xl font-serif font-black text-dk">{state.weight} <span className="text-sm font-normal text-gr">kg</span></div>
              </div>
              <div className="w-px h-10 bg-gl/10" />
              <div className="flex-1 text-right">
                <div className="text-[10px] font-bold text-gr uppercase mb-1">Meta</div>
                <div className="text-3xl font-serif font-black text-gd">{state.weightGoal || '--'} <span className="text-sm font-normal text-gr">kg</span></div>
              </div>
            </div>

            {state.weightGoal ? (
              <div className="mt-6">
                <div className="flex justify-between text-[10px] font-bold mb-2">
                  <span className="text-gr uppercase">Progresso</span>
                  <span className="text-gd">{Math.abs(state.weight - state.weightGoal).toFixed(1)} kg para o objetivo</span>
                </div>
                <div className="h-2 bg-black/5 dark:bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-gd to-gm transition-all duration-1000" 
                    style={{ 
                      width: `${Math.max(5, Math.min(100, 100 - (Math.abs(state.weight - state.weightGoal) / 10) * 100))}%` 
                    }} 
                  />
                </div>
              </div>
            ) : (
              <p className="mt-4 text-[10px] text-gr text-center italic">Defina uma meta para acompanhar seu progresso.</p>
            )}
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => {
              playSound('UI');
              setActiveTab('calendario');
              setTimeout(() => {
                const element = document.getElementById('checkin-card');
                if (element) {
                  element.scrollIntoView({ behavior: 'smooth' });
                }
              }, 100);
            }}
            className={cn(glassCardClass, "p-5 md:p-6 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-all md:min-h-[180px] flex flex-col justify-between")}
          >
            <CardGlow />
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={18} className="text-gd" />
                <h3 className="text-xs font-bold tracking-[2px] uppercase text-gm">Check-in Diário</h3>
              </div>
              <div className="text-[10px] font-bold text-gr uppercase">{new Date().toLocaleDateString('pt-BR')}</div>
            </div>

            <div className="flex flex-col items-center justify-center py-4 space-y-4">
              <p className="text-xs text-gr text-center">
                {hasCheckinToday 
                  ? "Seu check-in de hoje já foi realizado. Deseja revisar ou alterar algo?" 
                  : "Registre seu progresso de hoje para manter a constância!"}
              </p>
              <button 
                className="px-6 py-2.5 bg-gd text-white text-xs font-bold rounded-xl shadow-md hover:bg-gm transition-all flex items-center gap-2"
              >
                {hasCheckinToday ? <Edit3 size={16} /> : <Plus size={16} />}
                {hasCheckinToday ? 'Editar Check-in' : 'Fazer Check-in'}
              </button>
            </div>
          </motion.div>
        </div>
      ) : (
        /* Mental Widgets */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => {
              playSound('UI');
              setActiveTab('diario');
            }}
            className={cn(glassCardClass, "p-5 md:p-6 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-all md:min-h-[180px] flex flex-col justify-between")}
          >
            <CardGlow />
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <Brain size={18} className="text-gd" />
                <h3 className="text-xs font-bold tracking-[2px] uppercase text-gm">Estado Mental</h3>
              </div>
              <button 
                className="text-[10px] font-bold text-gd hover:underline flex items-center gap-1"
              >
                <Plus size={12} /> Novo Registro
              </button>
            </div>

            <div className="flex flex-col items-center justify-center py-4 space-y-4">
              <p className="text-xs text-gr text-center">Como foi seu dia hoje? Registre seus pensamentos.</p>
              <button 
                className="px-6 py-2.5 bg-gd text-white text-xs font-bold rounded-xl shadow-md hover:bg-gm transition-all flex items-center gap-2"
              >
                <BookOpen size={16} /> Escrever no Diário
              </button>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => {
              playSound('UI');
              setActiveTab('meditacao');
            }}
            className={cn(glassCardClass, "p-6 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-all")}
          >
            <CardGlow />
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <Sparkles size={18} className="text-gd" />
                <h3 className="text-xs font-bold tracking-[2px] uppercase text-gm">Meditação</h3>
              </div>
              <div className="text-[10px] font-bold text-gr uppercase">Sessão Sugerida</div>
            </div>

            <div className="flex flex-col items-center justify-center py-4 space-y-4">
              <p className="text-xs text-gr text-center">Reserve 5 minutos para respirar e se reconectar.</p>
              <button 
                className="px-6 py-2.5 bg-gd text-white text-xs font-bold rounded-xl shadow-md hover:bg-gm transition-all flex items-center gap-2"
              >
                <Sparkles size={16} /> Iniciar Meditação
              </button>
            </div>
          </motion.div>
        </div>
      )}
      
      {/* Sleep Tracker Card - Mobile/Tablet */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onClick={() => {
          playSound('UI');
          setActiveTab('sono');
        }}
        className={cn(glassCardClass, "p-5 md:p-6 mt-6 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-all flex flex-col justify-between")}
      >
        <CardGlow />
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <Moon size={18} className="text-gd" />
            <h3 className="text-xs font-bold tracking-[2px] uppercase text-gm">Rastreador de Sono</h3>
          </div>
          <button className="text-[10px] font-bold text-gd hover:underline flex items-center gap-1">
            <Plus size={12} /> {todayCheckin?.sleepHours ? 'Editar' : 'Registrar'}
          </button>
        </div>

        <div className="flex items-center justify-between gap-4">
            {todayCheckin?.sleepHours ? (
              <>
                  <div className="flex-1">
                    <div className="text-[10px] font-bold text-gr uppercase mb-1">Horas Dormidas</div>
                    <div className="text-3xl font-serif font-black text-dk">{todayCheckin.sleepHours} <span className="text-sm font-normal text-gr">h</span></div>
                  </div>
                  <div className="w-px h-10 bg-gl/10" />
                  <div className="flex-1 text-right">
                    <div className="text-[10px] font-bold text-gr uppercase mb-1">Qualidade</div>
                    <div className="text-3xl font-serif font-black text-gd">{['💤', '🥱', '😐', '🙂', '🤩'][todayCheckin.sleepQuality ? todayCheckin.sleepQuality - 1 : 2]}</div>
                  </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-2 w-full space-y-4">
                <p className="text-xs text-gr text-center">Como foi sua noite? Registre suas horas de sono.</p>
                <button className="px-6 py-2.5 bg-gd text-white text-xs font-bold rounded-xl shadow-md hover:bg-gm transition-all flex items-center gap-2">
                  <Moon size={16} /> Registrar Sono
                </button>
              </div>
            )}
        </div>
      </motion.div>

      </div> {/* end lg:hidden weight/mental */}

      {/* Desafios & Timeline - mobile/tablet only */}
      <div className="xl:hidden grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* Desafios Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15, delay: 0.1 }}
          onClick={() => {
            if (appMode === 'physical') {
              setActiveTab('treinos');
              setSubTab(null);
              setTimeout(() => {
                const element = document.getElementById('desafios-section');
                if (element) {
                  element.scrollIntoView({ behavior: 'smooth' });
                }
              }, 100);
            } else {
              setActiveTab('mental');
            }
          }}
          className={cn(
            glassCardClass,
            "p-6 sm:p-8 flex flex-col items-center justify-between gap-6 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-all md:min-h-[220px]"
          )}
        >
          <CardGlow />
          <div className="flex flex-col items-center text-center gap-4 w-full">
            <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center shrink-0", "bg-gp text-gd shadow-sm")}>
              <Target size={28} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg sm:text-xl font-bold text-dk">{appMode === 'physical' ? 'Participe de Desafios' : 'Desafios de Mindfulness'}</h3>
              <p className="text-sm text-gr max-w-[340px]">{appMode === 'physical' ? 'Complete desafios e evolua mais rápido.' : 'Pratique a presença plena diariamente.'}</p>
            </div>
          </div>
          <button 
            className={cn("w-full sm:w-auto px-5 py-3 text-white rounded-xl font-bold shadow-md transition-all flex items-center justify-center gap-2 text-sm", "bg-gd hover:bg-gm")}
          >
            <Target size={16} /> {appMode === 'physical' ? 'Ver Desafios' : 'Começar Agora'}
          </button>
        </motion.div>

        {/* Timeline Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.15, delay: 0.1 }}
          onClick={() => {
            playSound('UI');
            setActiveTab('calendario');
          }}
          className={cn(glassCardClass, "p-6 sm:p-8 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-all group md:min-h-[220px] flex flex-col justify-center")}
        >
          <CardGlow />
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              <Calendar size={18} className="text-gd" />
              <h3 className={cn("text-xs font-bold tracking-[2px] uppercase", "text-gm")}>Timeline & Dicas</h3>
            </div>
            <ChevronRight size={18} className="text-gr group-hover:text-gd group-hover:translate-x-1 transition-all" />
          </div>
          <div className={cn("space-y-6 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5", "before:bg-gl/20")}>
            <div className="relative pl-8">
              <div className={cn("absolute left-0 top-1 w-6 h-6 rounded-full flex items-center justify-center border-4 border-white dark:border-cd z-10", "bg-gd")}>
                <CheckCircle2 size={12} className="text-white" />
              </div>
              <div className={cn("text-xs font-bold mb-1", "text-gd")}>MANHÃ</div>
              <p className="text-sm text-dk font-medium break-words">{appMode === 'physical' ? 'Comece o dia com 500ml de água morna com limão para despertar o metabolismo.' : 'Comece o dia com 3 respirações profundas.'}</p>
            </div>
            <div className="relative pl-8">
              <div className={cn("absolute left-0 top-1 w-6 h-6 rounded-full flex items-center justify-center border-4 border-white dark:border-cd z-10", "bg-gm")}>
                <Utensils size={12} className="text-white" />
              </div>
              <div className={cn("text-xs font-bold mb-1", "text-gm")}>{appMode === 'physical' ? 'TREINO' : 'DIÁRIO'}</div>
              <p className="text-sm text-dk font-medium break-words">{appMode === 'physical' ? `Sugestão: ${currentMealPlan.meals[2].name} no almoço.` : 'Dedique 5 minutos para observar seus pensamentos sem julgamento.'}</p>
            </div>
            <div className="relative pl-8">
              <div className={cn("absolute left-0 top-1 w-6 h-6 rounded-full flex items-center justify-center border-4 border-white dark:border-cd z-10", "bg-gl")}>
                <Sparkles size={12} className={appMode === 'physical' ? "text-dk" : "text-white"} />
              </div>
              <div className={cn("text-xs font-bold mb-1", "text-gl")}>NOITE</div>
              <p className="text-sm text-dk font-medium break-words">{appMode === 'physical' ? 'Prepare seu ambiente para um sono de qualidade.' : 'Escreva 3 coisas pelas quais você é grato hoje.'}</p>
            </div>
          </div>
        </motion.div>
      </div> {/* end lg:hidden desafios+timeline */}

      {/* Desafios Card - Desktop Only (left col) */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.15, delay: 0.1 }}
        onClick={() => {
          if (appMode === 'physical') {
            setActiveTab('treinos');
            setSubTab(null);
            setTimeout(() => {
              const element = document.getElementById('desafios-section');
              if (element) element.scrollIntoView({ behavior: 'smooth' });
            }, 100);
          } else {
            setActiveTab('mental');
          }
        }}
        className={cn(
          glassCardClass,
          "hidden xl:flex p-5 sm:p-6 flex-col sm:flex-row items-center sm:justify-between gap-4 sm:gap-6 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-gd/10"
        )}
      >
        <CardGlow />
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div className={cn("w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0", "bg-gp text-gd")}>
            <Target size={20} className="sm:hidden" />
            <Target size={24} className="hidden sm:block" />
          </div>
          <div className="flex-1">
            <h3 className="text-base sm:text-lg font-bold text-dk">{appMode === 'physical' ? 'Participe de Desafios' : 'Desafios de Mindfulness'}</h3>
            <p className="text-xs sm:text-sm text-gr">{appMode === 'physical' ? 'Complete desafios e evolua mais rápido.' : 'Pratique a presença plena diariamente.'}</p>
          </div>
          <ChevronRight size={20} className="text-gd sm:hidden" />
        </div>
        <button className={cn("w-full sm:w-auto px-5 py-3 text-white rounded-xl font-bold shadow-md transition-all flex items-center justify-center gap-2 text-sm", "bg-gd hover:bg-gm")}>
          <Target size={16} /> {appMode === 'physical' ? 'Ver Desafios' : 'Começar Agora'}
        </button>
      </motion.div>

      {/* Calculator & Diet - mobile/tablet only */}
      <div className="xl:hidden grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          transition={{ duration: 0.15, delay: 0.1 }}
          onClick={(e) => {
            // Only redirect if not clicking the toggle button
            if (!(e.target as HTMLElement).closest('button')) {
              playSound('UI');
              setActiveTab(appMode === 'physical' ? 'saude' : 'calendario');
            }
          }}
          className={cn(glassCardClass, "p-6 sm:p-8 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-all group md:min-h-[380px] flex flex-col justify-between")}
        >
          <CardGlow />
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              <Calculator size={18} className="text-gd" />
              <h3 className={cn("text-xs font-bold tracking-[2px] uppercase", "text-gm")}>{appMode === 'physical' ? 'Calculadora de Calorias' : 'Monitor de Saúde'}</h3>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  playSound('UI');
                  setShowCalcs(!showCalcs);
                }}
                className={cn("text-[10px] font-bold hover:underline", "text-gd")}
              >
                {showCalcs ? 'Ver Resumo' : 'Ver Detalhes'}
              </button>
              <ChevronRight size={16} className="text-gr group-hover:text-gd group-hover:translate-x-1 transition-all" />
            </div>
          </div>

          <div className="space-y-4 flex-1 flex flex-col justify-center">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className={cn("p-4 rounded-xl border", "bg-cr border-gl/5")}>
                <div className="text-[10px] font-bold text-gr uppercase mb-0.5">{appMode === 'physical' ? 'IMC' : 'HUMOR MÉDIO'}</div>
                <div className="text-2xl font-serif font-black text-dk">{appMode === 'physical' ? bmi.toFixed(1) : <Smile size={28} className="text-gd" />}</div>
                <div className={cn("text-[10px] font-bold mt-0.5 truncate", "text-gd")}>{appMode === 'physical' ? bmiCategory : 'Estável'}</div>
              </div>
              <div className={cn("p-4 rounded-xl border", "bg-cr border-gl/5")}>
                <div className="text-[10px] font-bold text-gr uppercase mb-0.5">{appMode === 'physical' ? 'Gasto (TDEE)' : 'STRESS'}</div>
                <div className="text-2xl font-serif font-black text-dk">{appMode === 'physical' ? tdee : 'Baixo'}</div>
                <div className={cn("text-[10px] font-bold mt-0.5", "text-gm")}>{appMode === 'physical' ? 'kcal/dia' : 'Nível 2/5'}</div>
              </div>
            </div>
            <div className="text-[11px] sm:text-xs text-gr leading-relaxed">
              {appMode === 'physical' 
                ? 'O IMC avalia seu peso em relação à altura. O TDEE estima seu gasto calórico diário total.' 
                : 'Acompanhe como seu humor e níveis de stress variam ao longo da semana.'}
            </div>

            {showCalcs && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className={cn("pt-4 border-t space-y-3", "border-gl/10")}
              >
                {appMode === 'physical' ? (
                  <>
                    <div className="flex justify-between text-xs">
                      <span className="text-gr">Taxa Metabólica Basal (TMB):</span>
                      <span className="font-bold text-dk">{isNaN(bmr) ? 'Nada' : `${Math.round(bmr)} kcal`}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gr">Meta para Perda de Peso:</span>
                      <span className="font-bold text-gd">{tdee - 500} kcal</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gr">Meta para Ganho de Massa:</span>
                      <span className="font-bold text-gm">{tdee + 300} kcal</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex justify-between text-xs">
                      <span className="text-gr">Qualidade do Sono:</span>
                      <span className="font-bold text-dk">85%</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gr">Foco Médio:</span>
                      <span className="font-bold text-gd">Alto</span>
                    </div>
                  </>
                )}
              </motion.div>
            )}
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.15, delay: 0.1 }}
          onClick={(e) => {
            if (!(e.target as HTMLElement).closest('button')) {
              playSound('UI');
              setActiveTab(appMode === 'physical' ? 'refeicoes' : 'meditacao');
            }
          }}
          className={cn(glassCardClass, "p-6 sm:p-8 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-all group md:min-h-[380px] flex flex-col justify-between")}
        >
          <CardGlow />
          {appMode === 'physical' ? (
            <>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                  <Utensils size={18} className="text-gd" />
                  <h3 className={cn("text-xs font-bold tracking-[2px] uppercase", "text-gm")}>Sugestões de Dieta</h3>
                </div>
                <ChevronRight size={18} className="text-gr group-hover:text-gd group-hover:translate-x-1 transition-all" />
              </div>
              <div className="space-y-4">
                <div className={cn("flex items-center gap-4 p-3 rounded-xl border", "bg-cr border-gl/5")}>
                  <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center shrink-0", "bg-gd/10 text-gd")}>
                    <Sparkles size={20} />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-gr uppercase">Foco de Hoje</div>
                    <div className="text-sm font-bold text-dk">{currentMealPlan.day}: {currentMealPlan.meals[0].name}</div>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {currentMealPlan.meals.slice(0, 3).map((meal, i) => {
                    const icons: Record<string, React.ReactNode> = {
                      'Café da Manhã': <Coffee size={18} />,
                      'Almoço': <Soup size={18} />,
                      'Lanche': <Apple size={18} />,
                      'Jantar': <Moon size={18} />,
                      'Pós-Treino': <Dumbbell size={18} />,
                      'Pré-Treino': <Zap size={18} />
                    };
                    return (
                      <div key={i} className={cn("flex flex-col justify-between p-3 rounded-xl border transition-all group h-full", "bg-cr border-gl/5 hover:border-gd/20")}>
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-8 h-8 rounded-lg bg-white dark:bg-white/10 flex items-center justify-center text-gd shadow-sm">
                            {icons[meal.type] || <Utensils size={18} />}
                          </div>
                          <div>
                            <div className="text-[10px] font-bold text-gr uppercase">{meal.type}</div>
                            <div className={cn("text-sm font-bold text-dk transition-colors line-clamp-1", "group-hover:text-gd")}>{meal.name}</div>
                          </div>
                        </div>
                        <div className={cn("flex justify-between items-end border-t pt-2", "border-gl/5")}>
                          <div className="text-[9px] font-bold text-gr uppercase">XP Paz</div>
                          <div className="text-right">
                            <span className={cn("text-xs font-bold", "text-gm")}>{meal.kcal}</span>
                            <span className="text-[8px] font-bold text-gr uppercase ml-0.5">kcal</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <button 
                  onClick={() => {
                    playSound('UI');
                    setActiveTab('refeicoes');
                  }}
                  className={cn("w-full py-3 text-xs font-bold rounded-xl border transition-all flex items-center justify-center gap-2", "bg-cr text-gd border-gd/20 hover:bg-gd hover:text-white")}
                >
                  Ver Cardápio Completo <ArrowRight size={14} />
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 mb-6">
                <Sparkles size={18} className="text-gd" />
                <h3 className={cn("text-xs font-bold tracking-[2px] uppercase", "text-gm")}>Sabedoria do Dia</h3>
              </div>
              <div className="space-y-4">
                <div className={cn("flex items-center gap-4 p-3 rounded-xl border", "bg-cr border-gl/5")}>
                  <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center shrink-0", "bg-gd/10 text-gd")}>
                    <Brain size={20} />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-gr uppercase">Insight Sugerido</div>
                    <div className="text-sm font-bold text-dk">Pensamentos Positivos</div>
                  </div>
                </div>
                <div className="p-4 bg-gp rounded-2xl border border-gl/20 italic text-xs text-gd leading-relaxed">
                  "A paz vem de dentro. Não a procure à sua volta. Explore seus Pensamentos Positivos para mais reflexões hoje."
                </div>
                <button 
                  onClick={() => {
                    playSound('UI');
                    setActiveTab('mental');
                  }}
                  className={cn("w-full py-3 text-xs font-bold rounded-xl border transition-all flex items-center justify-center gap-2", "bg-cr text-gd border-gd/20 hover:bg-gd hover:text-white")}
                >
                  Abrir Panorama Mental <ArrowRight size={14} />
                </button>
              </div>
            </>
          )}
        </motion.div>
      </div>

      {/* Refeições Card - Physical Only */}
      {appMode === 'physical' && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15, delay: 0.1 }}
          className={cn(
            glassCardClass,
            "p-5 sm:p-6 flex flex-col sm:flex-row items-center sm:justify-between gap-4 sm:gap-6"
          )}
        >
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <div className={cn("w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0", "bg-gp text-gd")}>
              <Utensils size={20} className="sm:hidden" />
              <Utensils size={24} className="hidden sm:block" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-dk">Plano de Refeições</h3>
              <p className="text-xs sm:text-sm text-gr">Organize e acompanhe sua alimentação.</p>
            </div>
          </div>
          <button 
            onClick={() => setActiveTab('refeicoes')}
            className={cn("w-full sm:w-auto px-5 py-3 text-white rounded-xl font-bold shadow-md transition-all flex items-center justify-center gap-2 text-sm", "bg-gd hover:bg-gm")}
          >
            <Utensils size={16} /> Ver Refeições
          </button>
        </motion.div>
      )}


      {/* Changelog Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.15, delay: 0.1 }}
        className={cn(
          glassCardClass,
          "p-5 sm:p-6 flex flex-col sm:flex-row items-center sm:justify-between gap-4 sm:gap-6 mb-4"
        )}
      >
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div className={cn("w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0", "bg-gp text-gd shadow-inner")}>
            <Sparkles size={20} className="sm:hidden" />
            <Sparkles size={24} className="hidden sm:block" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-dk font-serif tracking-tight">Notas de Atualização</h3>
            <p className="text-xs sm:text-sm text-gr">Confira o que há de novo na versão v0.20.0.</p>
          </div>
        </div>
        <button 
          onClick={() => {
            playSound('UI');
            setActiveTab('changelog');
          }}
          className={cn("w-full sm:w-auto px-5 py-3 text-white rounded-xl font-bold shadow-sh transition-all flex items-center justify-center gap-2 text-sm", "bg-gd hover:bg-gm scale-100 hover:scale-105 active:scale-95")}
        >
          <Zap size={16} /> Ver Novidades
        </button>
      </motion.div>

      {/* Report Bug/Suggestion Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.15, delay: 0.1 }}
        className={cn(
          glassCardClass,
          "p-5 sm:p-6 flex flex-col sm:flex-row items-center sm:justify-between gap-4 sm:gap-6"
        )}
      >
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div className={cn("w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0", "bg-gp text-gd")}>
            <MessageSquare size={20} className="sm:hidden" />
            <MessageSquare size={24} className="hidden sm:block" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-dk">Reportar Bug ou Sugestão</h3>
            <p className="text-xs sm:text-sm text-gr">Encontrou um erro ou tem uma ideia? Nos conte!</p>
          </div>
        </div>
        <a 
          onClick={() => {
            setActiveTab('config');
            setSubTab('report');
          }}
          className={cn("w-full sm:w-auto px-5 py-3 text-white rounded-xl font-bold shadow-md transition-all flex items-center justify-center gap-2 text-sm cursor-pointer", "bg-gd hover:bg-gm")}
        >
          <MessageSquare size={16} /> Reportar
        </a>
      </motion.div>
      </div> {/* end left column */}

      {/* ===== RIGHT SIDEBAR (desktop only) ===== */}
      {/*
        STICKY SIDEBAR FIX: On 13"/14" laptops the combined height of all right-column
        widgets exceeds the viewport, causing the bottom cards to be scrolled off-screen
        permanently. overflow-y-auto + max-height limits the column to the visible area
        so the user can scroll within the sidebar independently.
      */}
      <div className="hidden xl:flex xl:flex-col xl:gap-6 xl:sticky xl:top-[100px] xl:max-h-[calc(100vh-120px)] xl:overflow-y-auto xl:pb-4 scrollbar-hide">

        {/* Quote Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15, delay: 0.1 }}
          className={cn(glassCardClass, "p-5 border-l-4 border-gd dark:border-gl flex flex-col justify-center")}
        >
          <CardGlow />
          <div className="absolute font-serif text-[80px] text-gl -top-2 left-3 leading-none opacity-20 select-none">“</div>
          <div className="font-serif text-[14px] italic text-dk leading-relaxed relative z-10">
            {QUOTES[Math.min(currentDay - 1, 29)]}
          </div>
          <div className="text-[9px] font-bold text-gd mt-3 tracking-[1px] uppercase">— Inspiração Diária</div>
        </motion.div>

        {/* Weight / Mental Widgets */}
        {appMode === 'physical' ? (
          <div className="flex flex-col gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              onClick={() => { playSound('UI'); setActiveTab('saude'); setSubTab('metrics'); }}
              className={cn(glassCardClass, "p-5 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-300 hover:-translate-y-1")}
            >
              <CardGlow />
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2">
                  <Scale size={16} className="text-gd" />
                  <h3 className="text-[10px] font-bold tracking-[2px] uppercase text-gm">Meta de Peso</h3>
                </div>
                <button 
                  onClick={() => { playSound('UI'); setActiveTab('saude'); setSubTab('metrics'); }}
                  className="text-[10px] font-bold text-gd hover:underline flex items-center gap-1"
                >
                  <Target size={12} /> Definir Meta
                </button>
              </div>
              <div className="flex items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="text-[10px] font-bold text-gr uppercase mb-0.5">Peso Atual</div>
                  <div className="text-2xl font-serif font-black text-dk">{state.weight} <span className="text-xs font-normal text-gr">kg</span></div>
                </div>
                <div className="w-px h-8 bg-gl/10" />
                <div className="flex-1 text-right">
                  <div className="text-[10px] font-bold text-gr uppercase mb-0.5">Meta</div>
                  <div className="text-2xl font-serif font-black text-gd">{state.weightGoal || '--'} <span className="text-xs font-normal text-gr">kg</span></div>
                </div>
              </div>
              {state.weightGoal ? (
                <div className="mt-4">
                  <div className="flex justify-between text-[10px] font-bold mb-1.5">
                    <span className="text-gr uppercase">Progresso</span>
                    <span className="text-gd">{Math.abs(state.weight - state.weightGoal).toFixed(1)} kg para o objetivo</span>
                  </div>
                  <div className="h-1.5 bg-black/5 dark:bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-gd to-gm" style={{ width: `${Math.max(5, Math.min(100, 100 - (Math.abs(state.weight - state.weightGoal) / 10) * 100))}%` }} />
                  </div>
                </div>
              ) : <p className="mt-3 text-[10px] text-gr text-center italic">Defina uma meta para acompanhar seu progresso.</p>}
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              onClick={() => { playSound('UI'); setActiveTab('calendario'); }}
              className={cn(glassCardClass, "p-5 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-300 hover:-translate-y-1")}
            >
              <CardGlow />
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-gd" />
                  <h3 className="text-[10px] font-bold tracking-[2px] uppercase text-gm">Check-in Diário</h3>
                </div>
                <div className="text-[10px] font-bold text-gr uppercase">{new Date().toLocaleDateString('pt-BR')}</div>
              </div>
              <div className="flex flex-col items-center justify-center py-3 space-y-3">
                <p className="text-xs text-gr text-center">{hasCheckinToday ? 'Check-in já realizado hoje!' : 'Registre seu progresso de hoje!'}</p>
                <button className="px-5 py-2 bg-gd text-white text-xs font-bold rounded-xl shadow-md hover:bg-gm transition-all flex items-center gap-2">
                  {hasCheckinToday ? <Edit3 size={14} /> : <Plus size={14} />}
                  {hasCheckinToday ? 'Editar Check-in' : 'Fazer Check-in'}
                </button>
              </div>
            </motion.div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              onClick={() => { playSound('UI'); setActiveTab('diario'); }}
              className={cn(glassCardClass, "p-5 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-300 hover:-translate-y-1")}
            >
              <CardGlow />
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2"><Brain size={16} className="text-gd" /><h3 className="text-[10px] font-bold tracking-[2px] uppercase text-gm">Estado Mental</h3></div>
                <button className="text-[10px] font-bold text-gd hover:underline flex items-center gap-1"><Plus size={12} /> Novo Registro</button>
              </div>
              <div className="flex flex-col items-center justify-center py-3 space-y-3">
                <p className="text-xs text-gr text-center">Como foi seu dia hoje? Registre seus pensamentos.</p>
                <button className="px-5 py-2 bg-gd text-white text-xs font-bold rounded-xl shadow-md hover:bg-gm transition-all flex items-center gap-2"><BookOpen size={14} /> Escrever no Diário</button>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              onClick={() => { playSound('UI'); setActiveTab('meditacao'); }}
              className={cn(glassCardClass, "p-5 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-300 hover:-translate-y-1")}
            >
              <CardGlow />
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2"><Sparkles size={16} className="text-gd" /><h3 className="text-[10px] font-bold tracking-[2px] uppercase text-gm">Meditação</h3></div>
                <div className="text-[10px] font-bold text-gr uppercase">Sessão Sugerida</div>
              </div>
              <div className="flex flex-col items-center justify-center py-3 space-y-3">
                <p className="text-xs text-gr text-center">Reserve 5 minutos para respirar e se reconectar.</p>
                <button className="px-5 py-2 bg-gd text-white text-xs font-bold rounded-xl shadow-md hover:bg-gm transition-all flex items-center gap-2"><Sparkles size={14} /> Iniciar Meditação</button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Sleep Tracker Card - Desktop */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          onClick={() => { playSound('UI'); setActiveTab('sono'); }}
          className={cn(glassCardClass, "p-5 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-300 hover:-translate-y-1")}
        >
          <CardGlow />
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2"><Moon size={16} className="text-gd" /><h3 className="text-[10px] font-bold tracking-[2px] uppercase text-gm">Rastreador de Sono</h3></div>
            <button className="text-[10px] font-bold text-gd hover:underline flex items-center gap-1"><Plus size={12} /> {todayCheckin?.sleepHours ? 'Editar' : 'Registrar'}</button>
          </div>
          {todayCheckin?.sleepHours ? (
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <div className="text-[10px] font-bold text-gr uppercase mb-0.5">Horas</div>
                <div className="text-2xl font-serif font-black text-dk">{todayCheckin.sleepHours} <span className="text-xs font-normal text-gr">h</span></div>
              </div>
              <div className="w-px h-8 bg-gl/10" />
              <div className="flex-1 text-right">
                <div className="text-[10px] font-bold text-gr uppercase mb-0.5">Qualidade</div>
                <div className="text-2xl font-serif font-black text-gd">{['💤', '🥱', '😐', '🙂', '🤩'][todayCheckin.sleepQuality ? todayCheckin.sleepQuality - 1 : 2]}</div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-2 space-y-3">
              <p className="text-xs text-gr text-center">Como foi sua noite de descanso?</p>
              <button className="px-5 py-2 bg-gd text-white text-xs font-bold rounded-xl shadow-md hover:bg-gm transition-all flex items-center gap-2"><Moon size={14} /> Registrar Sono</button>
            </div>
          )}
        </motion.div>

        {/* Timeline Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          onClick={() => { playSound('UI'); setActiveTab('calendario'); }}
          className={cn(glassCardClass, "p-5 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-300 hover:-translate-y-1 group")}
        >
          <CardGlow />
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2"><Calendar size={16} className="text-gd" /><h3 className="text-[10px] font-bold tracking-[2px] uppercase text-gm">Timeline & Dicas</h3></div>
            <ChevronRight size={16} className="text-gr group-hover:text-gd group-hover:translate-x-1 transition-all" />
          </div>
          <div className="space-y-4 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-gl/20">
            <div className="relative pl-8">
              <div className="absolute left-0 top-1 w-5 h-5 rounded-full flex items-center justify-center border-4 border-white dark:border-cd z-10 bg-gd"><CheckCircle2 size={10} className="text-white" /></div>
              <div className="text-[10px] font-bold mb-0.5 text-gd">MANHÃ</div>
              <p className="text-xs text-dk font-medium">{appMode === 'physical' ? 'Comece com 500ml de água morna com limão.' : 'Comece com 3 respirações profundas.'}</p>
            </div>
            <div className="relative pl-8">
              <div className="absolute left-0 top-1 w-5 h-5 rounded-full flex items-center justify-center border-4 border-white dark:border-cd z-10 bg-gm"><Utensils size={10} className="text-white" /></div>
              <div className="text-[10px] font-bold mb-0.5 text-gm">{appMode === 'physical' ? 'TREINO' : 'DIÁRIO'}</div>
              <p className="text-xs text-dk font-medium">{appMode === 'physical' ? `Sugestão: ${currentMealPlan.meals[2].name} no almoço.` : 'Dedique 5 minutos sem julgamento.'}</p>
            </div>
            <div className="relative pl-8">
              <div className="absolute left-0 top-1 w-5 h-5 rounded-full flex items-center justify-center border-4 border-white dark:border-cd z-10 bg-gl"><Sparkles size={10} className={appMode === 'physical' ? 'text-dk' : 'text-white'} /></div>
              <div className="text-[10px] font-bold mb-0.5 text-gl">NOITE</div>
              <p className="text-xs text-dk font-medium">{appMode === 'physical' ? 'Prepare seu ambiente para um sono de qualidade.' : 'Escreva 3 coisas pelas quais você é grato.'}</p>
            </div>
          </div>
        </motion.div>

        {/* Calculator Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          onClick={(e) => { if (!(e.target as HTMLElement).closest('button')) { playSound('UI'); setActiveTab(appMode === 'physical' ? 'saude' : 'calendario'); } }}
          className={cn(glassCardClass, "p-5 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-all duration-300 hover:-translate-y-1 group")}
        >
          <CardGlow />
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2"><Calculator size={16} className="text-gd" /><h3 className="text-[10px] font-bold tracking-[2px] uppercase text-gm">{appMode === 'physical' ? 'Calculadora de Calorias' : 'Monitor de Saúde'}</h3></div>
            <div className="flex items-center gap-2">
              <button onClick={(e) => { e.stopPropagation(); playSound('UI'); setShowCalcs(!showCalcs); }} className="text-[10px] font-bold hover:underline text-gd">{showCalcs ? 'Ver Resumo' : 'Detalhes'}</button>
              <ChevronRight size={14} className="text-gr group-hover:text-gd transition-all" />
            </div>
          </div>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-xl border bg-cr border-gl/5">
                <div className="text-[9px] font-bold text-gr uppercase mb-0.5">{appMode === 'physical' ? 'IMC' : 'HUMOR'}</div>
                <div className="text-lg font-serif font-black text-dk">{appMode === 'physical' ? bmi.toFixed(1) : <Smile size={20} className="text-gd" />}</div>
                <div className="text-[9px] font-bold text-gd truncate">{appMode === 'physical' ? bmiCategory : 'Estável'}</div>
              </div>
              <div className="p-2.5 rounded-xl border bg-cr border-gl/5">
                <div className="text-[9px] font-bold text-gr uppercase mb-0.5">{appMode === 'physical' ? 'TDEE' : 'STRESS'}</div>
                <div className="text-lg font-serif font-black text-dk">{appMode === 'physical' ? tdee : 'Baixo'}</div>
                <div className="text-[9px] font-bold text-gm">{appMode === 'physical' ? 'kcal/dia' : 'Nível 2/5'}</div>
              </div>
            </div>
            <div className="text-[10px] text-gr leading-relaxed">
              {appMode === 'physical' ? 'IMC e gasto calórico diário estimado (TDEE).' : 'Acompanhe humor e stress ao longo da semana.'}
            </div>
          </div>
        </motion.div>

      </div> {/* end right sidebar */}
      </div> {/* end lg:grid */}
    </div>
  );
});
