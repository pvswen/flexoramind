import React from 'react';
import { Home, CheckSquare, Trophy, Heart, Book, Utensils, Calendar, Share2, Settings, User, BicepsFlexed, MessageCircle, Sparkles, Wind, Brain } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';
import Logo from '../assets/logo.svg?url';
import { useAppContext } from '../context/AppContext';

export const Sidebar = React.memo(({ 
  activeTab, 
  setActiveTab, 
  isCollapsed,
  toggleSidebar 
}: { 
  activeTab: string; 
  setActiveTab: (id: string) => void;
  isCollapsed: boolean;
  toggleSidebar: () => void;
}) => {
  const { state, setAppMode } = useAppContext();
  const { appMode } = state;

  const commonItems = React.useMemo(() => [
    { id: 'dashboard', icon: Home, label: 'Início' },
    { id: 'xp', icon: Trophy, label: 'Progresso' },
    { id: 'calendario', icon: Calendar, label: 'Agenda' },
    { id: 'compartilhar', icon: Share2, label: 'Compartilhar' },
    { id: 'perfil', icon: User, label: 'Meu Perfil' },
  ], [state.role]);

  const physicalItems = React.useMemo(() => [
    { id: 'saude', icon: Heart, label: 'Saúde' },
    { id: 'treinos', icon: BicepsFlexed, label: 'Treinos' },
    { id: 'refeicoes', icon: Utensils, label: 'Refeições' },
  ], []);

  const mentalItems = React.useMemo(() => [
    { id: 'mental', icon: Brain, label: 'Mente' },
    { id: 'diario', icon: Book, label: 'Diário de Humor' },
    { id: 'meditacao', icon: Wind, label: 'Meditação' },
  ], []);

  // For mobile, we want 6 key items based on mode
  const mobileItems = React.useMemo(() => appMode === 'physical' ? [
    { id: 'dashboard', icon: Home, label: 'Início' },
    { id: 'saude', icon: Heart, label: 'Saúde' },
    { id: 'treinos', icon: BicepsFlexed, label: 'Treinos' },
    { id: 'refeicoes', icon: Utensils, label: 'Refeições' },
    { id: 'calendario', icon: Calendar, label: 'Agenda' },
    { id: 'xp', icon: Trophy, label: 'Progresso' },
  ] : [
    { id: 'dashboard', icon: Home, label: 'Início' },
    { id: 'mental', icon: Brain, label: 'Mente' },
    { id: 'diario', icon: Book, label: 'Diário' },
    { id: 'meditacao', icon: Wind, label: 'Meditação' },
    { id: 'calendario', icon: Calendar, label: 'Agenda' },
    { id: 'xp', icon: Trophy, label: 'Progresso' },
  ], [appMode]);

  const renderNavItem = React.useCallback((item: any) => (
    <button
      key={item.id}
      onClick={() => setActiveTab(item.id)}
      className={cn(
        "flex items-center gap-3 px-3 py-2 lg:px-4 lg:py-3 rounded-[18px] cursor-pointer transition-colors duration-300 group relative overflow-hidden",
        activeTab === item.id 
          ? "bg-gd text-white shadow-shl"
          : "text-gr hover:bg-gray-100 hover:text-dk dark:text-white/30 dark:hover:bg-white/5 dark:hover:text-white/70"
      )}
    >
      <item.icon size={18} className={cn("shrink-0 transition-transform duration-300", activeTab === item.id ? "text-white dark:text-gl scale-110" : "group-hover:text-gd dark:group-hover:text-gl/50")} />
      <span className="text-[13px] lg:text-[14px] font-bold tracking-tight">{item.label}</span>
      {activeTab === item.id && (
        <motion.div layoutId="active-pill" className={cn("absolute left-0 w-1 h-6 rounded-r-full shadow-sh", "bg-white dark:bg-gl")} />
      )}
    </button>
  ), [activeTab, setActiveTab]);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={cn(
        "hidden md:flex flex-col w-[180px] lg:w-[260px] bg-white dark:bg-sb fixed h-full py-8 z-[60] overflow-y-auto scrollbar-hide border-r border-gray-200 dark:border-white/5 shadow-2xl transition-transform duration-500",
        isCollapsed ? "-translate-x-full" : "translate-x-0"
      )}>
        <div className="px-6 mb-8 flex items-center gap-3">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-9 h-9">
            <defs>
              <linearGradient id="logo-grad-side" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--theme-gd)" />
                <stop offset="100%" stopColor="var(--theme-gm)" />
              </linearGradient>
            </defs>
            <path d="M20 2C10.06 2 2 10.06 2 20C2 29.94 10.06 38 20 38C29.94 38 38 29.94 38 20C38 10.06 29.94 2 20 2ZM20 34C12.28 34 6 27.72 6 20C6 12.28 12.28 6 20 6C27.72 6 34 12.28 34 20C34 27.72 27.72 34 20 34Z" fill="url(#logo-grad-side)"/>
            <path d="M20 10C15 10 10 15 10 20C10 25 15 30 20 30C25 30 30 25 30 20C30 15 25 10 20 10ZM20 26C17.24 26 15 23.76 15 21C15 18.24 17.24 16 20 16C22.76 16 25 18.24 25 21C25 23.76 22.76 26 20 26Z" fill="url(#logo-grad-side)"/>
            <path d="M20 10V30" stroke="url(#logo-grad-side)" strokeWidth="2"/>
          </svg>
          <div className="flex flex-col items-start">
            <span className="text-[8px] font-black uppercase tracking-widest text-gd">BETA</span>
            <div className="font-serif text-dk dark:text-white font-black text-lg leading-tight tracking-tighter">
              Fit<span className={cn("transition-colors duration-500", "text-gd")}>Routine</span>
            </div>
          </div>
        </div>
        
        <nav className="flex flex-col px-3 gap-1">
          <p className="text-[9px] font-bold text-gr dark:text-white/20 uppercase tracking-[2px] px-4 mb-1 mt-2">Geral</p>
          {commonItems.map(renderNavItem)}

          {appMode === 'physical' ? (
            <>
              <p className="text-[9px] font-bold text-gr dark:text-white/20 uppercase tracking-[2px] px-4 mb-1 mt-4">Corpo</p>
              {physicalItems.map(renderNavItem)}
            </>
          ) : (
            <>
              <p className="text-[9px] font-bold text-gr dark:text-white/20 uppercase tracking-[2px] px-4 mb-1 mt-4">Mente</p>
              {mentalItems.map(renderNavItem)}
            </>
          )}
        </nav>

        <div className="mt-auto px-4 lg:px-6 pt-6 pb-4 border-t border-gray-200 dark:border-white/5 space-y-4">
          {/* Profile Widget - Desktop Only */}
          <div className="hidden lg:flex items-center gap-3 p-3 rounded-2xl bg-gp/40 dark:bg-white/5 border border-gd/10 dark:border-white/10">
            <div className="w-9 h-9 rounded-full bg-gd flex items-center justify-center text-white text-sm font-black shrink-0 overflow-hidden">
              {state.photoURL ? (
                <img src={state.photoURL} alt={state.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                state.name?.charAt(0).toUpperCase() || 'U'
              )}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[12px] font-bold text-dk dark:text-white truncate">{state.name}</span>
              <span className="text-[9px] text-gr dark:text-white/50 truncate">{appMode === 'physical' ? 'Modo Físico' : 'Modo Mental'}</span>
            </div>
          </div>
          <div className="bg-gp/30 dark:bg-gd/5 rounded-[20px] p-4 border border-gd/10 dark:border-gl/10 shadow-inner">
            <p className={cn("text-[9px] font-bold uppercase tracking-[3px] mb-2", "text-gd dark:text-gl")}>Status Atual</p>
            <p className="text-[11px] text-dk/70 dark:text-white/60 leading-relaxed italic font-medium">
              {appMode === 'physical' 
                ? "\"A consistência é o que transforma o comum em extraordinário.\""
                : "\"A paz interior é o novo sucesso.\""}
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Nav */}
      <nav className={cn(
        "md:hidden fixed bottom-0 left-0 w-full backdrop-blur-[40px] border-t border-t-white/40 dark:border-t-white/10 flex justify-between items-end pb-6 pt-3 px-2 sm:px-4 z-[110] shadow-[0_-20px_40px_rgba(0,0,0,0.08)] transition-colors duration-700 overflow-x-auto scrollbar-hide",
        "bg-white/60 dark:bg-black/50"
      )}>
        {mobileItems.map((item) => {
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "flex flex-col items-center justify-center transition-all duration-300 relative group h-16 min-w-[16%] flex-1",
                isActive 
                  ? "text-gd dark:text-gl" 
                  : "text-gr dark:text-white/40 hover:text-dk dark:hover:text-white"
              )}
            >
              <div className={cn(
                "flex items-center justify-center transition-transform duration-500 z-10",
                isActive ? "-translate-y-1 scale-110" : "translate-y-0"
              )}>
                <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} className="transition-transform duration-500" />
              </div>
              <span className={cn(
                "text-[7px] sm:text-[9.5px] font-black tracking-wider uppercase transition-all duration-500 mt-1.5 whitespace-nowrap opacity-100",
              )}>
                {item.label}
              </span>
              {isActive && (
                <motion.div 
                  layoutId="mobile-active-dot"
                  className="absolute bottom-1 w-1 h-1 rounded-full bg-gd dark:bg-gl shadow-sm" 
                />
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
});
