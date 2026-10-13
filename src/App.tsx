import { shouldTriggerComebackReminder } from './services/notifications/dailyReminderEngine';
import { localDateKey, dateKeyFromTimestamp, calendarDayDifference } from './utils/dateKey';
import { send as sendNotification, start as startNotifications } from './services/notificationService';
import { SyncStatus } from './components/SyncStatus';
import React, { useState, useEffect, lazy, Suspense, useRef, useCallback, startTransition, useMemo } from 'react';
import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { getNotificationVibrationPattern, triggerHaptic } from './utils/haptic';
import { AppProvider, useAppContext } from './context/AppContext';
import { useSoundContext, SoundProvider } from './context/SoundContext';
import { TimerProvider } from './context/TimerContext';
import { BillingProvider } from './billing/BillingContext';
import { UpgradeModal } from './billing/UpgradeModal';
import { ThemeController } from './components/ThemeController';
import { cn, glassCardClass } from './lib/utils';
import { softSpring } from './lib/motion';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { EmailVerificationBanner } from './components/EmailVerificationBanner';
import { StepsProvider } from './context/StepsContext';
import { ActiveTimersBar } from './components/ActiveTimersBar';
import { useModalDismiss } from './hooks/useModalDismiss';
import { Loading } from './components/Loading';
import { LEVELS } from './data/core/levels';
import { PAGE_TITLES } from './data/core/nav-items';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { Brain, BicepsFlexed, MessageCircle, Trophy, Sparkles, X } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PageErrorBoundary } from './components/PageErrorBoundary';
import { ErrorDisplay } from './components/ErrorDisplay';
import { BadgeToast } from './components/BadgeToast';
import { ToastContainer } from './components/Toast';
import { loadExercises } from './data/exercisesLoader';
import { isNotificationGranted, requestNotificationPermissionIfDefault } from './utils/notificationPermission';

const loadDashboard = () => import('./pages/Dashboard').then(m => ({ default: m.Dashboard }));
const loadChecklist = () => import('./pages/Checklist').then(m => ({ default: m.Checklist }));
const loadMetas = () => import('./pages/Metas').then(m => ({ default: m.Metas }));
const loadXPPage = () => import('./pages/XPPage').then(m => ({ default: m.XPPage }));
const loadDesafios = () => import('./pages/Desafios').then(m => ({ default: m.Desafios }));
const loadSaude = () => import('./pages/Saude').then(m => ({ default: m.Saude }));
const loadPassos = () => import('./pages/Passos').then(m => ({ default: m.Passos }));
const loadMentalPage = () => import('./pages/MentalPage').then(m => ({ default: m.MentalPage }));
const loadDiarioPage = () => import('./pages/DiarioPage').then(m => ({ default: m.DiarioPage }));
const loadMeditacaoPage = () => import('./pages/MeditacaoPage').then(m => ({ default: m.MeditacaoPage }));
const loadCrisisModePage = () => import('./pages/CrisisModePage').then(m => ({ default: m.CrisisModePage }));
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
const Metas = lazy(loadMetas);
const XPPage = lazy(loadXPPage);
const Desafios = lazy(loadDesafios);
const Saude = lazy(loadSaude);
const Passos = lazy(loadPassos);
const MentalPage = lazy(loadMentalPage);
const DiarioPage = lazy(loadDiarioPage);
const MeditacaoPage = lazy(loadMeditacaoPage);
const CrisisModePage = lazy(loadCrisisModePage);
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
  metas: loadMetas,
  passos: loadPassos,
  xp: loadXPPage,
  desafios: loadDesafios,
  saude: loadSaude,
  mental: loadMentalPage,
  diario: loadDiarioPage,
  meditacao: loadMeditacaoPage,
  crise: loadCrisisModePage,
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

const DESKTOP_LAYOUT_TABS = new Set([
  'dashboard',
  'calendario',
  'treinos',
  'refeicoes',
  'checklist',
  'saude',
  'passos',
  'mental',
  'diario',
  'meditacao',
  'sono',
  'crise',
  'xp',
  'desafios',
  'perfil',
  'config',
  'customizacao',
  'compartilhar',
  'ajuda',
  'sobre',
  'changelog',
]);

