import React, { useState, useEffect, lazy, Suspense, useRef, useCallback, startTransition, useMemo } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { getNotificationVibrationPattern, triggerHaptic } from './utils/haptic';
import { collectDueDailyReminderNotifications, shouldTriggerComebackReminder } from './services/notifications/dailyReminderEngine';
import { AppProvider, useAppContext } from './context/AppContext';
import { useSoundContext, SoundProvider } from './context/SoundContext';
import { TimerProvider } from './context/TimerContext';
import { ThemeController } from './components/ThemeController';
import { cn } from './lib/utils';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { Loading } from './components/Loading';
import { LEVELS } from './data/core/levels';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { Brain, BicepsFlexed, MessageCircle, Trophy, Sparkles, X } from 'lucide-react';
import { glassCardClass } from './lib/utils';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ErrorDisplay } from './components/ErrorDisplay';
import { BadgeToast } from './components/BadgeToast';
import { BetaUpdateBanner } from './components/BetaUpdateBanner';
import { BetaUpdateProvider } from './context/BetaUpdateContext';

const loadDashboard = () => import('./pages/Dashboard').then(m => ({ default: m.Dashboard }));
const loadChecklist = () => import('./pages/Checklist').then(m => ({ default: m.Checklist }));
const loadXPPage = () => import('./pages/XPPage').then(m => ({ default: m.XPPage }));
const loadSaude = () => import('./pages/Saude').then(m => ({ default: m.Saude }));
const loadPassos = () => import('./pages/Passos').then(m => ({ default: m.Passos }));
const loadMentalPage = () => import('./pages/MentalPage').then(m => ({ default: m.MentalPage }));
const loadTreinos = () => import('./pages/Treinos').then(m => ({ default: m.Treinos }));
const loadRefeicoes = () => import('./pages/Refeicoes').then(m => ({ default: m.Refeicoes }));
const loadCalendario = () => import('./pages/Calendario').then(m => ({ default: m.Calendario }));
const loadCompartilhar = () => import('./pages/Compartilhar').then(m => ({ default: m.Compartilhar }));
const loadConfig = () => import('./pages/Config').then(m => ({ default: m.Config }));
const loadPerfil = () => import('./pages/Perfil').then(m => ({ default: m.Perfil }));
const loadOnboarding = () => import('./pages/Onboarding').then(m => ({ default: m.Onboarding }));
const loadSobre = () => import('./pages/Sobre').then(m => ({ default: m.Sobre }));
const loadAjuda = () => import('./pages/Ajuda').then(m => ({ default: m.Ajuda }));
const loadChangelog = () => import('./pages/Changelog').then(m => ({ default: m.Changelog }));
const loadCustomizacao = () => import('./pages/Customizacao');
const loadSleepTrackerPage = () => import('./components/SleepTracker').then(m => ({ default: m.SleepTracker }));

// Lazy load pages for better performance on weak devices
const Dashboard = lazy(loadDashboard);
const Checklist = lazy(loadChecklist);
const XPPage = lazy(loadXPPage);
const Saude = lazy(loadSaude);
const Passos = lazy(loadPassos);
const MentalPage = lazy(loadMentalPage);
const Treinos = lazy(loadTreinos);
const Refeicoes = lazy(loadRefeicoes);
const Calendario = lazy(loadCalendario);
const Compartilhar = lazy(loadCompartilhar);
const Config = lazy(loadConfig);
const Perfil = lazy(loadPerfil);
const Onboarding = lazy(loadOnboarding);
const Sobre = lazy(loadSobre);
const Ajuda = lazy(loadAjuda);
const Changelog = lazy(loadChangelog);
const Customizacao = lazy(loadCustomizacao);
const SleepTrackerPage = lazy(loadSleepTrackerPage);

