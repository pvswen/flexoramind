import React, { useState, useEffect } from 'react';
import { Home, Trophy, Heart, Book, Utensils, Calendar, Share2, Settings, User, BicepsFlexed, Wind, Brain, Palette, HelpCircle, Moon, CheckSquare, Footprints, Menu as MenuIcon, X, LogOut, ChevronRight, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { useAppContext } from '../context/AppContext';
import { BADGES } from '../data/core/badges';
import Logo from '../assets/logo.svg?url';

export const getMenuItemById = (id: string) => {
  for (const group of DESKTOP_GROUPS) {
    const item = group.items.find(i => i.id === id);
    if (item) return { icon: item.icon, label: item.label };
  }
  return null;
};

export const DESKTOP_GROUPS = [
  {
    title: 'Visão Geral',
    color: 'gd',
    items: [
      { id: 'dashboard', icon: Home, label: 'Início' },
      { id: 'calendario', icon: Calendar, label: 'Agenda Geral' },
    ],
  },
  {
    title: 'Físico',
    color: 'phys',
    items: [
      { id: 'treinos', icon: BicepsFlexed, label: 'Treinos' },
      { id: 'refeicoes', icon: Utensils, label: 'Refeições' },
      { id: 'checklist', icon: CheckSquare, label: 'Rotina' },
      { id: 'saude', icon: Heart, label: 'Saúde' },
      { id: 'passos', icon: Footprints, label: 'Passos' },
    ],
  },
  {
    title: 'Mental',
    color: 'gd',
    items: [
      { id: 'mental', icon: Brain, label: 'Mente' },
      { id: 'diario', icon: Book, label: 'Diário' },
      { id: 'meditacao', icon: Wind, label: 'Meditação' },
      { id: 'sono', icon: Moon, label: 'Balanço de Sono' },
      { id: 'crise', icon: AlertCircle, label: 'Modo Crise' },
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
      { id: 'config', icon: Settings, label: 'Configurações' },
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
  const isGlassBreezeTheme = state.customization?.themeId === 'vidro';
  const activeBadge = React.useMemo(
    () => BADGES.find((badge) => badge.id === state.customization?.activeBadge),
    [state.customization?.activeBadge],
  );
  const mobileProfileTitle = activeBadge?.name || 'Membro FlexoraMind';

  // Desabilitar scroll do body quando menu mobile está aberto
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const handleAppBackRequest = (event: Event) => {
      if (!isMobileMenuOpen) return;
      event.preventDefault();
      setIsMobileMenuOpen(false);
    };

    window.addEventListener('app-back-request', handleAppBackRequest);
    return () => window.removeEventListener('app-back-request', handleAppBackRequest);
  }, [isMobileMenuOpen]);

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
          "w-full flex items-center gap-3 px-3 py-3 lg:px-4 lg:py-3 rounded-2xl cursor-pointer transition-all duration-200 group relative overflow-hidden text-left border",
          isActive
            ? isPhys
              ? "border-[color:var(--color-phys)]/18 bg-white/88 text-[color:var(--color-phys)] shadow-[0_14px_26px_rgba(15,23,42,0.08)] dark:border-[color:var(--color-phys)]/24 dark:bg-white/[0.07] font-bold"
              : "border-gd/18 bg-white/88 text-gd shadow-[0_14px_26px_rgba(15,23,42,0.08)] dark:border-gd/24 dark:bg-white/[0.07] font-bold"
            : "border-transparent text-gr hover:border-black/5 hover:bg-white/62 hover:text-dk dark:text-white/45 dark:hover:border-white/10 dark:hover:bg-white/[0.04] dark:hover:text-white/85 font-medium"
        )}
      >
        {isActive && (
          <span
            className={cn(
              "absolute left-0 top-3 bottom-3 w-1 rounded-r-full",
              isPhys ? "bg-[color:var(--color-phys)]" : "bg-gd",
            )}
          />
        )}
        <item.icon size={17} className={cn("shrink-0 transition-transform duration-200",
          isActive
            ? isPhys ? "text-[color:var(--color-phys)] scale-[1.05]" : "text-gd scale-[1.05]"
            : isPhys ? "group-hover:text-[color:var(--color-phys)]" : "group-hover:text-gd"
        )} />
        <span className="text-[13px] lg:text-[13.5px] tracking-tight leading-tight">{item.label}</span>
      </button>
    );
  }, [activeTab, setActiveTab]);

  const renderMobileDockButton = React.useCallback(({
    id,
    label,
    icon: Icon,
    onClick,
    isActive,
  }: {
    id: string;
    label: string;
    icon: React.ElementType;
    onClick: () => void;
    isActive: boolean;
  }) => (
    <button
      key={id}
      onClick={onClick}
      className={cn(
        'mobile-dock-button group relative flex h-[60px] min-w-0 flex-1 flex-col items-center justify-center rounded-[22px] px-1.5 py-1.5 transition-all duration-200',
        isActive
          ? 'mobile-dock-button-active -translate-y-[1px] text-gd'
          : 'text-gr/70 hover:text-dk dark:text-white/45 dark:hover:text-white/80',
      )}
    >
      {isActive && !isGlassBreezeTheme && (
        <span className="pointer-events-none absolute left-1/2 top-1 h-1 w-8 -translate-x-1/2 rounded-full bg-gd/90 shadow-[0_6px_16px_rgba(37,99,235,0.35)]" />
      )}
      <div
        className={cn(
          'mobile-dock-icon flex h-10 w-10 items-center justify-center rounded-[18px] border border-transparent transition-all duration-200',
          isActive
            ? isGlassBreezeTheme
              ? 'bg-gd/12 text-gd shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_10px_24px_rgba(37,99,235,0.16)] dark:bg-gd/16'
              : 'bg-transparent text-gd shadow-none'
            : 'bg-transparent text-gr/70 group-hover:bg-white/55 group-hover:text-gd dark:text-white/45 dark:group-hover:bg-white/[0.05] dark:group-hover:text-gd',
        )}
      >
        <Icon size={20} className={cn('transition-all duration-200', isActive && 'scale-105')} />
      </div>
      <span
        className={cn(
          'mobile-dock-label mt-1 text-[10.5px] font-bold leading-none tracking-[0.01em] transition-colors duration-200',
          isActive
            ? 'text-gd'
            : 'text-gr/70 dark:text-white/45 group-hover:text-gd dark:group-hover:text-gd',
        )}
      >
        {label}
      </span>
    </button>
  ), [isGlassBreezeTheme]);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={cn(
        "hidden min-[1180px]:flex flex-col w-[210px] min-[1440px]:w-[260px] bg-sb fixed h-full z-[60] border-r border-black/5 dark:border-white/5 shadow-xl transition-transform duration-500",
        isCollapsed ? "-translate-x-full" : "translate-x-0"
      )}>

        {/* Header: Logo + Brand */}
        <div className="px-5 lg:px-6 pt-6 pb-5 flex items-center gap-2 border-b border-black/5 dark:border-white/5 shrink-0">
          <div className="relative shrink-0 w-9 h-9 lg:w-10 lg:h-10 rounded-xl bg-gd/10 p-1 shadow-sm overflow-hidden">
            <img src={Logo} alt="FlexoraMind" className="w-full h-full object-contain" />
            <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 rounded-full border border-gd/40 bg-black/60 px-0.5 py-0 text-[5px] font-black uppercase tracking-widest text-gd">
              BETA
            </span>
          </div>
          <div className="font-serif text-dk dark:text-white font-black text-lg lg:text-xl tracking-tighter leading-none">
            <span>Flexora<span className="text-routine-gradient">Mind</span></span>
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
            <div className="relative w-8 h-8 shrink-0">
              <div className="w-full h-full rounded-full overflow-hidden border border-black/10 dark:border-white/10 shadow-sm">
                {state.photoURL ? (
                  <img src={state.photoURL} alt={state.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-full h-full bg-linear-to-br from-gd to-gm flex items-center justify-center text-white text-xs font-black">
                    {state.name?.charAt(0)?.toUpperCase() || '?'}
                  </div>
                )}
              </div>
              {activeBadge && (
                <div className="absolute -right-1 -top-1 flex h-[18px] w-[18px] items-center justify-center rounded-full border border-gd/30 bg-sb text-gd shadow-sm dark:bg-[#0f131c]">
                  <div className="h-2.5 w-2.5">
                    {activeBadge.icon('currentColor')}
                  </div>
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0 text-left">
              <p className="text-[13px] font-bold text-dk dark:text-white truncate leading-tight">{state.name}</p>
              {activeBadge ? (
                <span className="mt-0.5 inline-flex max-w-full rounded-md bg-gd/10 px-1.5 py-0.5 text-[8px] font-black uppercase tracking-wider text-gd">
                  {activeBadge.name}
                </span>
              ) : null}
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

                              {/* Mobile Nav - Dynamic */}
      <nav className={cn(
        "min-[1180px]:hidden fixed left-3 right-3 z-[110] rounded-[28px] border px-2.5 pb-[calc(env(safe-area-inset-bottom)+0.45rem)] pt-2.5 shadow-[0_16px_36px_rgba(15,23,42,0.18)] transition-colors duration-300 theme-chrome-surface theme-nav-dock",
        "bottom-3"
      )}>
        <div className="flex items-center gap-0.5 min-[390px]:gap-1">
          {renderMobileDockButton({
            id: 'dashboard',
            label: 'Início',
            icon: Home,
            onClick: () => { setActiveTab('dashboard'); setIsMobileMenuOpen(false); },
            isActive: activeTab === 'dashboard',
          })}

          {(state.settings.bottomNav || []).slice(0, 2).map((btnId) => {
            const item = getMenuItemById(btnId);
            if (!item) return null;
            return renderMobileDockButton({
              id: btnId,
              label: item.label.split(' ')[0],
              icon: item.icon,
              onClick: () => { setActiveTab(btnId); setIsMobileMenuOpen(false); },
              isActive: activeTab === btnId,
            });
          })}

          {renderMobileDockButton({
            id: 'menu',
            label: 'Mais',
            icon: MenuIcon,
            onClick: () => setIsMobileMenuOpen((prev) => !prev),
            isActive: isMobileMenuOpen,
          })}
        </div>
      </nav>

      {/* Mobile drawer menu */}
      <AnimatePresence initial={false}>
        {isMobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              className="fixed inset-0 bg-black/40 z-[115] min-[1180px]:hidden menu-overlay-surface will-change-opacity"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ y: '104%', opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: '104%', opacity: 0, scale: 0.985 }}
              transition={{
                type: 'spring',
                stiffness: 420,
                damping: 36,
                mass: 0.82,
                opacity: { duration: 0.14 },
                scale: { duration: 0.18, ease: 'easeOut' },
              }}
              className="fixed bottom-0 left-0 w-full h-[88vh] bg-sb z-[120] min-[1180px]:hidden rounded-t-[32px] shadow-[0_-20px_60px_rgba(0,0,0,0.15)] flex flex-col overflow-hidden border-t border-black/5 dark:border-white/10 origin-bottom transform-gpu will-change-transform"
            >
              {/* Drag handle */}
              <div className="flex justify-center pt-3 pb-0 shrink-0">
                <motion.div
                  initial={{ width: 28, opacity: 0.55 }}
                  animate={{ width: 40, opacity: 1 }}
                  exit={{ width: 28, opacity: 0.55 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  className="h-1 rounded-full bg-black/12 dark:bg-white/15"
                />
              </div>

              {/* Header: profile summary + close */}
              <div className="flex items-start gap-4 px-6 pt-5 pb-2 shrink-0">
                <div className="relative h-14 w-14 shrink-0">
                  <div className="h-full w-full rounded-full overflow-hidden border border-black/10 dark:border-white/10 shadow-sm">
                    {state.photoURL ? (
                      <img src={state.photoURL} alt={state.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="w-full h-full bg-linear-to-br from-gd to-gm flex items-center justify-center text-white text-sm font-black">
                        {state.name?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                    )}
                  </div>
                  {activeBadge && (
                    <div className="absolute -left-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full border border-gd/30 bg-sb text-gd shadow-sm dark:bg-[#0f131c]">
                      <div className="h-3.5 w-3.5">
                        {activeBadge.icon('currentColor')}
                      </div>
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1 pt-1">
                  <p className="line-clamp-2 text-[17px] font-black leading-tight text-dk dark:text-white">
                    {state.name || 'Usuário'}
                  </p>
                  <p className="mt-1 line-clamp-1 text-[11px] font-bold text-gd">
                    {mobileProfileTitle}
                  </p>
                </div>

                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-label="Fechar menu"
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-black/6 text-dk transition-colors active:bg-black/10 dark:bg-white/10 dark:text-white dark:active:bg-white/15"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 pt-4 pb-14 space-y-5">
                {/* Acesso Rápido — list rows */}
                {(state.settings.quickAccess || []).length > 0 && (
                  <div>
                    <p className="px-2 text-[10px] font-black uppercase tracking-[0.18em] mb-3 text-gd/90">
                      Acesso Rápido
                    </p>
                    <div className="space-y-2.5">
                      {(state.settings.quickAccess || []).map((btnId) => {
                        const item = getMenuItemById(btnId);
                        if (!item) return null;
                        const Icon = item.icon;
                        const isActive = activeTab === btnId;
                        return (
                          <button
                            key={btnId}
                            onClick={() => { setActiveTab(btnId); setIsMobileMenuOpen(false); }}
                            className={cn(
                              "flex w-full items-center gap-3 rounded-[24px] border px-4 py-3.5 text-left transition-all",
                              isActive
                                ? "border-gd/30 bg-gd/[0.07] text-gd shadow-[0_16px_30px_rgba(37,99,235,0.12)]"
                                : "border-black/6 bg-black/[0.03] text-dk dark:border-white/8 dark:bg-white/[0.04] dark:text-white/80 active:bg-black/[0.05] dark:active:bg-white/[0.06]"
                            )}
                          >
                            <div className={cn(
                              'flex h-10 w-10 shrink-0 items-center justify-center rounded-[16px]',
                              isActive ? 'bg-gd/14' : 'bg-gd/10'
                            )}>
                              <Icon size={20} className={isActive ? 'text-gd' : 'text-gr dark:text-white/60'} />
                            </div>
                            <span className="min-w-0 flex-1 text-[12.5px] font-black leading-tight">
                              {item.label}
                            </span>
                            <ChevronRight size={16} className={isActive ? 'text-gd' : 'text-gd/55'} />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Navigation groups — grid cards */}
                {DESKTOP_GROUPS.map((group, i) => (
                  <div key={i}>
                    <p className={cn(
                      "px-2 text-[10px] font-black uppercase tracking-[0.18em] mb-3",
                      group.color === 'phys' ? 'text-[color:var(--color-phys)]/85' : 'text-gd/90'
                    )}>
                      {group.title}
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      {group.items.map((item) => {
                        const isActive = activeTab === item.id;
                        const isPhys = group.color === 'phys';
                        return (
                          <button
                            key={item.id}
                            onClick={() => { setActiveTab(item.id); setIsMobileMenuOpen(false); }}
                            className={cn(
                              "flex min-h-[94px] flex-col items-center justify-center gap-2.5 rounded-[22px] border px-3.5 py-3 text-center transition-all",
                              isActive
                                ? isPhys
                                  ? "border-[color:var(--color-phys)]/35 bg-[color:var(--color-phys)]/[0.07] text-[color:var(--color-phys)] shadow-[0_16px_28px_rgba(13,148,136,0.12)]"
                                  : "border-gd/35 bg-gd/[0.07] text-gd shadow-[0_16px_28px_rgba(37,99,235,0.12)]"
                                : "border-black/6 bg-black/[0.03] text-dk dark:border-white/8 dark:bg-white/[0.04] dark:text-white/80 active:bg-black/[0.05] dark:active:bg-white/[0.06]"
                            )}
                          >
                            <div className={cn(
                              "flex h-9 w-9 items-center justify-center rounded-[14px] shrink-0",
                              isActive
                                ? isPhys ? 'bg-[color:var(--color-phys)]/14' : 'bg-gd/12'
                                : 'bg-black/5 dark:bg-white/[0.05]'
                            )}>
                              <item.icon size={18} className={cn(
                                isActive
                                  ? isPhys ? 'text-[color:var(--color-phys)]' : 'text-gd'
                                  : 'text-gr dark:text-white/55'
                              )} />
                            </div>
                            <span className={cn(
                              'text-[11.5px] leading-tight',
                              isActive ? 'font-bold' : 'font-semibold'
                            )}>
                              {item.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
});