const APP_HISTORY_STATE_KEY = '__flexoramindApp';
const APP_BACK_GUARD_STATE_KEY = '__flexoramindBackGuard';

// Lazy-initialize the exercise catalog during idle time.
// This keeps the 821 KB exercises.json out of the initial bundle.
function prefetchExerciseCatalog() {
  loadExercises()
    .then((exercises) =>
      import('./services/exerciseCatalog').then(({ initExerciseCatalog }) =>
        initExerciseCatalog(exercises)
      )
    )
    .catch(() => undefined);
}

type ConfettiLauncher = (options?: any) => unknown;
let confettiModulePromise: Promise<ConfettiLauncher> | null = null;
type AnimationProfile = 'auto' | 'full' | 'lite' | 'off';
type ResolvedAnimationMode = 'full' | 'lite' | 'off';
type DevicePerformanceHints = {
  saveData: boolean;
  slowConnection: boolean;
  lowMemory: boolean;
  lowCpu: boolean;
};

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

function getDevicePerformanceHints(): DevicePerformanceHints {
  if (typeof navigator === 'undefined') {
    return { saveData: false, slowConnection: false, lowMemory: false, lowCpu: false };
  }

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean; effectiveType?: string };
  };

  return {
    saveData: !!nav.connection?.saveData,
    slowConnection: nav.connection?.effectiveType === '2g' || nav.connection?.effectiveType === 'slow-2g',
    lowMemory: typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 3,
    lowCpu: typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4,
  };
}