const TAB_PREFETCHERS: Record<string, (() => Promise<any>) | undefined> = {
  dashboard: loadDashboard,
  checklist: loadChecklist,
  xp: loadXPPage,
  saude: loadSaude,
  mental: loadMentalPage,
  diario: loadMentalPage,
  meditacao: loadMentalPage,
  sono: loadSleepTrackerPage,
  treinos: loadTreinos,
  refeicoes: loadRefeicoes,
  calendario: loadCalendario,
  compartilhar: loadCompartilhar,
  config: loadConfig,
  perfil: loadPerfil,
  sobre: loadSobre,
  ajuda: loadAjuda,
  changelog: loadChangelog,
  customizacao: loadCustomizacao,
};

const IDLE_PREFETCHERS = [
  loadSaude,
  loadTreinos,
  loadChecklist,
  loadXPPage,
  loadRefeicoes,
];

type ConfettiLauncher = (options?: any) => unknown;
let confettiModulePromise: Promise<ConfettiLauncher> | null = null;
type AnimationProfile = 'auto' | 'full' | 'lite' | 'off';
type ResolvedAnimationMode = 'full' | 'lite' | 'off';

function runWhenIdle(task: () => void) {
  if (typeof window === 'undefined') return () => undefined;
  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, options?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };

  if (typeof w.requestIdleCallback === 'function') {
    const idleId = w.requestIdleCallback(() => task(), { timeout: 1800 });
    return () => w.cancelIdleCallback?.(idleId);
  }

  const timeoutId = window.setTimeout(task, 350);
  return () => window.clearTimeout(timeoutId);
}

function shouldPrefetchRoutes() {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean; effectiveType?: string };
  };

  if (nav.connection?.saveData) return false;
  if (nav.connection?.effectiveType === '2g' || nav.connection?.effectiveType === 'slow-2g') return false;
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2) return false;
  return true;
}

function resolveAdaptiveAnimationMode({
  allAnimations,
  animationProfile,
  isMobileViewport,
}: {
  allAnimations: boolean;
  animationProfile?: AnimationProfile;
  isMobileViewport: boolean;
}): ResolvedAnimationMode {
  if (!allAnimations) return 'off';

  const profile = animationProfile || 'auto';
  if (profile === 'off') return 'off';
  if (profile === 'full') return 'full';
  if (profile === 'lite') return 'lite';

  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return isMobileViewport ? 'lite' : 'full';
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return 'off';
  }

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    hardwareConcurrency?: number;
    userAgentData?: { mobile?: boolean };
    connection?: { saveData?: boolean; effectiveType?: string };
  };

  const isMobileDevice =
    isMobileViewport ||
    !!nav.userAgentData?.mobile ||
    /android|iphone|ipad|ipod/i.test(navigator.userAgent);

  if (!isMobileDevice) return 'full';

  const memory = nav.deviceMemory ?? 4;
  const cores = nav.hardwareConcurrency ?? 8;
  const connection = nav.connection;
  let pressureScore = 0;

  if (memory <= 6) pressureScore += 1;
  if (memory <= 4) pressureScore += 1;
  if (memory <= 2) pressureScore += 2;
  if (cores <= 6) pressureScore += 1;
  if (cores <= 4) pressureScore += 1;
  if (connection?.saveData) pressureScore += 2;
  if (connection?.effectiveType === '3g') pressureScore += 1;
  if (connection?.effectiveType === '2g' || connection?.effectiveType === 'slow-2g') pressureScore += 2;

  return pressureScore >= 1 ? 'lite' : 'full';
}

function triggerLevelUpConfetti(liteMode = false) {
  if (!confettiModulePromise) {
    confettiModulePromise = import('canvas-confetti').then((mod: any) => (mod?.default ?? mod) as ConfettiLauncher);
  }

  void confettiModulePromise.then((confetti) => {
    confetti({
      particleCount: liteMode ? 70 : 150,
      spread: 90,
      origin: { y: 0.4 },
      colors: ['#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'],
    });

    setTimeout(() => {
      confetti({ particleCount: liteMode ? 35 : 80, spread: 120, origin: { y: 0.5, x: 0.2 } });
      confetti({ particleCount: liteMode ? 35 : 80, spread: 120, origin: { y: 0.5, x: 0.8 } });
    }, 300);
  }).catch(() => undefined);
}


