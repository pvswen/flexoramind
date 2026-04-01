import React, { useState, useEffect, lazy, Suspense, useRef } from 'react';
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

// Lazy load pages for better performance on weak devices
const Dashboard = lazy(() => import('./pages/Dashboard').then(m => ({ default: m.Dashboard })));
const Checklist = lazy(() => import('./pages/Checklist').then(m => ({ default: m.Checklist })));
const XPPage = lazy(() => import('./pages/XPPage').then(m => ({ default: m.XPPage })));
const Saude = lazy(() => import('./pages/Saude').then(m => ({ default: m.Saude })));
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
  dashboard: 'Início',
  checklist: 'Checklist Diário',
  xp: 'Progresso',
  saude: 'Saúde',
  mental: 'Mente',
  diario: 'Diário de Reflexão',
  meditacao: 'Meditação',
  treinos: 'Treinos',
  refeicoes: 'Plano de Refeições',
  calendario: 'Agenda',
  compartilhar: 'Compartilhar',
  config: 'Configurações',
  perfil: 'Meu Perfil',
  sobre: 'O que é o FitRoutine?',
  ajuda: 'Ajuda e Privacidade',
  'notificacoes-ajuda': 'Ativar Notificações',
  changelog: 'Notas de Atualização',
  customizacao: 'Customização',
  sono: 'Rastreador de Sono',
};

const PHYSICAL_TABS = ['dashboard', 'xp', 'saude', 'treinos', 'refeicoes', 'calendario', 'compartilhar', 'perfil', 'config', 'sobre', 'ajuda', 'notificacoes-ajuda', 'checklist', 'changelog', 'customizacao', 'sono'];
const MENTAL_TABS = ['dashboard', 'xp', 'mental', 'diario', 'meditacao', 'calendario', 'compartilhar', 'perfil', 'config', 'sobre', 'ajuda', 'notificacoes-ajuda', 'saude', 'changelog', 'customizacao', 'sono'];

