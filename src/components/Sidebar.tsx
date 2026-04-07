import React, { useState } from 'react';
import { Home, Trophy, Heart, Book, Utensils, Calendar, Share2, Settings, User, BicepsFlexed, Wind, Brain, Palette, HelpCircle, Moon, CheckSquare, Footprints, Map, Menu as MenuIcon, X, LogOut } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { useAppContext } from '../context/AppContext';
import { BADGES } from '../data/core/badges';

const DESKTOP_GROUPS = [
  {
    title: 'Visao Geral',
    color: 'gd',
    items: [
      { id: 'dashboard', icon: Home, label: 'Inicio' },
      { id: 'calendario', icon: Calendar, label: 'Agenda Geral' },
    ],
  },
  {
    title: 'Saude',
    color: 'phys',
    items: [
      { id: 'treinos', icon: BicepsFlexed, label: 'Treinos' },
      { id: 'refeicoes', icon: Utensils, label: 'Refeicoes' },
      { id: 'checklist', icon: CheckSquare, label: 'Rotina' },
      { id: 'saude', icon: Heart, label: 'Saude' },
      { id: 'passos', icon: Footprints, label: 'Passos' },
    ],
  },
  {
    title: 'Mente',
    color: 'gd',
    items: [
      { id: 'diario', icon: Book, label: 'Diario de Humor' },
      { id: 'meditacao', icon: Wind, label: 'Meditacao' },
      { id: 'sono', icon: Moon, label: 'Balanco de Sono' },
      { id: 'mental', icon: Brain, label: 'Mente' },
    ],
  },
  {
    title: 'Desempenho Geral',
    color: 'gd',
    items: [{ id: 'xp', icon: Trophy, label: 'Progresso (XP)' }],
  },
  {
    title: 'Ferramentas Gerais',
    color: 'gd',
    items: [
      { id: 'perfil', icon: User, label: 'Meu Perfil' },
      { id: 'config', icon: Settings, label: 'Configuracoes' },
      { id: 'customizacao', icon: Palette, label: 'Temas' },
      { id: 'compartilhar', icon: Share2, label: 'Compartilhar' },
      { id: 'ajuda', icon: HelpCircle, label: 'Ajuda e Privacidade' },
    ],
  },
];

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
  const { state, logout } = useAppContext();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const activeBadge = React.useMemo(
    () => BADGES.find((badge) => badge.id === state.customization?.activeBadge),
    [state.customization?.activeBadge],
  );

  const renderNavItem = React.useCallback((item: any, groupColor: string = 'gd') => {
    const isActive = activeTab === item.id;
    const isPhys = groupColor === 'phys';
    return (
      <button
        key={item.id}
        onClick={() => {
          setActiveTab(item.id);
          setIsMobileMenuOpen(false);
        }}
        className={cn(
          "w-full flex items-center gap-3 px-3 py-2.5 lg:px-4 lg:py-2.5 rounded-xl cursor-pointer transition-all duration-200 group relative overflow-hidden text-left",
          isActive
            ? isPhys
              ? "bg-[color:var(--color-phys)]/10 text-[color:var(--color-phys)] shadow-md font-bold"
              : "bg-gd text-white shadow-md font-bold"
            : "text-gr hover:bg-black/5 hover:text-dk dark:text-white/40 dark:hover:bg-white/5 dark:hover:text-white/80 font-medium"
        )}
      >
        <item.icon size={17} className={cn("shrink-0 transition-transform duration-200",
          isActive
            ? isPhys ? "text-[color:var(--color-phys)]" : "text-white"
            : isPhys ? "group-hover:text-[color:var(--color-phys)]" : "group-hover:text-gd"
        )} />
        <span className="text-[13px] lg:text-[13.5px] tracking-tight leading-tight">{item.label}</span>
      </button>
    );
  }, [activeTab, setActiveTab]);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={cn(
        "hidden md:flex flex-col w-[210px] lg:w-[260px] bg-sb fixed h-full z-[60] border-r border-black/5 dark:border-white/5 shadow-xl transition-transform duration-500",
        isCollapsed ? "-translate-x-full" : "translate-x-0"
      )}>

        {/* Header: Logo + Brand */}
        <div className="px-5 lg:px-6 pt-6 pb-5 flex items-center gap-2 border-b border-black/5 dark:border-white/5 shrink-0">
          <svg width="36" height="36" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0 w-9 h-9 lg:w-10 lg:h-10 rounded-xl bg-cr/50 p-1 shadow-sm">
            <defs>
              <linearGradient id="logo-grad-side" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style={{ stopColor: '#2EC4B6', stopOpacity: 1 }} />
                <stop offset="100%" style={{ stopColor: '#3A86FF', stopOpacity: 1 }} />
              </linearGradient>
            </defs>
            <path d="M20 2C10.06 2 2 10.06 2 20C2 29.94 10.06 38 20 38C29.94 38 38 29.94 38 20C38 10.06 29.94 2 20 2ZM20 34C12.28 34 6 27.72 6 20C6 12.28 12.28 6 20 6C27.72 6 34 12.28 34 20C34 27.72 27.72 34 20 34Z" fill="url(#logo-grad-side)"/>
            <path d="M20 10C15 10 10 15 10 20C10 25 15 30 20 30C25 30 30 25 30 20C30 15 25 10 20 10ZM20 26C17.24 26 15 23.76 15 21C15 18.24 17.24 16 20 16C22.76 16 25 18.24 25 21C25 23.76 22.76 26 20 26Z" fill="url(#logo-grad-side)"/>
            <path d="M20 10V30" stroke="url(#logo-grad-side)" strokeWidth="2"/>
          </svg>
          <div className="font-serif text-dk dark:text-white font-black text-lg lg:text-xl tracking-tighter leading-none flex items-center gap-1.5">
            <span>Zen<span className="text-routine-gradient">Fit</span></span>
            <span className="text-[8px] lg:text-[9px] px-1.5 py-0.5 rounded-md bg-[#3A86FF]/10 text-[#3A86FF] font-sans tracking-widest uppercase font-black border border-[#3A86FF]/20">BETA</span>
          </div>
        </div>

        {/* Nav Groups — scrollable area */}
        <nav className="flex-1 overflow-y-auto scrollbar-hide px-3 lg:px-4 py-5 space-y-5">
          {DESKTOP_GROUPS.map((group, i) => (
            <div key={i}>
              <p className={cn(
                "text-[9.5px] font-extrabold uppercase tracking-[0.15em] px-3 mb-1.5",
                group.color === 'phys'
                  ? "text-[color:var(--color-phys)]/70"
                  : "text-gr/40 dark:text-white/20"
              )}>
                {group.title}
              </p>
              <div className="flex flex-col gap-0.5">
                {group.items.map(item => renderNavItem(item, group.color))}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer: User Profile + Logout */}
        <div className="shrink-0 border-t border-black/5 dark:border-white/5 p-3 lg:p-4 space-y-1">
          <button
            onClick={() => setActiveTab('perfil')}
            className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-all group"
          >
            <div className="w-8 h-8 rounded-full overflow-hidden border border-black/10 dark:border-white/10 shrink-0 shadow-sm">
              {state.photoURL ? (
                <img src={state.photoURL} alt={state.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-gd to-gm flex items-center justify-center text-white text-xs font-black">
                  {state.name?.charAt(0)?.toUpperCase() || '?'}
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0 text-left">
              <div className="flex items-center gap-1.5 flex-wrap">
                {activeBadge && (
                  <div className="w-3.5 h-3.5 text-gd shrink-0 mb-0.5">
                    {activeBadge.icon('currentColor')}
                  </div>
                )}
                <p className="text-[13px] font-bold text-dk dark:text-white truncate leading-tight">{state.name}</p>
                {activeBadge && (
                  <span className="px-1.5 py-0.5 bg-gd/10 text-gd text-[8px] font-black uppercase rounded-md tracking-wider shrink-0">
                    {activeBadge.name}
                  </span>
                )}
              </div>
            </div>
          </button>

          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-500/70 hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-500 transition-all group"
          >
            <LogOut size={15} className="shrink-0 group-hover:translate-x-0.5 transition-transform" />
            <span className="text-[12.5px] font-bold">Sair da conta</span>
          </button>
        </div>
      </aside>

      {/* Mobile Nav (4 Tabs Fixed) — UNCHANGED */}
      <nav className={cn(
        "md:hidden fixed bottom-0 left-0 w-full backdrop-blur-lg border-t border-black/5 dark:border-white/5 flex justify-around items-end pb-6 pt-3 px-2 sm:px-4 z-[110] shadow-[0_-10px_28px_rgba(0,0,0,0.05)] transition-colors duration-300 theme-chrome-surface",
        "bg-sb/80"
      )}>
        {/* Tab 1: Início */}
        <button
          onClick={() => {
            setActiveTab('dashboard');
            setIsMobileMenuOpen(false);
          }}
          className={cn("flex flex-col items-center justify-center transition-all duration-300 relative group h-14 flex-1", activeTab === 'dashboard' ? "text-gd" : "text-gr/60 dark:text-white/40")}
        >
          <Home size={22} className={cn("transition-transform", activeTab === 'dashboard' && "-translate-y-1")} />
          <span className="text-[9px] font-bold mt-1 tracking-wide">Início</span>
        </button>

        {/* Tab 2: Treinos */}
        <button
          onClick={() => {
            setActiveTab('treinos');
            setIsMobileMenuOpen(false);
          }}
          className={cn("flex flex-col items-center justify-center transition-all duration-300 relative group h-14 flex-1", activeTab === 'treinos' ? "text-gd" : "text-gr/60 dark:text-white/40")}
        >
          <BicepsFlexed size={22} className={cn("transition-transform", activeTab === 'treinos' && "-translate-y-1")} />
          <span className="text-[9px] font-bold mt-1 tracking-wide">Treinos</span>
        </button>

        {/* Tab 3: Mente */}
        <button
          onClick={() => {
            setActiveTab('mental');
            setIsMobileMenuOpen(false);
          }}
          className={cn("flex flex-col items-center justify-center transition-all duration-300 relative group h-14 flex-1", activeTab === 'mental' ? "text-gd" : "text-gr/60 dark:text-white/40")}
        >
          <Brain size={22} className={cn("transition-transform", activeTab === 'mental' && "-translate-y-1")} />
          <span className="text-[9px] font-bold mt-1 tracking-wide">Mente</span>
        </button>

        {/* Tab 4: Menu */}
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className={cn("flex flex-col items-center justify-center transition-all duration-300 relative group h-14 flex-1", isMobileMenuOpen ? "text-gd" : "text-gr/60 dark:text-white/40")}
        >
          <MenuIcon size={22} className={cn("transition-transform", isMobileMenuOpen && "-translate-y-1")} />
          <span className="text-[9px] font-bold mt-1 tracking-wide">Menu</span>
        </button>
      </nav>

      {/* Mobile Drawer Menu — UNCHANGED */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14 }}
              className="fixed inset-0 bg-black/40 z-[115] md:hidden menu-overlay-surface"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="fixed bottom-0 left-0 w-full h-[88vh] bg-sb z-[120] md:hidden rounded-t-[32px] shadow-[0_-20px_60px_rgba(0,0,0,0.15)] flex flex-col overflow-hidden border-t border-black/5 dark:border-white/10 transform-gpu will-change-transform"
            >
              <div className="flex items-center justify-between p-6 pb-2">
                <h3 className="text-xl font-serif font-black text-dk dark:text-white">Navegação</h3>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 bg-black/5 dark:bg-white/10 rounded-full text-dk dark:text-white">
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-6 pb-12">
                {/* Map Test button — only on Android native, for debugging */}
                {Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android' && (
                  <button
                    onClick={() => {
                      setActiveTab('maptest');
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-bold transition-all hover:bg-amber-500/20"
                  >
                    <Map size={14} />
                    🗺️ Map Test (Debug)
                  </button>
                )}
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest px-2 mb-3 text-gd">
                    Acesso Rapido
                  </p>
                  <button
                    onClick={() => {
                      setActiveTab('passos');
                      setIsMobileMenuOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center justify-between gap-3 p-4 rounded-2xl border transition-all",
                      activeTab === 'passos'
                        ? "bg-gd/10 border-gd text-gd shadow-sm"
                        : "bg-black/5 dark:bg-white/5 border-transparent text-gr dark:text-white/70 hover:bg-black/10"
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-gd/10 flex items-center justify-center shrink-0">
                        <Footprints size={19} />
                      </div>
                      <div className="text-left min-w-0">
                        <p className="text-sm font-black truncate">Rastreio de Passos</p>
                        <p className="text-[11px] font-medium opacity-80 truncate">Abrir monitoramento com mapa</p>
                      </div>
                    </div>
                  </button>
                </div>

                {DESKTOP_GROUPS.map((group, i) => {
                  return (
                    <div key={i}>
                      <p className={cn(
                          "text-[11px] font-bold uppercase tracking-widest px-2 mb-3",
                          group.color === 'phys'
                            ? "text-[color:var(--color-phys)]"
                            : "text-gd"
                        )}>
                        {group.title}
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {group.items.map(item => {
                          const isActive = activeTab === item.id;
                          const isPhys = group.color === 'phys';
                          return (
                            <button
                              key={item.id}
                              onClick={() => {
                                setActiveTab(item.id);
                                setIsMobileMenuOpen(false);
                              }}
                              className={cn(
                                "flex flex-col items-center justify-center p-4 rounded-2xl border transition-all",
                                isActive
                                  ? isPhys
                                    ? "bg-[color:var(--color-phys)]/10 border-[color:var(--color-phys)] text-[color:var(--color-phys)] shadow-sm"
                                    : "bg-gd/10 border-gd text-gd shadow-sm"
                                  : "bg-black/5 dark:bg-white/5 border-transparent text-gr dark:text-white/60 hover:bg-black/10"
                              )}
                            >
                              <item.icon size={24} className="mb-2" />
                              <span className="text-xs font-bold text-center">{item.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
});


