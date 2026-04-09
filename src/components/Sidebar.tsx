import React, { useState } from 'react';
import { Home, Trophy, Heart, Book, Utensils, Calendar, Share2, Settings, User, BicepsFlexed, Wind, Brain, Palette, HelpCircle, Moon, CheckSquare, Footprints, Menu as MenuIcon, X, LogOut } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { useAppContext } from '../context/AppContext';
import { BADGES } from '../data/core/badges';
import Logo from '../assets/logo.svg?url';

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
              ? "bg-[color:var(--color-phys)]/10 text-[color:var(--color-phys)] font-bold"
              : "bg-gd/10 text-gd font-bold"
            : "text-gr hover:bg-black/5 hover:text-dk dark:text-white/40 dark:hover:bg-white/5 dark:hover:text-white/80 font-medium"
        )}
      >
        <item.icon size={17} className={cn("shrink-0 transition-transform duration-200",
          isActive
            ? isPhys ? "text-[color:var(--color-phys)]" : "text-gd"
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
          <div className="relative shrink-0 w-9 h-9 lg:w-10 lg:h-10 rounded-xl bg-cr/50 p-1 shadow-sm overflow-hidden">
            <img src={Logo} alt="ZenFit" className="w-full h-full object-contain" />
            <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 rounded-full border border-blue-400/40 bg-black/60 px-0.5 py-0 text-[5px] font-black uppercase tracking-widest text-blue-300">
              BETA
            </span>
          </div>
          <div className="font-serif text-dk dark:text-white font-black text-lg lg:text-xl tracking-tighter leading-none">
            <span>Zen<span className="text-routine-gradient">Fit</span></span>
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

      {/* Mobile Nav (5 Tabs Fixed) */}
      <nav className={cn(
        "md:hidden fixed bottom-0 left-0 w-full backdrop-blur-lg border-t border-black/5 dark:border-white/5 flex justify-around items-end pb-6 pt-3 px-1 z-[110] shadow-[0_-10px_28px_rgba(0,0,0,0.05)] transition-colors duration-300 theme-chrome-surface",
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
          {activeTab === 'dashboard' && <span className="absolute top-1.5 left-1/2 -translate-x-1/2 w-10 h-10 rounded-2xl bg-gd/10 dark:bg-gd/15 pointer-events-none transition-all duration-300" />}
          <Home size={21} className={cn("transition-all duration-300 relative z-10", activeTab === 'dashboard' ? "scale-110 -translate-y-0.5" : "")} />
          <span className="text-[9px] font-bold mt-1 tracking-wide relative z-10">Início</span>
        </button>

        {/* Tab 2: Treinos */}
        <button
          onClick={() => {
            setActiveTab('treinos');
            setIsMobileMenuOpen(false);
          }}
          className={cn("flex flex-col items-center justify-center transition-all duration-300 relative group h-14 flex-1", activeTab === 'treinos' ? "text-gd" : "text-gr/60 dark:text-white/40")}
        >
          {activeTab === 'treinos' && <span className="absolute top-1.5 left-1/2 -translate-x-1/2 w-10 h-10 rounded-2xl bg-gd/10 dark:bg-gd/15 pointer-events-none transition-all duration-300" />}
          <BicepsFlexed size={21} className={cn("transition-all duration-300 relative z-10", activeTab === 'treinos' ? "scale-110 -translate-y-0.5" : "")} />
          <span className="text-[9px] font-bold mt-1 tracking-wide relative z-10">Treinos</span>
        </button>

        {/* Tab 3: Rotina (Checklist) */}
        <button
          onClick={() => {
            setActiveTab('checklist');
            setIsMobileMenuOpen(false);
          }}
          className={cn("flex flex-col items-center justify-center transition-all duration-300 relative group h-14 flex-1", activeTab === 'checklist' ? "text-gd" : "text-gr/60 dark:text-white/40")}
        >
          {activeTab === 'checklist' && <span className="absolute top-1.5 left-1/2 -translate-x-1/2 w-10 h-10 rounded-2xl bg-gd/10 dark:bg-gd/15 pointer-events-none transition-all duration-300" />}
          <CheckSquare size={21} className={cn("transition-all duration-300 relative z-10", activeTab === 'checklist' ? "scale-110 -translate-y-0.5" : "")} />
          <span className="text-[9px] font-bold mt-1 tracking-wide relative z-10">Rotina</span>
        </button>

        {/* Tab 4: Mente */}
        <button
          onClick={() => {
            setActiveTab('mental');
            setIsMobileMenuOpen(false);
          }}
          className={cn("flex flex-col items-center justify-center transition-all duration-300 relative group h-14 flex-1", activeTab === 'mental' ? "text-gd" : "text-gr/60 dark:text-white/40")}
        >
          {activeTab === 'mental' && <span className="absolute top-1.5 left-1/2 -translate-x-1/2 w-10 h-10 rounded-2xl bg-gd/10 dark:bg-gd/15 pointer-events-none transition-all duration-300" />}
          <Brain size={21} className={cn("transition-all duration-300 relative z-10", activeTab === 'mental' ? "scale-110 -translate-y-0.5" : "")} />
          <span className="text-[9px] font-bold mt-1 tracking-wide relative z-10">Mente</span>
        </button>

        {/* Tab 5: Mais ··· */}
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className={cn("flex flex-col items-center justify-center transition-all duration-300 relative group h-14 flex-1", isMobileMenuOpen ? "text-gd" : "text-gr/60 dark:text-white/40")}
        >
          {isMobileMenuOpen && <span className="absolute top-1.5 left-1/2 -translate-x-1/2 w-10 h-10 rounded-2xl bg-gd/10 dark:bg-gd/15 pointer-events-none transition-all duration-300" />}
          <MenuIcon size={21} className={cn("transition-all duration-300 relative z-10", isMobileMenuOpen ? "scale-110 -translate-y-0.5" : "")} />
          <span className="text-[9px] font-bold mt-1 tracking-wide relative z-10">Mais</span>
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
                        <p className="text-sm font-black truncate">Passos</p>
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


