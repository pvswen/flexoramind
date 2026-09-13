import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Home, Trophy, Heart, Book, Utensils, Calendar, Share2, Settings, User, BicepsFlexed, Wind, Brain, Palette, HelpCircle, Moon, CheckSquare, Footprints, LayoutGrid, X, LogOut, ChevronRight, AlertCircle, Target, Flame, Droplets, Zap, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { useAppContext } from '../context/AppContext';
import { BADGES } from '../data/core/badges';
import { triggerHaptic } from '../utils/haptic';
import { getJourneyDay } from '../utils/journey';
import { getLevelInfo, calculateStreak } from '../utils/gamification';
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
      { id: 'calendario', icon: Calendar, label: 'Agenda' },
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
      { id: 'sono', icon: Moon, label: 'Sono' },
      { id: 'crise', icon: AlertCircle, label: 'Emergência' },
    ],
  },
  {
    title: 'Desempenho Geral',
    color: 'gd',
    items: [
      { id: 'metas', icon: Target, label: 'Metas' },
      { id: 'xp', icon: Trophy, label: 'Progresso' },
    ],
  },
  {
    title: 'Ferramentas Gerais',
    color: 'gd',
    items: [
      { id: 'perfil', icon: User, label: 'Perfil' },
      { id: 'config', icon: Settings, label: 'Config' },
      { id: 'customizacao', icon: Palette, label: 'Temas' },
      { id: 'compartilhar', icon: Share2, label: 'Compartilhar' },
      { id: 'ajuda', icon: HelpCircle, label: 'Ajuda' },
    ],
  },
];

export const MOBILE_DRAWER_GROUPS = [
  {
    title: 'Corpo & Saúde',
    color: 'phys',
    items: [
      { id: 'refeicoes', icon: Utensils, label: 'Refeições' },
      { id: 'saude', icon: Heart, label: 'Saúde' },
      { id: 'passos', icon: Footprints, label: 'Passos' },
    ],
  },
  {
    title: 'Bem-Estar',
    color: 'gd',
    items: [
      { id: 'diario', icon: Book, label: 'Diário' },
      { id: 'meditacao', icon: Wind, label: 'Meditação' },
      { id: 'sono', icon: Moon, label: 'Sono' },
      { id: 'crise', icon: AlertCircle, label: 'Emergência' },
      { id: 'calendario', icon: Calendar, label: 'Agenda' },
    ],
  },
  {
    title: 'Progresso',
    color: 'gd',
    items: [
      { id: 'metas', icon: Target, label: 'Metas' },
      { id: 'xp', icon: Trophy, label: 'XP' },
      { id: 'desafios', icon: Flame, label: 'Desafios' },
      { id: 'compartilhar', icon: Share2, label: 'Compartilhar' },
    ],
  },
];