function ModeTransitionOverlay({ mode }: { mode: string }) {
  const { state } = useAppContext();
  const [isVisible, setIsVisible] = useState(false);
  const lastMode = useRef(mode);

  useEffect(() => {
    if (mode !== lastMode.current) {
      lastMode.current = mode;
      setIsVisible(true);
      const timer = setTimeout(() => setIsVisible(false), 400); // Overlay disappears faster
      return () => clearTimeout(timer);
    }
  }, [mode]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key={mode}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className={cn(
            "fixed inset-0 z-[200] pointer-events-none flex items-center justify-center backdrop-blur-md",
            state.customization?.themeId === 'default' || !state.customization?.themeId
              ? (mode === 'physical' ? "bg-amber-500/10" : "bg-blue-600/10")
              : "bg-black/20"
          )}
          style={{ willChange: 'opacity', transform: 'translateZ(0)' }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.15 }}
            className={cn(
              "mode-overlay-card p-8 rounded-[40px] shadow-2xl flex flex-col items-center gap-4 border border-white/20",
              (state.customization?.themeId === 'default' || !state.customization?.themeId)
                ? (mode === 'physical' 
                    ? "bg-amber-500 text-white shadow-amber-500/40" 
                    : "bg-blue-600 text-white shadow-blue-600/40")
                : "bg-cd text-dk shadow-shl"
            )}
            style={{ 
              willChange: 'opacity', 
              transform: 'translateZ(0)',
              borderColor: 'var(--theme-gl)'
            }}
          >
            <div className="p-4 bg-white/20 rounded-2xl">
              {mode === 'physical' ? <BicepsFlexed size={48} /> : <MessageCircle size={48} />}
            </div>
            <div className="text-center">
              <h2 className="text-2xl font-serif font-black uppercase tracking-widest mb-1">
                {mode === 'physical' ? 'Modo Físico' : 'Modo Mental'}
              </h2>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function AppContent() {
  const { state, isDataLoaded, user, isDeveloper, error, setError } = useAppContext();
  const { playSound } = useSoundContext();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [previousTab, setPreviousTab] = useState('dashboard');
  
  const handleSetActiveTab = (tab: string) => {
    playSound('UI');
    setPreviousTab(activeTab); // Track where we came from
    setActiveTab(tab);
  };
  const [activeSubTab, setActiveSubTab] = useState<string | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isPostSignupLoading, setIsPostSignupLoading] = useState(false);

  // Route Guard
  useEffect(() => {
    if (state.appMode === 'physical' && !PHYSICAL_TABS.includes(activeTab)) {
      handleSetActiveTab('dashboard');
    } else if (state.appMode === 'mental' && !MENTAL_TABS.includes(activeTab)) {
      handleSetActiveTab('dashboard');
    }
  }, [state.appMode, activeTab]);

  useEffect(() => {
    if (isDataLoaded) {
      const timer = setTimeout(() => setIsLoading(false), 500);
      return () => clearTimeout(timer);
    } else {
      setIsLoading(true);
    }
  }, [isDataLoaded]);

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
            body: 'Você está inativo há algum tempo. Volte para continuar sua jornada no FitRoutine!',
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

  useEffect(() => {
    if (isPostSignupLoading) {
      if (state.name) {
        const timer = setTimeout(() => setIsPostSignupLoading(false), 1500);
        return () => clearTimeout(timer);
      } else {
        const timer = setTimeout(() => setIsPostSignupLoading(false), 3000);
        return () => clearTimeout(timer);
      }
    }
  }, [state.name, isPostSignupLoading]);

  if (isLoading || isPostSignupLoading) {
    return <Loading />;
  }

  const toggleSidebar = () => setIsSidebarCollapsed(!isSidebarCollapsed);

  return (
    <MotionConfig reducedMotion={state.settings.allAnimations === false ? "always" : "never"}>
    <div className="relative w-full min-h-screen overflow-x-hidden z-0">
      <ErrorDisplay error={error} onClear={() => setError(null)} />
      
      {/* Global Level-Up celebration modal */}
      <LevelUpModal />

      <AnimatePresence mode="wait">
        {(!user && !isDeveloper) || !state.name ? (
        <motion.div
          key="onboarding"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="w-full h-screen"
        >
          <Suspense fallback={<Loading />}>
            <Onboarding onComplete={() => setIsPostSignupLoading(true)} />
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
          {/* Mode Transition Animation */}
          {state.settings.modeTransitionOverlay && (
            <ModeTransitionOverlay mode={state.appMode} />
          )}

          <Sidebar 
            activeTab={activeTab} 
            setActiveTab={handleSetActiveTab} 
            isCollapsed={isSidebarCollapsed} 
            toggleSidebar={toggleSidebar} 
          />
          <main className={cn(
            "flex-1 pb-20 md:pb-0 min-h-screen flex flex-col transition-colors duration-500 max-w-full overflow-x-hidden",
            isSidebarCollapsed ? "md:ml-0 w-full" : "md:ml-[180px] lg:ml-[260px] md:w-[calc(100%-180px)] lg:w-[calc(100%-260px)] w-full"
          )}>
            <Topbar 
              title={PTITLES[activeTab] || activeTab} 
              toggleSidebar={toggleSidebar} 
              isSidebarCollapsed={isSidebarCollapsed}
              setActiveTab={handleSetActiveTab}
              activeTab={activeTab}
              previousTab={previousTab}
            />
            <div className={cn(
              "flex-1 px-4 sm:px-6 md:p-10 max-w-7xl lg:max-w-none mx-auto w-full overflow-x-hidden transition-all duration-300",
              activeTab === 'treinos' ? "pt-0 md:pt-0" : "pt-20 md:pt-28"
            )}>
              <ThemeController />
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.1, ease: 'linear' }}
                  className="w-full"
                  style={{ willChange: 'opacity, transform', transform: 'translateZ(0)' }}
                >
                  <Suspense fallback={<Loading />}>
                    {activeTab === 'dashboard' && <Dashboard setActiveTab={handleSetActiveTab} setSubTab={setActiveSubTab} />}
                    {activeTab === 'checklist' && <Checklist setActiveTab={handleSetActiveTab} />}
                    {activeTab === 'xp' && <XPPage setActiveTab={handleSetActiveTab} />}
                    {activeTab === 'saude' && <Saude activeSubTab={activeSubTab} setActiveSubTab={setActiveSubTab} setActiveTab={handleSetActiveTab} />}
                    {activeTab === 'mental' && <MentalPage activeTab="mental" />}
                    {activeTab === 'diario' && <MentalPage activeTab="diario" />}
                    {activeTab === 'meditacao' && <MentalPage activeTab="meditacao" />}
                    {activeTab === 'sono' && <Calendario initialSubTab="sleep" setActiveTab={handleSetActiveTab} setActiveSubTab={setActiveSubTab} />}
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
