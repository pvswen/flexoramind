import { Menu, X, Search, ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAppContext } from '../context/AppContext';
import { useTimerContext } from '../context/TimerContext';
import { BADGES } from '../constants';
import { cn } from '../lib/utils';
import Logo from '../assets/logo.svg?url';
import { SearchBar } from './SearchBar';

export function Topbar({ 
  title, 
  toggleSidebar, 
  isSidebarCollapsed,
  setActiveTab,
  activeTab,
  previousTab
}: { 
  title: string;
  toggleSidebar: () => void;
  isSidebarCollapsed: boolean;
  setActiveTab: (tab: string) => void;
  activeTab: string;
  previousTab: string;
}) {
  const { state, setAppMode, logout } = useAppContext();
  const { pomodoro, selfCareTimer, workoutTimer } = useTimerContext();
  const { appMode } = state;
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const activeTimers = [];
  if (pomodoro?.running) {
    activeTimers.push({
      id: 'pomodoro',
      label: `Foco: ${formatTime(pomodoro.time)}`,
      onClick: () => {
        setAppMode('mental');
        setActiveTab(state.appMode === 'mental' ? 'diario' : 'checklist');
        setTimeout(() => {
          const el = document.getElementById('pomodoro-timer-card');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }
    });
  }
  if (selfCareTimer?.running) {
    activeTimers.push({
      id: 'selfcare',
      label: `Cuidado: ${formatTime(selfCareTimer.time)}`,
      onClick: () => {
        setAppMode('mental');
        setActiveTab('meditacao');
        setTimeout(() => {
          const el = document.getElementById('selfcare-timer-card');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }
    });
  }
  if (workoutTimer?.running) {
    activeTimers.push({
      id: 'workout',
      label: `Físico: ${formatTime(workoutTimer.time)}`,
      onClick: () => {
        setAppMode('physical');
        setActiveTab('treinos');
        setTimeout(() => {
          const el = document.getElementById('workout-timer-card');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }
    });
  }
  
  const today = new Date();
  const formattedDate = today.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <div className={cn(
      "fixed top-0 flex items-center justify-between px-4 md:px-6 lg:px-8 py-3 h-[64px] md:h-[88px] z-50 backdrop-blur-2xl transition-all duration-700",
      "bg-cr/80 border-b border-gl/20 shadow-[0_4px_30px_rgba(0,0,0,0.05)]",
      isSidebarCollapsed ? "w-full left-0" : "w-full md:w-[calc(100%-210px)] lg:w-[calc(100%-260px)] left-0 md:left-[210px] lg:left-[260px]"
    )}>
      <AnimatePresence mode="wait">
        {isMobileSearchOpen ? (
          <motion.div
            key="mobile-search"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="lg:hidden w-full flex items-center justify-center gap-2 px-2"
          >
            <SearchBar 
              setActiveTab={setActiveTab} 
              className="w-full max-w-md" 
              isOpen={true} 
              onClose={() => setIsMobileSearchOpen(false)} 
              hideCloseButton={false}
              variant="overlay"
            />
          </motion.div>
        ) : (
          <motion.div
            key="topbar-content"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex items-center justify-between w-full"
          >
            <div className={cn("flex items-center gap-1 md:gap-3 shrink-0", isMobileSearchOpen && "hidden md:flex")}>
              {/* Smart back button for Mobile/Tablet — goes to previous page, not always dashboard */}
              {activeTab !== 'dashboard' && (
                <button 
                  onClick={() => setActiveTab(previousTab !== activeTab ? previousTab : 'dashboard')}
                  className="md:hidden p-1 rounded-lg hover:bg-gp dark:hover:bg-white/5 text-gd dark:text-dk2 transition-all active:scale-95 -ml-1"
                  aria-label="Voltar"
                >
                  <ArrowLeft size={20} />
                </button>
              )}
              
              <button 
                onClick={toggleSidebar}
                className="hidden md:flex p-1 sm:p-1.5 rounded-lg hover:bg-gp dark:hover:bg-white/5 text-gd dark:text-dk2 transition-colors active:scale-95"
              >
                {isSidebarCollapsed ? <Menu size={18} /> : <X size={18} />}
              </button>
              <div className="flex items-center gap-2">
                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5 h-5 overflow-hidden">
                    <AnimatePresence mode="wait">
                        <motion.div
                          key={`title-${appMode}-${title}`}
                          initial={{ y: 15, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: -15, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="flex items-center gap-1.5 whitespace-nowrap"
                        >

                          <h2 className="font-serif text-[16px] sm:text-[18px] md:text-[21px] lg:text-[24px] text-dk dark:text-white font-black leading-tight tracking-tight">
                            {title}
                          </h2>
                        </motion.div>
                    </AnimatePresence>
                  </div>
                  <p className="text-[10px] text-grl dark:text-gr mt-px leading-none">— {formattedDate}</p>
                </div>
              </div>
            </div>



            {/* Shared Search Container - Flex Centered/Expanded */}
            <div className={cn("hidden min-[400px]:flex flex-1 items-center justify-center px-3 lg:px-4 min-w-0 transition-all", isMobileSearchOpen && "hidden")}>
              {/* Box for larger screens (min 400px) expansiva */}
              <div className="w-full lg:max-w-2xl">
                <SearchBar setActiveTab={setActiveTab} className="w-full" isOpen={true} hideCloseButton={true} />
              </div>
            </div>

            <div className={cn("flex items-center gap-1.5 shrink-0", isMobileSearchOpen && "hidden")}>
              {/* Icon for very small screens (< 400px) grudado no perfil */}
              <button 
                onClick={() => setIsMobileSearchOpen(true)}
                className="min-[400px]:hidden p-1.5 rounded-full hover:bg-dk/5 dark:hover:bg-white/5 text-dk/70 dark:text-white/70 transition-all active:scale-95 flex items-center justify-center w-8 h-8"
                aria-label="Pesquisar"
              >
                <Search size={20} />
              </button>

              {/* Profile Avatar — direct link to profile page */}
              <button
                onClick={() => setActiveTab('perfil')}
                className="flex md:hidden items-center gap-2 lg:gap-3 transition-transform active:scale-95 hover:opacity-80"
                aria-label="Ir para o perfil"
              >
                {/* User Name — visible on all sizes */}
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-dk dark:text-white leading-tight">{state.name.split(' ')[0]}</span>
                  {state.customization?.activeBadge && (
                    <div className="hidden lg:block w-4 h-4 text-gd shrink-0">
                      {BADGES.find(b => b.id === state.customization?.activeBadge)?.icon('currentColor')}
                    </div>
                  )}
                </div>
                <div className="w-8 h-8 rounded-full overflow-hidden border border-white/20 shadow-sm shrink-0">
                  {state.photoURL ? (
                    <img src={state.photoURL} alt={state.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-full h-full bg-gd flex items-center justify-center text-white text-xs font-bold">
                      {state.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