function resolveAdaptiveAnimationMode({
  allAnimations,
  animationProfile,
  isMobileViewport,
  prefersReducedMotion,
  performanceHints,
}: {
  allAnimations: boolean;
  animationProfile?: AnimationProfile;
  isMobileViewport: boolean;
  prefersReducedMotion: boolean;
  performanceHints: DevicePerformanceHints;
}): ResolvedAnimationMode {
  if (!allAnimations) return 'off';
  if (prefersReducedMotion) return 'off';
  if (animationProfile === 'off') return 'off';
  if (animationProfile === 'lite') return 'lite';
  if (animationProfile === 'full') return 'full';
  if (
    isMobileViewport ||
    performanceHints.saveData ||
    performanceHints.slowConnection ||
    performanceHints.lowMemory ||
    performanceHints.lowCpu
  ) {
    return 'lite';
  }
  return 'full';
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
      triggerHaptic('success');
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

  // Celebração mais curta: fecha sozinha em 4 s, com voltar ou Esc, e anima a saída (M8).
  useModalDismiss(!!levelUpData, () => setLevelUpData(null));
  useEffect(() => {
    if (!levelUpData) return;
    const timer = window.setTimeout(() => setLevelUpData(null), 4000);
    return () => window.clearTimeout(timer);
  }, [levelUpData]);

  return (
    <AnimatePresence>
      {levelUpData && (
      <motion.div
        key="level-up-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-500 flex items-center justify-center p-4 theme-overlay-backdrop"
        style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(12px)' }}
        onClick={() => setLevelUpData(null)}
      >
        <motion.div
          key="level-up-card"
          initial={{ scale: 0.6, opacity: 0, y: 40 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={softSpring}
          onClick={e => e.stopPropagation()}
          className={cn(
            glassCardClass,
            "relative w-full max-w-sm p-8 flex flex-col items-center gap-4 text-center overflow-hidden"
          )}
        >
          {/* Animated shimmer background */}
          <div className="absolute inset-0 pointer-events-none" />
          <motion.div
            animate={{ rotate: [0, 10, -10, 5, -5, 0] }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-6xl"
          >
            {levelUpData.icon}
          </motion.div>
          <div>
            <div className="text-xs font-bold text-gd mb-2">Subiu de nível!</div>
            <h2 className="text-3xl font-serif font-black text-dk dark:text-white">{levelUpData.to}</h2>
            <p className="text-sm text-gr dark:text-white/60 mt-2">
              Parabéns! Você evoluiu de <strong className="text-gd">{levelUpData.from}</strong> para{' '}
              <strong className="text-gm">{levelUpData.to}</strong>.
            </p>
          </div>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
            className="h-1.5 bg-gd rounded-full"
          />
          <button
            onClick={() => setLevelUpData(null)}
            className="mt-2 px-8 py-3 bg-gd text-white font-black rounded-2xl shadow-lg hover:opacity-90 transition-all hover:-translate-y-0.5"
          >
            <Sparkles size={16} className="inline mr-2" />
            Incrível!
          </button>
          <button
            onClick={() => setLevelUpData(null)}
            aria-label="Fechar"
            className="absolute top-4 right-4 text-gr hover:text-dk transition-colors"
          >
            <X size={18} />
          </button>
        </motion.div>
      </motion.div>
      )}
    </AnimatePresence>
  );
}

const PageRouteFallback = () => (
  <div className="min-h-[180px] w-full" aria-hidden="true" />
);

// Títulos do topo: src/data/core/nav-items.ts (fonte única da navegação).
const PTITLES = PAGE_TITLES;



// Mode mode transition removed.
function AppContent() {
  const { state, isDataLoaded, isAuthReady, user, isDeveloper, error, setError } = useAppContext();
  const { playSound } = useSoundContext();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [emergencyAccess, setEmergencyAccess] = useState(() => window.location.hash === '#/emergencia');
  useEffect(() => {
    const update = () => setEmergencyAccess(window.location.hash === '#/emergencia');
    window.addEventListener('hashchange', update);
    // Load the emergency module while online so it remains usable offline.
    void loadCrisisModePage().catch(() => undefined);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  const tabHistoryRef = useRef<string[]>([]);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [showLoadingOverlay, setShowLoadingOverlay] = useState(false);
  
  const activeTabRef = useRef(activeTab);
  const performanceHints = useMemo(() => getDevicePerformanceHints(), []);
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
    if (typeof window === 'undefined') return;

    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setPrefersReducedMotion(media.matches);
    updatePreference();
    media.addEventListener('change', updatePreference);
    return () => media.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    const vv = (window as Window & { visualViewport?: VisualViewport }).visualViewport;
    if (!vv) return;
    const update = () => {
      const kbh = Math.max(0, window.innerHeight - vv.offsetTop - vv.height);
      document.documentElement.style.setProperty('--vkb-h', `${kbh}px`);
    };
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => { vv.removeEventListener('resize', update); vv.removeEventListener('scroll', update); };
  }, []);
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

  const navigateToTab = useCallback((tab: string) => {
    if (tab === activeTabRef.current) return;
    TAB_PREFETCHERS[tab]?.().catch(() => undefined);
    try { window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); } catch { window.scrollTo(0, 0); }
    startTransition(() => {
      setActiveTab(tab);
    });
  }, []);

  const handleSetActiveTab = useCallback((tab: string) => {
    if (tab === activeTabRef.current) return;
    playSound('UI');
    tabHistoryRef.current.push(activeTabRef.current);
    if (tabHistoryRef.current.length > 40) {
      tabHistoryRef.current = tabHistoryRef.current.slice(-40);
    }
    navigateToTab(tab);
  }, [navigateToTab, playSound]);

  const handleGoBack = useCallback(() => {
    const prev = tabHistoryRef.current.pop();
    const target = (prev && prev !== activeTabRef.current)
      ? prev
      : activeTabRef.current !== 'dashboard'
        ? 'dashboard'
        : null;

    if (!target) return;
    navigateToTab(target);
  }, [navigateToTab]);

  const handleAppBackRequest = useCallback(() => {
    if (typeof window === 'undefined') return;
    const event = new CustomEvent('app-back-request', { cancelable: true });
    window.dispatchEvent(event);
    if (!event.defaultPrevented) {
      handleGoBack();
    }
  }, [handleGoBack]);
  const [activeSubTab, setActiveSubTab] = useState<string | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const resolvedAnimationMode = useMemo(
    () =>
      resolveAdaptiveAnimationMode({
        allAnimations: state.settings.allAnimations !== false,
        animationProfile: state.settings.animationProfile,
        isMobileViewport,
        prefersReducedMotion,
        performanceHints,
      }),
    [
      isMobileViewport,
      performanceHints,
      prefersReducedMotion,
      state.settings.allAnimations,
      state.settings.animationProfile,
    ],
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
  const shouldTrapBrowserBack = isMobileViewport || isAndroidNative;
  const dispatchSystemNotification = useCallback((payload: {
    key: string;
    title: string;
    body: string;
    icon?: string;
  }) => {
    if (!user) return;
    void sendNotification(payload, { scope: user.uid, sound: state.settings?.notificationSound, vibrate: notificationVibrationPattern });
  }, [notificationVibrationPattern, state.settings?.notificationSound, user?.uid]);

  useEffect(() => {
    if (!isAndroidNative) return;

    let listener: PluginListenerHandle | null = null;
    let disposed = false;
    void CapApp.addListener('backButton', () => {
      handleAppBackRequest();
    }).then((subscription) => {
      if (disposed) {
        void subscription.remove();
        return;
      }
      listener = subscription;
    }).catch(() => undefined);

    return () => {
      disposed = true;
      if (listener) listener.remove();
    };
  }, [isAndroidNative, handleAppBackRequest]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!shouldTrapBrowserBack) return;

    const asHistoryObject = (stateValue: unknown): Record<string, unknown> => {
      return stateValue && typeof stateValue === 'object' && !Array.isArray(stateValue)
        ? { ...(stateValue as Record<string, unknown>) }
        : {};
    };

    const pushBackGuard = () => {
      const currentState = asHistoryObject(window.history.state);
      if (currentState[APP_BACK_GUARD_STATE_KEY]) return;

      window.history.pushState({
        ...currentState,
        [APP_HISTORY_STATE_KEY]: true,
        [APP_BACK_GUARD_STATE_KEY]: true,
      }, '', window.location.href);
    };

    const currentState = asHistoryObject(window.history.state);
    if (!currentState[APP_HISTORY_STATE_KEY]) {
      window.history.replaceState({
        ...currentState,
        [APP_HISTORY_STATE_KEY]: true,
        [APP_BACK_GUARD_STATE_KEY]: false,
      }, '', window.location.href);
    }
    pushBackGuard();

    const handlePopState = () => {
      handleAppBackRequest();
      window.setTimeout(pushBackGuard, 0);
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [handleAppBackRequest, shouldTrapBrowserBack]);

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

  // Solicitar permissão de notificações quando usuário está logado e notificações não estão ativadas
  useEffect(() => {
    // Só executa quando app carregou, usuário está logado e é Android nativo
    if (showLoading || !user || !isAndroidNative) return;

    const requestNotificationPermission = async () => {
      // Aguarda 3 segundos após carregamento para não interromper experiência
      await new Promise(resolve => setTimeout(resolve, 3000));
      const permission = await requestNotificationPermissionIfDefault();
      if (permission !== 'unsupported') {
        // Permissão pedida; o resultado já fica no serviço de notificações.
      }
    };

    void requestNotificationPermission();
  }, [showLoading, user, isAndroidNative]);

  useEffect(() => {
    if (!user || showLoading) return;
    if (!shouldPrefetchRoutes() || isLiteAnimations) return;

    let cancelled = false;
    const prefetchers = IDLE_PREFETCHERS.slice(0, isMobileViewport ? 2 : 4);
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

    // Pre-load exercises.json during idle time (821 KB, out of main bundle).
    const cancelExerciseLoad = runWhenIdle(() => {
      if (!cancelled) prefetchExerciseCatalog();
    });
    cancelers.push(cancelExerciseLoad);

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
    root.classList.toggle('perf-reduced-motion', prefersReducedMotion);
    root.setAttribute('data-motion-mode', resolvedAnimationMode);
    root.setAttribute('data-animation-profile', state.settings.animationProfile || 'auto');

    const motionFast = animationsDisabled ? '0ms' : isLiteAnimations ? '90ms' : '150ms';
    const motionPage = animationsDisabled ? '0ms' : isLiteAnimations ? '100ms' : '160ms';
    const motionPanel = animationsDisabled ? '0ms' : isLiteAnimations ? '120ms' : '200ms';
    root.style.setProperty('--motion-fast', motionFast);
    root.style.setProperty('--motion-page', motionPage);
    root.style.setProperty('--motion-panel', motionPanel);

    return () => {
      root.classList.remove('no-animations');
      root.classList.remove('perf-lite');
      root.classList.remove('perf-mobile');
      root.classList.remove('perf-reduced-motion');
      root.removeAttribute('data-motion-mode');
      root.removeAttribute('data-animation-profile');
      root.style.removeProperty('--motion-fast');
      root.style.removeProperty('--motion-page');
      root.style.removeProperty('--motion-panel');
    };
  }, [
    animationsDisabled,
    isLiteAnimations,
    isMobileViewport,
    prefersReducedMotion,
    resolvedAnimationMode,
    state.settings.animationProfile,
  ]);


  // Daily reminder engine
  useEffect(() => {
    const handlePreloadError = (event: Event) => {
      event.preventDefault();
      const key = `flexoramind:preload-retry:${__APP_VERSION__}`;
      if (navigator.onLine && !sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1');
        window.location.reload();
      } else setError('Não foi possível carregar esta tela. Verifique sua conexão e tente novamente.');
    };
    window.addEventListener('vite:preloadError', handlePreloadError);
    return () => window.removeEventListener('vite:preloadError', handlePreloadError);
  }, []);

  useEffect(() => {
    return startNotifications(() => user ? reminderStateRef.current : null, {
      scope: user?.uid || 'signed-out', sound: state.settings?.notificationSound, vibrate: notificationVibrationPattern,
    });
  }, [user?.uid, state.reminders, state.supplementLogs, state.settings?.notifications, state.settings?.hydrationReminders, state.settings?.notificationSound, notificationVibrationPattern]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let inactivityTimer: number | null = null;
    let lastResetAt = 0;

    const scheduleInactivityTimer = () => {
      if (inactivityTimer) clearTimeout(inactivityTimer);
      inactivityTimer = window.setTimeout(() => {
        if (!state.settings?.notifications) return;

        dispatchSystemNotification({
          key: `inactivity:${localDateKey()}:${Math.floor(Date.now() / (15 * 60 * 1000))}`,
          title: 'Ei, não desista!',
          body: 'Você está inativo há algum tempo. Volte para continuar sua jornada no FlexoraMind!',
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
    if (!isNotificationGranted()) return;

    let cancelled = false;

    const handleComebackNotification = async () => {
      try {
        if (cancelled) return;

        const now = new Date();
        if (!shouldTriggerComebackReminder(state.lastLoginDate, now, 2)) return;
        if (!state.lastLoginDate) return;

        const lastLoginDay = dateKeyFromTimestamp(state.lastLoginDate);
        const sessionKey = `flexoramind:comeback:${localDateKey(now)}:${lastLoginDay}`;
        if (sessionStorage.getItem(sessionKey)) return;

        const diffDays = calendarDayDifference(localDateKey(now), lastLoginDay);
        dispatchSystemNotification({
          key: `comeback:${localDateKey(now)}:${lastLoginDay}`,
          title: 'Sentimos sua falta!',
          body: `Você não treina há ${diffDays} dias. Vamos retomar o foco hoje?`,
          icon: '/logo.svg',
        });
        sessionStorage.setItem(sessionKey, '1');
      } catch {
        // Keep silent when the lazy-loaded reminder engine fails.
      }
    };

    void handleComebackNotification();
    return () => {
      cancelled = true;
    };
  }, [dispatchSystemNotification, state.lastLoginDate, state.settings?.notifications]);



  const toggleSidebar = useCallback(() => {
    setIsSidebarCollapsed((prev) => !prev);
  }, []);

  const useDesktopPageLayout = DESKTOP_LAYOUT_TABS.has(activeTab);

  if (emergencyAccess) return <div className="min-h-screen bg-cr p-4">
    <a href="#" className="mb-4 inline-block rounded-xl border px-4 py-2">Voltar ao aplicativo</a>
    <PageErrorBoundary pageName="crise"><Suspense fallback={<PageRouteFallback />}><CrisisModePage /></Suspense></PageErrorBoundary>
  </div>;

  if (showLoading) {
    if (showLoadingOverlay) return <Loading isMobile={isMobileViewport} />;
    return <div className="w-full min-h-screen bg-cr" />;
  }

  return (
    <MotionConfig reducedMotion={animationsDisabled || isLiteAnimations ? "always" : "never"}>
    <div className="relative w-full min-h-screen overflow-x-hidden supports-[overflow:clip]:overflow-x-clip z-0">
      <ErrorDisplay error={error} onClear={() => setError(null)} />
      <SyncStatus />
      {!user && <a href="#/emergencia" className="fixed bottom-3 right-3 z-[100] rounded-xl bg-red-700 px-4 py-2 text-sm font-bold text-white shadow-lg">Preciso de ajuda agora</a>}
      
      {/* Global Level-Up celebration modal */}
      <LevelUpModal />
      {/* Global Badge unlock notification */}
      <BadgeToast />
      {/* Global Toast notifications */}
      <ToastContainer />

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
            "flex-1 pb-20 min-[1180px]:pb-0 min-h-screen flex flex-col transition-colors duration-500 max-w-full overflow-x-hidden supports-[overflow:clip]:overflow-x-clip",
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
              onGoBack={handleAppBackRequest}
            />
              {/* Nav content container - uses activeTab for specific class management */}
              <div className={cn(
                "app-content-frame flex-1 mx-auto w-full overflow-x-hidden supports-[overflow:clip]:overflow-x-clip transition-all duration-300",
                useDesktopPageLayout && "desktop-layout-frame",
                activeTab === 'passos'
                  ? "passos-tab-content px-0 pt-[64px] md:pt-[88px] max-w-none"
                  : "px-4 sm:px-6 md:px-8 lg:px-10 max-w-7xl lg:max-w-none",
                activeTab !== 'passos' && (
                  activeTab === 'treinos' ? "pt-0 md:pt-0" :
                  "pt-20 md:pt-32"
                )
              )}
              data-tab={activeTab}
              data-desktop-layout={useDesktopPageLayout ? 'true' : undefined}
              >
              {/* Mobile Brand Header */}
              {activeTab === 'dashboard' && (
                <div className="min-[1180px]:hidden flex items-center justify-start gap-0 mb-3 transition-all duration-500 animate-fade-down">
                  <svg width="64" height="64" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 rounded-2xl shadow-md bg-cr/50 p-2">
                    <defs>
                      <linearGradient id="logo-grad-mobile-left" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style={{ stopColor: 'var(--color-gm)', stopOpacity: 1 }} />
                        <stop offset="100%" style={{ stopColor: 'var(--color-gm)', stopOpacity: 0.7 }} />
                      </linearGradient>
                      <linearGradient id="logo-grad-mobile-right" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style={{ stopColor: 'var(--color-gd)', stopOpacity: 1 }} />
                        <stop offset="100%" style={{ stopColor: 'var(--color-gd)', stopOpacity: 0.7 }} />
                      </linearGradient>
                    </defs>
                    <g transform="translate(512,512)">
                      <path d="M 0,-450 A 450,450 0 0 0 0,450 Z" fill="url(#logo-grad-mobile-left)" />
                      <path d="M 0,450 A 450,450 0 0 0 0,-450 Z" fill="url(#logo-grad-mobile-right)" />
                      <line x1="0" y1="-450" x2="0" y2="450" stroke="#FFFFFF" strokeWidth="8" opacity="0.7" />
                      <g transform="translate(-220,0) scale(1.1)">
                        <rect x="-110" y="-12" width="220" height="24" rx="6" fill="#FFFFFF" />
                        <rect x="-125" y="-75" width="45" height="150" rx="12" fill="#FFFFFF" />
                        <rect x="80" y="-75" width="45" height="150" rx="12" fill="#FFFFFF" />
                        <rect x="-155" y="-55" width="30" height="110" rx="8" fill="#FFFFFF" opacity="0.85" />
                        <rect x="125" y="-55" width="30" height="110" rx="8" fill="#FFFFFF" opacity="0.85" />
                      </g>
                      <g transform="translate(220,0) scale(1.1)">
                        <path d="M 0,170 C 0,170 140,110 140,-30 C 140,-170 0,-210 0,-210 C 0,-210 -140,-170 -140,-30 C -140,110 0,170 0,170 Z" fill="#FFFFFF" />
                        <path d="M 0,170 L 0,-210" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.3" />
                      </g>
                    </g>
                  </svg>
                  <div className="font-serif text-dk dark:text-white font-black text-3xl tracking-tighter ml-[2px]">
                    Flexora<span className="text-routine-gradient">Mind</span>
                  </div>
                </div>
              )}

              <ThemeController />
              <EmailVerificationBanner />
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
                          : { opacity: 0, y: 6 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    animationsDisabled
                      ? { opacity: 1, y: 0 }
                      : isLiteAnimations
                        ? { opacity: 0 }
                        : activeTab === 'passos'
                          ? { opacity: 0, y: 0 }
                          : { opacity: 0, y: -6 }
                  }
                  transition={{ duration: animationsDisabled ? 0 : isLiteAnimations ? 0.07 : 0.12, ease: animationsDisabled || isLiteAnimations ? 'linear' : [0.22, 1, 0.36, 1] }}
                  className={cn(
                    "w-full app-page-shell",
                    useDesktopPageLayout && "desktop-layout-page",
                    activeTab === 'passos' && "passos-tab-active"
                  )}
                  data-tab={activeTab}
                  data-desktop-layout={useDesktopPageLayout ? 'true' : undefined}
                >
                  <PageErrorBoundary pageName={activeTab}>
                  <Suspense fallback={<PageRouteFallback />}>
                    {activeTab === 'dashboard' && <Dashboard setActiveTab={handleSetActiveTab} setSubTab={setActiveSubTab} />}
                    {activeTab === 'checklist' && <Checklist setActiveTab={handleSetActiveTab} />}
                    {activeTab === 'metas' && <Metas />}
                    {activeTab === 'xp' && <XPPage setActiveTab={handleSetActiveTab} setActiveSubTab={setActiveSubTab} />}
                    {activeTab === 'desafios' && <Desafios />}
                    {activeTab === 'saude' && <Saude activeSubTab={activeSubTab} setActiveSubTab={setActiveSubTab} setActiveTab={handleSetActiveTab} />}
                    {activeTab === 'passos' && <Passos setActiveTab={handleSetActiveTab} setActiveSubTab={setActiveSubTab} />}
                    {activeTab === 'mental' && <MentalPage setActiveTab={handleSetActiveTab} setActiveSubTab={setActiveSubTab} />}
                    {activeTab === 'diario' && <DiarioPage setActiveTab={handleSetActiveTab} setActiveSubTab={setActiveSubTab} />}
                    {activeTab === 'meditacao' && <MeditacaoPage />}
                    {activeTab === 'crise' && <CrisisModePage />}
                    {activeTab === 'sono' && <SleepTrackerPage setActiveTab={handleSetActiveTab} setActiveSubTab={setActiveSubTab} />}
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
                  </PageErrorBoundary>
                </motion.div>
              </AnimatePresence>
            </div>
            <ActiveTimersBar activeTab={activeTab} setActiveTab={handleSetActiveTab} />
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
        <SoundProvider>
          <BillingProvider>
            <TimerProvider>
              <StepsProvider>
                <AppContent />
                <UpgradeModal />
              </StepsProvider>
            </TimerProvider>
          </BillingProvider>
        </SoundProvider>
      </AppProvider>
    </ErrorBoundary>
  );
}