const MOBILE_UTILITY_ITEMS = [
  { id: 'perfil', icon: User, label: 'Perfil' },
  { id: 'config', icon: Settings, label: 'Config' },
  { id: 'customizacao', icon: Palette, label: 'Temas' },
  { id: 'ajuda', icon: HelpCircle, label: 'Ajuda' },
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

  const currentDay = useMemo(() => getJourneyDay(state.startDate), [state.startDate]);
  const streak = useMemo(() => calculateStreak(state.days, currentDay), [currentDay, state.days]);
  const { lv, xpPct } = useMemo(() => getLevelInfo(state.xp), [state.xp]);

  const hasPendingTasksToday = useMemo(() => {
    const dayData = state.days[String(currentDay)];
    if (!dayData?.tasks) return false;
    return dayData.tasks.some((done: boolean) => !done);
  }, [state.days, currentDay]);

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
    hasBadge = false,
  }: {
    id: string;
    label: string;
    icon: React.ElementType;
    onClick: () => void;
    isActive: boolean;
    hasBadge?: boolean;
  }) => (
    <button
      key={id}
      type="button"
      onClick={() => {
        triggerHaptic('light');
        onClick();
      }}
      className={cn(
        'mobile-dock-button group relative flex h-[58px] min-w-0 flex-1 flex-col items-center justify-center rounded-[20px] px-1 py-1 transition-all duration-200 active:scale-95 select-none',
        isActive
          ? 'text-gd font-bold'
          : 'text-gr/70 hover:text-dk dark:text-white/45 dark:hover:text-white/80 font-medium',
      )}
    >
      {/* Pílula ativa deslizante animada com layoutId */}
      {isActive && (
        <motion.div
          layoutId="mobile-dock-active-pill"
          transition={{ type: 'spring', stiffness: 480, damping: 36 }}
          className={cn(
            'pointer-events-none absolute inset-1 rounded-[17px]',
            isGlassBreezeTheme
              ? 'bg-gd/14 border border-gd/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_8px_20px_rgba(37,99,235,0.18)] dark:bg-gd/20'
              : 'bg-gd/10 dark:bg-gd/15 border border-gd/20 dark:border-gd/25 shadow-sm',
          )}
        />
      )}

      {/* Indicador sutil de pendência para rotina */}
      {hasBadge && !isActive && (
        <span className="absolute top-2 right-1/4 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-zinc-950 animate-pulse" />
      )}

      <div className="relative z-10 flex h-6 w-6 items-center justify-center">
        <Icon size={19} className={cn('transition-transform duration-200', isActive && 'scale-110')} />
      </div>
      <span className="relative z-10 mt-1 text-[10.5px] leading-tight tracking-[0.01em]">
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

      {/* Mobile Nav - Modern Floating Pill Dock */}
      <nav className={cn(
        "min-[1180px]:hidden fixed left-3 right-3 max-w-lg mx-auto z-[110] rounded-[26px] border px-2 pb-[calc(env(safe-area-inset-bottom)+0.4rem)] pt-2 shadow-[0_18px_40px_rgba(15,23,42,0.20)] transition-all duration-300 backdrop-blur-2xl bg-white/85 dark:bg-zinc-950/85 border-black/8 dark:border-white/10 theme-chrome-surface theme-nav-dock",
        "bottom-3"
      )}>
        <div className="flex items-center gap-1">
          {renderMobileDockButton({
            id: 'dashboard',
            label: 'Início',
            icon: Home,
            onClick: () => { setActiveTab('dashboard'); setIsMobileMenuOpen(false); },
            isActive: activeTab === 'dashboard' && !isMobileMenuOpen,
          })}
          {renderMobileDockButton({
            id: 'checklist',
            label: 'Rotina',
            icon: CheckSquare,
            onClick: () => { setActiveTab('checklist'); setIsMobileMenuOpen(false); },
            isActive: activeTab === 'checklist' && !isMobileMenuOpen,
            hasBadge: hasPendingTasksToday,
          })}
          {renderMobileDockButton({
            id: 'treinos',
            label: 'Treinos',
            icon: BicepsFlexed,
            onClick: () => { setActiveTab('treinos'); setIsMobileMenuOpen(false); },
            isActive: activeTab === 'treinos' && !isMobileMenuOpen,
          })}
          {renderMobileDockButton({
            id: 'mental',
            label: 'Mente',
            icon: Brain,
            onClick: () => { setActiveTab('mental'); setIsMobileMenuOpen(false); },
            isActive: activeTab === 'mental' && !isMobileMenuOpen,
          })}
          {renderMobileDockButton({
            id: 'menu',
            label: 'Mais',
            icon: LayoutGrid,
            onClick: () => setIsMobileMenuOpen((prev) => !prev),
            isActive: isMobileMenuOpen,
          })}
        </div>
      </nav>

      {/* Mobile Action Sheet Drawer */}
      <AnimatePresence initial={false}>
        {isMobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="fixed inset-0 bg-black/50 z-[115] min-[1180px]:hidden backdrop-blur-sm menu-overlay-surface will-change-opacity"
              onClick={() => {
                triggerHaptic('light');
                setIsMobileMenuOpen(false);
              }}
            />
            <motion.div
              initial={{ y: '104%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '104%', opacity: 0 }}
              transition={{
                type: 'spring',
                stiffness: 420,
                damping: 38,
                mass: 0.82,
              }}
              className="fixed bottom-0 left-0 w-full max-h-[88vh] bg-sb z-[120] min-[1180px]:hidden rounded-t-[34px] shadow-[0_-22px_70px_rgba(0,0,0,0.22)] flex flex-col overflow-hidden border-t border-black/6 dark:border-white/10 origin-bottom transform-gpu will-change-transform pb-[max(0.75rem,env(safe-area-inset-bottom))]"
            >
              {/* Drag handle */}
              <div className="flex justify-center pt-3 pb-1 shrink-0">
                <div className="h-1 w-10 rounded-full bg-black/15 dark:bg-white/20" />
              </div>

              {/* Header: Profile Card + Level & Streak Status */}
              <div className="px-5 pt-3 pb-3 shrink-0 border-b border-black/5 dark:border-white/6">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('light');
                      setActiveTab('perfil');
                      setIsMobileMenuOpen(false);
                    }}
                    className="relative h-12 w-12 shrink-0 rounded-2xl overflow-hidden border border-black/10 dark:border-white/12 shadow-sm transition-transform active:scale-95"
                  >
                    {state.photoURL ? (
                      <img src={state.photoURL} alt={state.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="w-full h-full bg-linear-to-br from-gd to-gm flex items-center justify-center text-white text-sm font-black">
                        {state.name?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                    )}
                    {activeBadge && (
                      <div className="absolute -left-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-gd/30 bg-sb text-gd shadow-sm dark:bg-[#0f131c]">
                        <div className="h-3 w-3">
                          {activeBadge.icon('currentColor')}
                        </div>
                      </div>
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-base font-black text-dk dark:text-white leading-tight">
                      {state.name || 'Guerreiro(a)'}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] font-bold text-gd">
                      {mobileProfileTitle} • <span className="text-gr dark:text-white/60">{lv.name}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('light');
                      setIsMobileMenuOpen(false);
                    }}
                    aria-label="Fechar menu"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-black/5 text-dk hover:bg-black/10 transition-colors active:scale-95 dark:bg-white/8 dark:text-white dark:hover:bg-white/12"
                  >
                    <X size={17} />
                  </button>
                </div>

                {/* Quick Status Pill Bar */}
                <div className="mt-3 flex items-center gap-2.5">
                  <div className="flex-1 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/5 dark:border-white/6 px-3 py-2">
                    <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-gr dark:text-white/50">
                      <span>Progresso XP</span>
                      <span className="text-gd">{xpPct}%</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full rounded-full bg-black/8 dark:bg-white/10 overflow-hidden">
                      <div className="h-full rounded-full bg-gd transition-all duration-500" style={{ width: `${xpPct}%` }} />
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 rounded-xl bg-orange-500/10 border border-orange-500/20 px-3 py-2 shrink-0">
                    <Flame size={15} className="text-orange-500" />
                    <div>
                      <p className="text-[9px] font-black uppercase tracking-wider text-orange-600 dark:text-orange-400 leading-none">Ofensiva</p>
                      <p className="mt-0.5 text-xs font-black text-orange-500 leading-none">{streak} {streak === 1 ? 'dia' : 'dias'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick 1-Tap Action Shortcuts */}
              <div className="px-5 pt-3 pb-1 shrink-0">
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gr/60 dark:text-white/35 mb-2">Ações Rápidas</p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('medium');
                      setActiveTab('checklist');
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-yellow-500/25 bg-yellow-500/[0.07] p-2.5 transition active:scale-95 select-none"
                  >
                    <Zap size={17} className="text-yellow-500" />
                    <span className="text-[10.5px] font-black text-dk dark:text-white">Foco</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('medium');
                      setActiveTab('saude');
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-cyan-500/25 bg-cyan-500/[0.07] p-2.5 transition active:scale-95 select-none"
                  >
                    <Droplets size={17} className="text-cyan-500" />
                    <span className="text-[10.5px] font-black text-dk dark:text-white">+ Água</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('medium');
                      setActiveTab('diario');
                      setIsMobileMenuOpen(false);
                    }}
                    className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.07] p-2.5 transition active:scale-95 select-none"
                  >
                    <Book size={17} className="text-emerald-500" />
                    <span className="text-[10.5px] font-black text-dk dark:text-white">Diário</span>
                  </button>
                </div>
              </div>

              {/* Navigation Categories in Clean Segmented Cards */}
              <div className="flex-1 overflow-y-auto px-5 pt-3 pb-4 space-y-4">
                {MOBILE_DRAWER_GROUPS.map((group, i) => (
                  <div key={i}>
                    <p className={cn(
                      "text-[10px] font-black uppercase tracking-[0.18em] mb-2",
                      group.color === 'phys' ? 'text-[color:var(--color-phys)]' : 'text-gd'
                    )}>
                      {group.title}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {group.items.map((item) => {
                        const isActive = activeTab === item.id;
                        const isPhys = group.color === 'phys';
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              triggerHaptic('light');
                              setActiveTab(item.id);
                              setIsMobileMenuOpen(false);
                            }}
                            className={cn(
                              "flex items-center gap-3 p-3 rounded-2xl border text-left transition-all active:scale-[0.97]",
                              isActive
                                ? isPhys
                                  ? "border-[color:var(--color-phys)]/35 bg-[color:var(--color-phys)]/10 text-[color:var(--color-phys)] shadow-sm font-bold"
                                  : "border-gd/35 bg-gd/10 text-gd shadow-sm font-bold"
                                : "border-black/6 bg-black/[0.025] text-dk dark:border-white/8 dark:bg-white/[0.035] dark:text-white/85 font-semibold active:bg-black/5 dark:active:bg-white/6"
                            )}
                          >
                            <div className={cn(
                              "flex h-9 w-9 items-center justify-center rounded-xl shrink-0 transition-colors",
                              isActive
                                ? isPhys ? 'bg-[color:var(--color-phys)]/16 text-[color:var(--color-phys)]' : 'bg-gd/16 text-gd'
                                : 'bg-black/5 dark:bg-white/6 text-gr dark:text-white/60'
                            )}>
                              <item.icon size={17} />
                            </div>
                            <span className="text-[12px] leading-tight truncate">
                              {item.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Compact utility footer with logout */}
              <div className="shrink-0 border-t border-black/5 dark:border-white/8 px-5 py-3 space-y-2 bg-black/[0.015] dark:bg-white/[0.015]">
                <div className="flex items-center gap-1.5">
                  {MOBILE_UTILITY_ITEMS.map((item) => {
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          triggerHaptic('light');
                          setActiveTab(item.id);
                          setIsMobileMenuOpen(false);
                        }}
                        className={cn(
                          "flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-[11px] font-bold transition-all active:scale-95",
                          isActive
                            ? "bg-gd/10 text-gd"
                            : "text-gr hover:text-dk dark:text-white/50 dark:hover:text-white/80"
                        )}
                      >
                        <item.icon size={14} />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-1 text-[11px] text-gr/60 dark:text-white/35">
                  <span>FlexoraMind v0.55.1</span>
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('warning');
                      logout();
                    }}
                    className="inline-flex items-center gap-1 font-bold text-red-500/80 hover:text-red-500 transition-colors active:scale-95"
                  >
                    <LogOut size={13} />
                    Sair
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
});