// ──────────────────────────────────────────────────────────────
// Level-Up Modal Component
// Detects when XP crosses a level threshold and celebrates!
// ──────────────────────────────────────────────────────────────

function LevelUpModal() {
  const { state } = useAppContext();
  const { playSound } = useSoundContext();
  const [levelUpData, setLevelUpData] = useState<{ from: string; to: string; icon: React.ReactNode } | null>(null);
  const prevLevelIdx = useRef<number | null>(null);

  useEffect(() => {
    const xp = state.xp;
    let newIdx = 0;
    for (let i = LEVELS.length - 1; i >= 0; i--) {
      if (xp >= LEVELS[i].min) { newIdx = i; break; }
    }

    if (prevLevelIdx.current === null) {
      prevLevelIdx.current = newIdx;
      return;
    }

    if (newIdx > prevLevelIdx.current) {
      // Level up!
      const fromLevel = LEVELS[prevLevelIdx.current];
      const toLevel = LEVELS[newIdx];
      setLevelUpData({
        from: fromLevel.name,
        to: toLevel.name,
        icon: toLevel.icon
      });
      playSound('SUCCESS');
      if (state.settings.allAnimations !== false && state.settings.animationProfile !== 'off') {
        const liteMode =
          state.settings.animationProfile === 'lite' ||
          (typeof document !== 'undefined' && document.documentElement.classList.contains('perf-lite'));
        triggerLevelUpConfetti(liteMode);
      }
    }

    prevLevelIdx.current = newIdx;
  }, [state.xp, playSound]);

  if (!levelUpData) return null;

  return (
    <AnimatePresence>
      <motion.div
        key="level-up-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[500] flex items-center justify-center p-4 theme-overlay-backdrop"
        style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(12px)' }}
        onClick={() => setLevelUpData(null)}
      >
        <motion.div
          key="level-up-card"
          initial={{ scale: 0.6, opacity: 0, y: 40 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          onClick={e => e.stopPropagation()}
          className={cn(
            glassCardClass,
            "relative w-full max-w-sm p-8 flex flex-col items-center gap-4 text-center overflow-hidden"
          )}
        >
          {/* Animated shimmer background */}
          <div className="absolute inset-0 bg-gradient-to-br from-gd/20 via-transparent to-gm/20 pointer-events-none" />
          <motion.div
            animate={{ rotate: [0, 10, -10, 5, -5, 0] }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-6xl"
          >
            {levelUpData.icon}
          </motion.div>
          <div>
            <div className="text-[10px] font-bold tracking-[3px] uppercase text-gd mb-2">Subiu de Nivel!</div>
            <h2 className="text-3xl font-serif font-black text-dk dark:text-white">{levelUpData.to}</h2>
            <p className="text-sm text-gr dark:text-white/60 mt-2">
              Parabens! Voce evoluiu de <strong className="text-gd">{levelUpData.from}</strong> para{' '}
              <strong className="text-gm">{levelUpData.to}</strong>.
            </p>
          </div>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ duration: 1.5, ease: 'easeOut', delay: 0.4 }}
            className="h-1.5 bg-gradient-to-r from-gd to-gm rounded-full"
          />
          <button
            onClick={() => setLevelUpData(null)}
            className="mt-2 px-8 py-3 bg-gradient-to-r from-gd to-gm text-white font-black rounded-2xl shadow-lg hover:opacity-90 transition-all hover:-translate-y-0.5"
          >
            <Sparkles size={16} className="inline mr-2" />
            Incrivel!
          </button>
          <button
            onClick={() => setLevelUpData(null)}
            className="absolute top-4 right-4 text-gr hover:text-dk transition-colors"
          >
            <X size={18} />
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

const PTITLES: Record<string, string> = {
  passos: 'Passos',
  dashboard: 'Início',
  checklist: 'Rotina',
  xp: 'Progresso (XP)',
  saude: 'Saúde',
  mental: 'Mente',
  diario: 'Diário de Humor',
  meditacao: 'Meditação',
  treinos: 'Treinos',
  refeicoes: 'Refeições',
  calendario: 'Agenda Geral',
  compartilhar: 'Compartilhar',
  config: 'Configurações',
  perfil: 'Meu Perfil',
  sobre: 'O que é o FlexoraMind?',
  ajuda: 'Ajuda e Privacidade',
  changelog: 'Notas de Atualização',
  customizacao: 'Temas',
  sono: 'Balanço de Sono',
};



// Mode mode transition removed.
function AppContent() {
  const { state, isDataLoaded, isAuthReady, user, isDeveloper, error, setError } = useAppContext();
  const { playSound } = useSoundContext();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [previousTab, setPreviousTab] = useState('dashboard');
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [showLoadingOverlay, setShowLoadingOverlay] = useState(false);
  
  const activeTabRef = useRef(activeTab);
  const deliveredNotificationKeysRef = useRef<Record<string, number>>({});
  const reminderStateRef = useRef({
    reminders: (state.reminders || []) as NonNullable<typeof state.reminders>,
    supplementLogs: (state.supplementLogs || {}) as NonNullable<typeof state.supplementLogs>,
    notificationsEnabled: !!state.settings?.notifications,
    hydrationRemindersEnabled: !!state.settings?.hydrationReminders,
  });
  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);
  useEffect(() => {
    reminderStateRef.current = {
      reminders: (state.reminders || []) as NonNullable<typeof state.reminders>,
      supplementLogs: (state.supplementLogs || {}) as NonNullable<typeof state.supplementLogs>,
      notificationsEnabled: !!state.settings?.notifications,
      hydrationRemindersEnabled: !!state.settings?.hydrationReminders,
    };
  }, [
    state.reminders,
    state.settings?.hydrationReminders,
    state.settings?.notifications,
    state.supplementLogs,
  ]);



  useEffect(() => {
    const handleGlobalHaptics = (e: MouseEvent) => {
      if (!state.settings.hapticsEnabled) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      
      const isClickable = target.closest('button') || target.closest('a') || target.closest('[role="button"]');
      if (isClickable) {
        triggerHaptic('light');
      }
    };
    document.addEventListener('click', handleGlobalHaptics, { capture: true });
    return () => document.removeEventListener('click', handleGlobalHaptics, { capture: true });
  }, [state.settings.hapticsEnabled]);

  const handleSetActiveTab = useCallback((tab: string) => {
    TAB_PREFETCHERS[tab]?.().catch(() => undefined);
    playSound('UI');
    setPreviousTab(activeTabRef.current);
    startTransition(() => {
      setActiveTab(tab);
    });
  }, [playSound]);
  const [activeSubTab, setActiveSubTab] = useState<string | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const resolvedAnimationMode = useMemo(
    () =>
      resolveAdaptiveAnimationMode({
        allAnimations: state.settings.allAnimations !== false,
        animationProfile: state.settings.animationProfile,
        isMobileViewport,
      }),
    [isMobileViewport, state.settings.allAnimations, state.settings.animationProfile],
  );
  const isLiteAnimations = resolvedAnimationMode === 'lite';
  const animationsDisabled = resolvedAnimationMode === 'off';
  const notificationVibrationPattern = useMemo(
    () => getNotificationVibrationPattern(state.settings?.hapticsEnabled, state.settings?.notificationVibration),
    [state.settings?.hapticsEnabled, state.settings?.notificationVibration],
  );
  const isAndroidNative = useMemo(
    () => Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android',
    [],
  );
  const isAndroidPassosMode = isAndroidNative && activeTab === 'passos';
  const dispatchSystemNotification = useCallback((payload: {
    key: string;
    title: string;
    body: string;
    icon?: string;
  }) => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    const now = Date.now();
    const delivered = deliveredNotificationKeysRef.current;

    for (const [key, timestamp] of Object.entries(delivered)) {
      if (now - timestamp > 1000 * 60 * 60 * 30) {
        delete delivered[key];
      }
    }

    if (delivered[payload.key]) return;

    delivered[payload.key] = now;
    try {
      new Notification(payload.title, {
        body: payload.body,
        icon: payload.icon || '/logo.svg',
        silent: !state.settings?.notificationSound,
        vibrate: notificationVibrationPattern as any,
      } as any);
    } catch {
      // Notification can fail on some browser/device combinations.
    }
  }, [notificationVibrationPattern, state.settings?.notificationSound]);

  useEffect(() => {
    if (!isAndroidNative) return;

    let listener: any = null;
    CapApp.addListener('backButton', () => {
      if (activeTabRef.current === 'dashboard') {
        CapApp.exitApp();
      } else {
        handleSetActiveTab('dashboard');
      }
    }).then(l => { listener = l; });

    return () => {
      if (listener) listener.remove();
    };
  }, [isAndroidNative, handleSetActiveTab]);

  // 3-state smart render gate:
  //  1. Auth not resolved yet → show loading (brief, ~50ms from SDK cache)
  //  2. Auth resolved, no user → show Onboarding immediately (no data needed)
  //  3. Auth resolved, user exists → wait for Firestore data, then render
  const showLoading = !isAuthReady || (!!user && !isDataLoaded);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const media = window.matchMedia('(max-width: 1179px)');
    const updateViewport = () => setIsMobileViewport(media.matches);
    updateViewport();
    media.addEventListener('change', updateViewport);
    return () => media.removeEventListener('change', updateViewport);
  }, []);

  useEffect(() => {
    if (!showLoading) {
      setShowLoadingOverlay(false);
      return;
    }

    const delay = isMobileViewport ? 220 : 90;
    const timer = setTimeout(() => setShowLoadingOverlay(true), delay);
    return () => clearTimeout(timer);
  }, [isMobileViewport, showLoading]);

  useEffect(() => {
    if (!user || showLoading) return;
    if (!shouldPrefetchRoutes() || isLiteAnimations || isMobileViewport) return;

    let cancelled = false;
    const prefetchers = IDLE_PREFETCHERS.slice(0, 4);
    const cancelers: Array<() => void> = [];

    prefetchers.forEach((prefetch, index) => {
      const cancelIdle = runWhenIdle(() => {
        if (cancelled) return;
        window.setTimeout(() => {
          if (cancelled) return;
          prefetch().catch(() => undefined);
        }, index * 120);
      });
      cancelers.push(cancelIdle);
    });

    return () => {
      cancelled = true;
      cancelers.forEach((cancel) => cancel());
    };
  }, [isLiteAnimations, isMobileViewport, showLoading, user]);


  // Global animation/performance classes for adaptive mobile rendering.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('no-animations', animationsDisabled);
    root.classList.toggle('perf-lite', isLiteAnimations);
    root.classList.toggle('perf-mobile', isMobileViewport);
    root.setAttribute('data-motion-mode', resolvedAnimationMode);

    return () => {
      root.classList.remove('no-animations');
      root.classList.remove('perf-lite');
      root.classList.remove('perf-mobile');
      root.removeAttribute('data-motion-mode');
    };
  }, [animationsDisabled, isLiteAnimations, isMobileViewport, resolvedAnimationMode]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('android-passos-map-mode', isAndroidPassosMode);

    return () => {
      root.classList.remove('android-passos-map-mode');
    };
  }, [isAndroidPassosMode]);

  // Daily reminder engine
  useEffect(() => {
    const handlePreloadError = (event: any) => {
      window.location.reload();
    };
    window.addEventListener('vite:preloadError', handlePreloadError);
    return () => window.removeEventListener('vite:preloadError', handlePreloadError);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    const runReminderTick = () => {
      const {
        reminders,
        supplementLogs,
        notificationsEnabled,
        hydrationRemindersEnabled,
      } = reminderStateRef.current;
      const now = new Date();
      const todayKey = now.toISOString().split('T')[0];
      const dueNotifications = collectDueDailyReminderNotifications({
        now,
        reminders,
        supplementLogs: supplementLogs?.[todayKey] || [],
        notificationsEnabled,
        hydrationRemindersEnabled,
      });

      dueNotifications.forEach((notification) => {
        dispatchSystemNotification(notification);
      });
    };

    runReminderTick();
    const intervalId = window.setInterval(runReminderTick, 30 * 1000);

    return () => window.clearInterval(intervalId);
  }, [dispatchSystemNotification]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let inactivityTimer: number | null = null;
    let lastResetAt = 0;

    const scheduleInactivityTimer = () => {
      if (inactivityTimer) clearTimeout(inactivityTimer);
      inactivityTimer = window.setTimeout(() => {
        if (!state.settings?.notifications) return;

        dispatchSystemNotification({
          key: `inactivity:${new Date().toISOString().slice(0, 10)}:${Math.floor(Date.now() / (15 * 60 * 1000))}`,
          title: 'Ei, nao desista!',
          body: 'Voce esta inativo ha algum tempo. Volte para continuar sua jornada no FlexoraMind!',
          icon: '/logo.svg',
        });
      }, 15 * 60 * 1000);
    };

    const resetInactivityTimer = () => {
      const now = Date.now();
      if (now - lastResetAt < 10000) return;
      lastResetAt = now;
      scheduleInactivityTimer();
    };

    window.addEventListener('mousemove', resetInactivityTimer, { passive: true });
    window.addEventListener('keypress', resetInactivityTimer, { passive: true });
    window.addEventListener('touchstart', resetInactivityTimer, { passive: true });
    window.addEventListener('scroll', resetInactivityTimer, { passive: true });
    scheduleInactivityTimer();
    
    return () => {
      if (inactivityTimer) clearTimeout(inactivityTimer);
      window.removeEventListener('mousemove', resetInactivityTimer);
      window.removeEventListener('keypress', resetInactivityTimer);
      window.removeEventListener('touchstart', resetInactivityTimer);
      window.removeEventListener('scroll', resetInactivityTimer);
    };
  }, [dispatchSystemNotification, state.settings?.notifications]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!state.settings?.notifications) return;
    if (!state.lastLoginDate) return;
    if (!('Notification' in window) || Notification.permission !== 'granted') return;

    const now = new Date();
    if (!shouldTriggerComebackReminder(state.lastLoginDate, now, 2)) return;

    const lastLoginDay = state.lastLoginDate.split('T')[0] || state.lastLoginDate;
    const sessionKey = `flexoramind:comeback:${now.toISOString().slice(0, 10)}:${lastLoginDay}`;
    const legacySessionKey = `zenfit:comeback:${now.toISOString().slice(0, 10)}:${lastLoginDay}`;
    if (sessionStorage.getItem(sessionKey) || sessionStorage.getItem(legacySessionKey)) return;

    const lastLogin = new Date(state.lastLoginDate);
    const diffDays = Math.floor((now.getTime() - lastLogin.getTime()) / (1000 * 60 * 60 * 24));
    dispatchSystemNotification({
      key: `comeback:${now.toISOString().slice(0, 10)}:${lastLoginDay}`,
      title: 'Sentimos sua falta!',
      body: `Voce nao treina ha ${diffDays} dias. Vamos retomar o foco hoje?`,
      icon: '/logo.svg',
    });
    sessionStorage.setItem(sessionKey, '1');
    sessionStorage.setItem(legacySessionKey, '1');
  }, [dispatchSystemNotification, state.lastLoginDate, state.settings?.notifications]);



  const toggleSidebar = useCallback(() => {
    setIsSidebarCollapsed((prev) => !prev);
  }, []);

  if (showLoading) {
    if (showLoadingOverlay) return <Loading isMobile={isMobileViewport} />;
    return <div className="w-full min-h-screen bg-cr" />;
  }

  return (
    <MotionConfig reducedMotion={animationsDisabled || isLiteAnimations ? "always" : "never"}>
    <div className="relative w-full min-h-screen overflow-x-hidden z-0">
      <ErrorDisplay error={error} onClear={() => setError(null)} />
      
      {/* Global Level-Up celebration modal */}
      <LevelUpModal />
      {/* Global Badge unlock notification */}
      <BadgeToast />

      <AnimatePresence mode="wait">
        {(!user && !isDeveloper) || (isDataLoaded && !state.name) ? (
        <motion.div
          key="onboarding"
          initial={animationsDisabled ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={animationsDisabled ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: animationsDisabled ? 0 : isLiteAnimations ? 0.1 : 0.15 }}
          className="w-full h-screen"
        >
          <Suspense fallback={<Loading isMobile={isMobileViewport} />}>
            <Onboarding onComplete={() => setActiveTab('sobre')} />
          </Suspense>
        </motion.div>
      ) : (
        <motion.div
          key="main-app"
          initial={animationsDisabled ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={animationsDisabled ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: animationsDisabled ? 0 : isLiteAnimations ? 0.1 : 0.15 }}
          className={cn(
            "flex min-h-screen text-dk font-sans transition-colors duration-700 bg-transparent relative z-0",
          )}
        >
          {/* Mode transition removed */}

          <Sidebar 
            activeTab={activeTab} 
            setActiveTab={handleSetActiveTab} 
            isCollapsed={isSidebarCollapsed} 
            toggleSidebar={toggleSidebar} 
          />
          <main className={cn(
            "flex-1 pb-20 min-[1180px]:pb-0 min-h-screen flex flex-col transition-colors duration-500 max-w-full overflow-x-hidden",
            isSidebarCollapsed
              ? "min-[1180px]:ml-0 w-full"
              : "min-[1180px]:ml-[210px] min-[1440px]:ml-[260px] min-[1180px]:w-[calc(100%-210px)] min-[1440px]:w-[calc(100%-260px)] w-full"
          )}>
            <Topbar 
              title={PTITLES[activeTab] || activeTab} 
              toggleSidebar={toggleSidebar} 
              isSidebarCollapsed={isSidebarCollapsed}
              setActiveTab={handleSetActiveTab}
              activeTab={activeTab}
              previousTab={previousTab}
            />
              {/* Nav content container - uses activeTab for specific class management */}
              <div className={cn(
                "app-content-frame flex-1 mx-auto w-full overflow-x-hidden transition-all duration-300",
                activeTab === 'passos'
                  ? "passos-tab-content px-0 pt-[64px] md:pt-[88px] max-w-none"
                  : "px-4 sm:px-6 md:px-8 lg:px-10 max-w-7xl lg:max-w-none",
                activeTab !== 'passos' && (
                  activeTab === 'treinos' ? "pt-0 md:pt-0" :
                  "pt-20 md:pt-32"
                )
              )}>
              {/* Mobile Brand Header */}
              {activeTab === 'dashboard' && (
                <div className="min-[1180px]:hidden flex items-center justify-start gap-0 mb-3 transition-all duration-500 animate-fade-down">
                  <svg width="64" height="64" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 rounded-2xl shadow-md bg-cr/50 p-2">
                    <defs>
                      <linearGradient id="logo-grad-mobile" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style={{ stopColor: 'var(--color-gm)', stopOpacity: 1 }} />
                        <stop offset="100%" style={{ stopColor: 'var(--color-gd)', stopOpacity: 1 }} />
                      </linearGradient>
                    </defs>
                    <path d="M20 2C10.06 2 2 10.06 2 20C2 29.94 10.06 38 20 38C29.94 38 38 29.94 38 20C38 10.06 29.94 2 20 2ZM20 34C12.28 34 6 27.72 6 20C6 12.28 12.28 6 20 6C27.72 6 34 12.28 34 20C34 27.72 27.72 34 20 34Z" fill="url(#logo-grad-mobile)"/>
                    <path d="M20 10C15 10 10 15 10 20C10 25 15 30 20 30C25 30 30 25 30 20C30 15 25 10 20 10ZM20 26C17.24 26 15 23.76 15 21C15 18.24 17.24 16 20 16C22.76 16 25 18.24 25 21C25 23.76 22.76 26 20 26Z" fill="url(#logo-grad-mobile)"/>
                    <path d="M20 10V30" stroke="url(#logo-grad-mobile)" strokeWidth="2"/>
                  </svg>
                  <div className="font-serif text-dk dark:text-white font-black text-3xl tracking-tighter ml-[2px] flex items-center gap-2">
                    <span>Flexora<span className="text-routine-gradient">Mind</span></span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-gd/10 text-gd font-sans tracking-widest uppercase font-black border border-gd/20 mt-1">BETA</span>
                  </div>
                </div>
              )}

              <ThemeController />
              <BetaUpdateBanner onOpenConfig={() => handleSetActiveTab('config')} />
              <AnimatePresence mode="wait">
                {/*
                  Native map screens are sensitive to parent translate animations while bounds are calculated.
                  Keep tab transition on opacity-only for passos to avoid map viewport drifting out of container.
                */}
                <motion.div
                  key={activeTab + (animationsDisabled ? '-na' : '')}
                  initial={
                    animationsDisabled
                      ? false
                      : isLiteAnimations
                        ? { opacity: 0 }
                        : activeTab === 'passos'
                          ? { opacity: 0, y: 0 }
                          : { opacity: 0, y: 8 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    animationsDisabled
                      ? { opacity: 1, y: 0 }
                      : isLiteAnimations
                        ? { opacity: 0 }
                        : activeTab === 'passos'
                          ? { opacity: 0, y: 0 }
                          : { opacity: 0, y: -8 }
                  }
                  transition={{ duration: animationsDisabled ? 0 : isLiteAnimations ? 0.08 : 0.14, ease: animationsDisabled || isLiteAnimations ? 'linear' : [0.22, 1, 0.36, 1] }}
                  className={cn(
                    "w-full app-page-shell",
                    activeTab === 'passos' && "passos-tab-active"
                  )}
                >
                  <Suspense fallback={<Loading isMobile={isMobileViewport} />}>
                    {activeTab === 'dashboard' && <Dashboard setActiveTab={handleSetActiveTab} setSubTab={setActiveSubTab} />}
                    {activeTab === 'checklist' && <Checklist setActiveTab={handleSetActiveTab} />}
                    {activeTab === 'xp' && <XPPage setActiveTab={handleSetActiveTab} />}
                    {activeTab === 'saude' && <Saude activeSubTab={activeSubTab} setActiveSubTab={setActiveSubTab} setActiveTab={handleSetActiveTab} />}
                    {activeTab === 'passos' && <Passos />}
                    {activeTab === 'mental' && <MentalPage activeTab="mental" />}
                    {activeTab === 'diario' && <MentalPage activeTab="diario" />}
                    {activeTab === 'meditacao' && <MentalPage activeTab="meditacao" />}
                    {activeTab === 'sono' && <SleepTrackerPage />}
                    {activeTab === 'treinos' && <Treinos setActiveTab={handleSetActiveTab} setActiveSubTab={setActiveSubTab} />}
                    {activeTab === 'refeicoes' && <Refeicoes />}
                    {activeTab === 'calendario' && <Calendario initialSubTab={activeSubTab} setActiveTab={handleSetActiveTab} setActiveSubTab={setActiveSubTab} />}
                    {activeTab === 'compartilhar' && <Compartilhar />}
                    {activeTab === 'config' && <Config subTab={activeSubTab} setActiveTab={handleSetActiveTab} />}
                    {activeTab === 'perfil' && <Perfil onGoToSettings={() => handleSetActiveTab('config')} setActiveTab={handleSetActiveTab} />}
                    {activeTab === 'sobre' && <Sobre setActiveTab={handleSetActiveTab} />}
                    {activeTab === 'ajuda' && <Ajuda onBack={() => handleSetActiveTab('config')} onGoToChangelog={() => handleSetActiveTab('changelog')} />}
                    {activeTab === 'changelog' && <Changelog onBack={() => handleSetActiveTab('ajuda')} />}
                    {activeTab === 'customizacao' && <Customizacao />}
                  </Suspense>
                </motion.div>
              </AnimatePresence>
            </div>
          </main>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <BetaUpdateProvider>
          <SoundProvider>
            <TimerProvider>
              <AppContent />
            </TimerProvider>
          </SoundProvider>
        </BetaUpdateProvider>
      </AppProvider>
    </ErrorBoundary>
  );
}
