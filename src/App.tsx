import React, { useState, useEffect, lazy, Suspense, useRef, useCallback } from 'react';
import { AppProvider, useAppContext } from './context/AppContext';
import { useSoundContext, SoundProvider } from './context/SoundContext';
import { TimerProvider } from './context/TimerContext';
import { ThemeController } from './components/ThemeController';
import { cn } from './lib/utils';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { Loading } from './components/Loading';
import { LEVELS } from './constants';
import confetti from 'canvas-confetti';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { Brain, BicepsFlexed, MessageCircle, Trophy, Sparkles, X } from 'lucide-react';
import { glassCardClass } from './lib/utils';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ErrorDisplay } from './components/ErrorDisplay';
import { BadgeToast } from './components/BadgeToast';

// Lazy load pages for better performance on weak devices
const Dashboard = lazy(() => import('./pages/Dashboard').then(m => ({ default: m.Dashboard })));
const Checklist = lazy(() => import('./pages/Checklist').then(m => ({ default: m.Checklist })));
const XPPage = lazy(() => import('./pages/XPPage').then(m => ({ default: m.XPPage })));
const Saude = lazy(() => import('./pages/Saude').then(m => ({ default: m.Saude })));
const Passos = lazy(() => import('./pages/Passos').then(m => ({ default: m.Passos })));
const MentalPage = lazy(() => import('./pages/MentalPage').then(m => ({ default: m.MentalPage })));
const Treinos = lazy(() => import('./pages/Treinos').then(m => ({ default: m.Treinos })));
const Refeicoes = lazy(() => import('./pages/Refeicoes').then(m => ({ default: m.Refeicoes })));
const Calendario = lazy(() => import('./pages/Calendario').then(m => ({ default: m.Calendario })));
const Compartilhar = lazy(() => import('./pages/Compartilhar').then(m => ({ default: m.Compartilhar })));
const Config = lazy(() => import('./pages/Config').then(m => ({ default: m.Config })));
const Perfil = lazy(() => import('./pages/Perfil').then(m => ({ default: m.Perfil })));
const Onboarding = lazy(() => import('./pages/Onboarding').then(m => ({ default: m.Onboarding })));
const Sobre = lazy(() => import('./pages/Sobre').then(m => ({ default: m.Sobre })));
const Ajuda = lazy(() => import('./pages/Ajuda').then(m => ({ default: m.Ajuda })));
const NotificacoesAjuda = lazy(() => import('./pages/NotificacoesAjuda').then(m => ({ default: m.NotificacoesAjuda })));
const Changelog = lazy(() => import('./pages/Changelog').then(m => ({ default: m.Changelog })));
const Customizacao = lazy(() => import('./pages/Customizacao'));
const SleepTrackerPage = lazy(() => import('./components/SleepTracker').then(m => ({ default: m.SleepTracker })));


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
      // Confetti burst
      confetti({
        particleCount: 150,
        spread: 90,
        origin: { y: 0.4 },
        colors: ['#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'],
      });
      // Second burst
      setTimeout(() => {
        confetti({ particleCount: 80, spread: 120, origin: { y: 0.5, x: 0.2 } });
        confetti({ particleCount: 80, spread: 120, origin: { y: 0.5, x: 0.8 } });
      }, 300);
    }

    prevLevelIdx.current = newIdx;
  }, [state.xp]);

  if (!levelUpData) return null;

  return (
    <AnimatePresence>
      <motion.div
        key="level-up-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[500] flex items-center justify-center p-4"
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
            <div className="text-[10px] font-bold tracking-[3px] uppercase text-gd mb-2">✨ Subiu de Nível! ✨</div>
            <h2 className="text-3xl font-serif font-black text-dk dark:text-white">{levelUpData.to}</h2>
            <p className="text-sm text-gr dark:text-white/60 mt-2">
              Parabéns! Você evoluiu de <strong className="text-gd">{levelUpData.from}</strong> para{' '}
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
            Incrível!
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
  passos: 'Rastreio de Passos',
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
  sobre: 'O que é o ZenFit?',
  ajuda: 'Ajuda e Privacidade',
  'notificacoes-ajuda': 'Ativar Notificações',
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
  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);

  const handleSetActiveTab = useCallback((tab: string) => {
    playSound('UI');
    setPreviousTab(activeTabRef.current);
    setActiveTab(tab);
  }, [playSound]);
  const [activeSubTab, setActiveSubTab] = useState<string | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // 3-state smart render gate:
  //  1. Auth not resolved yet → show loading (brief, ~50ms from SDK cache)
  //  2. Auth resolved, no user → show Onboarding immediately (no data needed)
  //  3. Auth resolved, user exists → wait for Firestore data, then render
  const showLoading = !isAuthReady || (!!user && !isDataLoaded);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const media = window.matchMedia('(max-width: 768px)');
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


  // Handle global no-animations class
  useEffect(() => {
    if (state.settings.allAnimations === false) {
      document.documentElement.classList.add('no-animations');
    } else {
      document.documentElement.classList.remove('no-animations');
    }
  }, [state.settings.allAnimations]);

  // Hydration Reminder Logic
  useEffect(() => {
    const handlePreloadError = (event: any) => {
      window.location.reload();
    };
    window.addEventListener('vite:preloadError', handlePreloadError);
    return () => window.removeEventListener('vite:preloadError', handlePreloadError);
  }, []);

  useEffect(() => {
    if (state.settings?.hydrationReminders) {
      const intervalId = setInterval(() => {
        if (Notification.permission === 'granted') {
          new Notification('Hora de beber água!', {
            body: 'Mantenha-se hidratado para alcançar sua meta diária.',
            icon: '/droplet-icon.png',
            silent: !state.settings?.notificationSound,
            vibrate: (state.settings?.notificationVibration ? [200, 100, 200] : undefined) as any
          } as any);
        }
      }, 2 * 60 * 60 * 1000);
      return () => clearInterval(intervalId);
    }
  }, [state.settings?.hydrationReminders]);

  useEffect(() => {
    let inactivityTimer: NodeJS.Timeout;
    const resetInactivityTimer = () => {
      clearTimeout(inactivityTimer);
      inactivityTimer = setTimeout(() => {
        if ('Notification' in window && Notification.permission === 'granted' && state.settings?.notifications) {
          new Notification('Ei, não desista!', {
            body: 'Você está inativo há algum tempo. Volte para continuar sua jornada no ZenFit!',
            icon: '/logo.svg',
            silent: !state.settings?.notificationSound,
            vibrate: (state.settings?.notificationVibration ? [200, 100, 200] : undefined) as any
          } as any);
        }
      }, 15 * 60 * 1000);
    };

    window.addEventListener('mousemove', resetInactivityTimer);
    window.addEventListener('keypress', resetInactivityTimer);
    window.addEventListener('touchstart', resetInactivityTimer);
    resetInactivityTimer();
    
    if (state.lastLoginDate) {
      const lastLogin = new Date(state.lastLoginDate);
      const now = new Date();
      const diffDays = Math.floor((now.getTime() - lastLogin.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays >= 2 && 'Notification' in window && Notification.permission === 'granted' && state.settings?.notifications) {
        new Notification('Sentimos sua falta!', {
          body: `Você não treina há ${diffDays} dias. Vamos retomar o foco hoje?`,
          icon: '/logo.svg'
        });
      }
    }
    
    return () => {
      clearTimeout(inactivityTimer);
      window.removeEventListener('mousemove', resetInactivityTimer);
      window.removeEventListener('keypress', resetInactivityTimer);
      window.removeEventListener('touchstart', resetInactivityTimer);
    };
  }, [state.settings?.notifications]);



  if (showLoading) {
    if (showLoadingOverlay) return <Loading isMobile={isMobileViewport} />;
    return <div className="w-full min-h-screen bg-cr" />;
  }

  const toggleSidebar = useCallback(() => {
    setIsSidebarCollapsed((prev) => !prev);
  }, []);

  return (
    <MotionConfig reducedMotion={state.settings.allAnimations === false ? "always" : "never"}>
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
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="w-full h-screen"
        >
          <Suspense fallback={<Loading isMobile={isMobileViewport} />}>
            <Onboarding onComplete={() => setActiveTab('sobre')} />
          </Suspense>
        </motion.div>
      ) : (
        <motion.div
          key="main-app"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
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
            "flex-1 pb-20 md:pb-0 min-h-screen flex flex-col transition-colors duration-500 max-w-full overflow-x-hidden",
            isSidebarCollapsed ? "md:ml-0 w-full" : "md:ml-[210px] lg:ml-[260px] md:w-[calc(100%-210px)] lg:w-[calc(100%-260px)] w-full"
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
                "flex-1 px-4 sm:px-6 md:px-8 lg:px-10 max-w-7xl lg:max-w-none mx-auto w-full overflow-x-hidden transition-all duration-300",
                ['treinos', 'sobre'].includes(activeTab) ? "pt-0 md:pt-0" : 
                activeTab === 'checklist' ? "pt-16 md:pt-24" : 
                "pt-20 md:pt-32"
              )}>
              {/* Mobile Brand Header */}
              {activeTab === 'dashboard' && (
                <div className="md:hidden flex items-center justify-start gap-0 mb-3 transition-all duration-500 animate-fade-down">
                  <svg width="64" height="64" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-16 h-16 rounded-2xl shadow-md bg-cr/50 p-2">
                    <defs>
                      <linearGradient id="logo-grad-mobile" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style={{ stopColor: '#2EC4B6', stopOpacity: 1 }} />
                        <stop offset="100%" style={{ stopColor: '#3A86FF', stopOpacity: 1 }} />
                      </linearGradient>
                    </defs>
                    <path d="M20 2C10.06 2 2 10.06 2 20C2 29.94 10.06 38 20 38C29.94 38 38 29.94 38 20C38 10.06 29.94 2 20 2ZM20 34C12.28 34 6 27.72 6 20C6 12.28 12.28 6 20 6C27.72 6 34 12.28 34 20C34 27.72 27.72 34 20 34Z" fill="url(#logo-grad-mobile)"/>
                    <path d="M20 10C15 10 10 15 10 20C10 25 15 30 20 30C25 30 30 25 30 20C30 15 25 10 20 10ZM20 26C17.24 26 15 23.76 15 21C15 18.24 17.24 16 20 16C22.76 16 25 18.24 25 21C25 23.76 22.76 26 20 26Z" fill="url(#logo-grad-mobile)"/>
                    <path d="M20 10V30" stroke="url(#logo-grad-mobile)" strokeWidth="2"/>
                  </svg>
                  <div className="font-serif text-dk dark:text-white font-black text-3xl tracking-tighter ml-[2px] flex items-center gap-2">
                    <span>Zen<span className="text-routine-gradient">Fit</span></span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-[#3A86FF]/10 text-[#3A86FF] font-sans tracking-widest uppercase font-black border border-[#3A86FF]/20 mt-1">BETA</span>
                  </div>
                </div>
              )}

              <ThemeController />
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.1, ease: 'linear' }}
                  className="w-full"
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
                    {activeTab === 'notificacoes-ajuda' && <NotificacoesAjuda onBack={() => handleSetActiveTab('config')} />}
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
        <SoundProvider>
          <TimerProvider>
            <AppContent />
          </TimerProvider>
        </SoundProvider>
      </AppProvider>
    </ErrorBoundary>
  );
}
