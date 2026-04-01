import { Menu, X, Settings, Search, BicepsFlexed, MessageCircle, ArrowLeft, User, LogOut, Palette } from 'lucide-react';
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
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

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
      "fixed top-0 flex items-center justify-between px-1.5 md:px-6 py-3 h-[64px] md:h-[80px] z-50 backdrop-blur-2xl transition-all duration-700",
      "bg-cr/70 border-b border-gl/20 shadow-[0_4px_30px_rgba(0,0,0,0.05)]",
      isSidebarCollapsed ? "w-full left-0" : "w-full md:w-[calc(100%-180px)] lg:w-[calc(100%-260px)] left-0 md:left-[180px] lg:left-[260px]"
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
                  <div className="flex items-center gap-1.5 h-5">
                    <AnimatePresence mode="popLayout">
                        <motion.h2
                          key="mode-title"
                          initial={{ y: 20, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: -20, opacity: 0 }}
                          className="font-serif text-[15px] text-dk dark:text-dk font-bold leading-tight"
                        >
                          {appMode === 'physical' ? 'Modo Físico' : 'Modo Mental'}
                        </motion.h2>
                    </AnimatePresence>
                  </div>
                  <p className="text-[10px] text-grl dark:text-gr mt-px leading-none">— {formattedDate}</p>
                </div>
              </div>
            </div>

            {/* Mode Switcher - Desktop/Tablet */}
            <div className="hidden md:flex items-center bg-sb p-1 rounded-2xl border border-black/5 dark:border-white/10 ml-4 relative">
              <motion.div 
                layoutId="mode-bg"
                className={cn(
                  "absolute inset-y-1 rounded-xl shadow-lg transition-transform duration-500 bg-gd",
                  appMode === 'physical' ? "left-1 w-[calc(50%-4px)]" : "left-[calc(50%+1px)] w-[calc(50%-4px)]"
                )}
              />
              <button
                onClick={() => setAppMode('physical')}
                className={cn(
                  "flex items-center gap-2 px-3 lg:px-4 py-1.5 rounded-xl text-[12px] font-black transition-all duration-300 relative z-10",
                  appMode === 'physical' ? "text-white" : "text-gr hover:text-dk dark:text-white/40 dark:hover:text-white"
                )}
              >
                <BicepsFlexed size={14} />
                <span className="hidden md:inline">Físico</span>
              </button>
              <button
                onClick={() => setAppMode('mental')}
                className={cn(
                  "flex items-center gap-2 px-3 lg:px-4 py-1.5 rounded-xl text-[12px] font-black transition-all duration-300 relative z-10",
                  appMode === 'mental' ? "text-white" : "text-gr hover:text-dk dark:text-white/40 dark:hover:text-white"
                )}
              >
                <MessageCircle size={14} />
                <span className="hidden md:inline">Mental</span>
              </button>
            </div>

            {/* Desktop Search Bar - Flex Centered */}
            <div className={cn("hidden lg:flex flex-1 justify-center px-4 min-w-0", isMobileSearchOpen && "hidden")}>
              <div className="w-full max-w-xl lg:max-w-2xl flex justify-center">
                <SearchBar setActiveTab={setActiveTab} className="w-full" isOpen={true} hideCloseButton={true} />
              </div>
            </div>

            <div className={cn("flex items-center gap-1.5 shrink-0", isMobileSearchOpen && "hidden")}>
              {/* Mobile/Tablet Actions */}
              <div className="flex items-center gap-2">
                {/* Switcher only on Mobile */}
                <div className="md:hidden flex items-center bg-black/5 dark:bg-white/5 p-1 rounded-2xl border border-black/5 dark:border-white/10 relative">
                  <motion.div 
                    layoutId="mode-bg-mobile"
                    className={cn(
                      "absolute inset-y-1 rounded-xl shadow-lg transition-all duration-500 bg-gd",
                      appMode === 'physical' ? "left-1 w-[calc(50%-4px)]" : "left-[calc(50%+1px)] w-[calc(50%-4px)]"
                    )}
                  />
                  <button
                    onClick={() => setAppMode('physical')}
                    className={cn(
                      "flex items-center justify-center rounded-xl transition-all duration-300 relative z-10",
                      activeTab !== 'dashboard' ? "w-8 h-6" : "w-12 h-8",
                      appMode === 'physical' ? "text-white" : "text-gr hover:text-dk dark:text-white/40 dark:hover:text-white"
                    )}
                  >
                    <BicepsFlexed size={activeTab !== 'dashboard' ? 12 : 14} />
                  </button>
                  <button
                    onClick={() => setAppMode('mental')}
                    className={cn(
                      "flex items-center justify-center rounded-xl transition-all duration-300 relative z-10",
                      activeTab !== 'dashboard' ? "w-8 h-6" : "w-12 h-8",
                      appMode === 'mental' ? "text-white" : "text-gr hover:text-dk dark:text-white/40 dark:hover:text-white"
                    )}
                  >
                    <MessageCircle size={activeTab !== 'dashboard' ? 12 : 14} />
                  </button>
                </div>

                {/* Search Icon on Mobile & Tablet */}
                <button 
                  onClick={() => setIsMobileSearchOpen(true)}
                  className="lg:hidden p-1.5 sm:p-2 rounded-full hover:bg-dk/5 dark:hover:bg-white/5 text-dk/70 dark:text-white/70 transition-all active:scale-95 flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9"
                  aria-label="Pesquisar"
                >
                  <Search size={20} />
                </button>
              </div>
              


              <div className="relative">
                <button
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="flex items-center gap-2 lg:gap-3 ml-2 transition-transform active:scale-95 relative z-50"
                  aria-label="Ir para o perfil"
                >
                  {/* Desktop User Info */}
                  <div className="hidden lg:flex items-center gap-1.5">
                    <span className="text-sm font-bold text-dk dark:text-white max-w-[120px] truncate leading-none">{state.name}</span>
                    {state.customization?.activeBadge && (
                      <div className="w-4 h-4 text-gd shrink-0" title={BADGES.find(b => b.id === state.customization?.activeBadge)?.name}>
                        {BADGES.find(b => b.id === state.customization!.activeBadge)?.icon('currentColor')}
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

                <AnimatePresence>
                  {isProfileMenuOpen && (
                    <>
                      {/* Overlay */}
                      <div 
                        className="fixed inset-0 z-40" 
                        onClick={() => setIsProfileMenuOpen(false)} 
                      />
                      
                      {/* Dropdown */}
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full mt-3 w-64 bg-white/95 dark:bg-[#1a1c18]/95 backdrop-blur-md border border-black/5 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.12)] rounded-3xl overflow-hidden z-50 origin-top-right"
                      >
                        <div className="p-4 border-b border-black/5 dark:border-white/5 bg-black/5 dark:bg-white/5">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-full overflow-hidden border border-black/10 dark:border-white/10 shadow-sm shrink-0">
                              {state.photoURL ? (
                                <img src={state.photoURL} alt={state.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              ) : (
                                <div className="w-full h-full bg-gd flex items-center justify-center text-white text-base font-bold">
                                  {state.name.charAt(0).toUpperCase()}
                                </div>
                              )}
                            </div>
                            <div className="flex flex-col items-start min-w-0">
                              <div className="flex items-center gap-1.5 w-full">
                                <p className="text-[15px] font-bold text-dk dark:text-white truncate">{state.name}</p>
                                {state.customization?.activeBadge && (
                                  <div className="w-4 h-4 text-gd shrink-0" title={BADGES.find(b => b.id === state.customization?.activeBadge)?.name}>
                                    {BADGES.find(b => b.id === state.customization!.activeBadge)?.icon('currentColor')}
                                  </div>
                                )}
                              </div>
                              <p className="text-xs text-gr font-medium truncate w-full mt-0.5">
                                {state.height > 0 ? `${state.height}cm` : '-- cm'} • {state.weight > 0 ? `${state.weight}kg` : '-- kg'}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="p-1.5 space-y-0.5">
                          <button
                            onClick={() => {
                              setIsProfileMenuOpen(false);
                              setActiveTab('perfil');
                            }}
                            className="w-full flex items-center gap-3.5 px-3.5 py-3 text-sm font-bold text-dk dark:text-white/90 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl transition-colors"
                          >
                            <User size={16} className="text-gd" /> Editar Perfil
                          </button>
                          <button
                            onClick={() => {
                              setIsProfileMenuOpen(false);
                              setActiveTab('customizacao');
                            }}
                            className="w-full flex items-center gap-3.5 px-3.5 py-3 text-sm font-bold text-dk dark:text-white/90 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl transition-colors"
                          >
                            <Palette size={16} className="text-gd" /> Editar Temas
                          </button>
                          
                          <button
                            onClick={() => {
                              setIsProfileMenuOpen(false);
                              setActiveTab('config');
                            }}
                            className="w-full flex items-center gap-3.5 px-3.5 py-3 text-sm font-bold text-dk dark:text-white/90 hover:bg-black/5 dark:hover:bg-white/10 rounded-xl transition-colors"
                          >
                            <Settings size={16} className="text-gr" /> Configurações
                          </button>
                          
                          <div className="h-px w-full bg-black/5 dark:bg-white/5 my-1.5" />
                          
                          <button
                            onClick={() => {
                              setIsProfileMenuOpen(false);
                              logout();
                            }}
                            className="w-full flex items-center gap-3.5 px-3.5 py-3 text-sm font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-colors group"
                          >
                            <LogOut size={16} className="group-hover:translate-x-1 transition-transform" /> Sair da conta
                          </button>
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

