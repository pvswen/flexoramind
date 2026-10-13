import { Menu, X, Search, ArrowLeft, LifeBuoy } from 'lucide-react';
import { memo, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAppContext } from '../context/AppContext';
import { ALL_BADGES as BADGES } from '../data/core/badges';
import { cn } from '../lib/utils';
import { SearchBar } from './SearchBar';
import { PillarMark } from './PillarMark';
import { getNavPillar } from '../data/core/nav-items';

const TAB_DESCRIPTIONS: Record<string, string> = {
  passos: 'Passos e caminhada.',
  checklist: 'Rotina do dia.',
  xp: 'Sua evolução.',
  saude: 'Saúde e métricas.',
  mental: 'Bem-estar mental.',
  diario: 'Seus registros.',
  meditacao: 'Pausa guiada.',
  crise: 'Apoio emocional de emergência.',
  sono: 'Qualidade do sono.',
  treinos: 'Sessões de treino.',
  refeicoes: 'Alimentação.',
  calendario: 'Seus compromissos.',
  config: 'Configurações do app.',
  perfil: 'Seu perfil.',
  customizacao: 'Tema e aparência.',
  sobre: 'Visão geral do FlexoraMind.',
  ajuda: 'Suporte e privacidade.',
  changelog: 'Últimas mudanças.',
  compartilhar: 'Compartilhar progresso.',
};

export const Topbar = memo(function Topbar({
  title,
  toggleSidebar,
  isSidebarCollapsed,
  setActiveTab,
  activeTab,
  onGoBack,
}: {
  title: string;
  toggleSidebar: () => void;
  isSidebarCollapsed: boolean;
  setActiveTab: (tab: string) => void;
  activeTab: string;
  onGoBack: () => void;
}) {
  const { state } = useAppContext();
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const activeBadge = useMemo(
    () => BADGES.find((badge) => badge.id === state.customization?.activeBadge),
    [state.customization?.activeBadge],
  );
  const mobileProfileTitle = activeBadge?.name || 'Membro FlexoraMind';

  useEffect(() => {
    const handleAppBackRequest = (event: Event) => {
      if (!isMobileSearchOpen) return;
      event.preventDefault();
      setIsMobileSearchOpen(false);
    };

    window.addEventListener('app-back-request', handleAppBackRequest);
    return () => window.removeEventListener('app-back-request', handleAppBackRequest);
  }, [isMobileSearchOpen]);

  const today = new Date();
  const formattedDate = today.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <div
      className={cn(
        'fixed top-0 flex items-center justify-between px-4 md:px-6 lg:px-8 h-[64px] md:h-[88px] z-50 backdrop-blur-lg transition-[left,width,background-color,border-color] duration-250 theme-chrome-surface',
        'bg-cr/80 border-b border-gl/20 shadow-[0_4px_30px_rgba(0,0,0,0.05)]',
        isSidebarCollapsed
          ? 'w-full left-0'
          : 'w-full min-[1180px]:w-[calc(100%-210px)] min-[1440px]:w-[calc(100%-260px)] left-0 min-[1180px]:left-[210px] min-[1440px]:left-[260px]',
      )}
    >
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
            className="flex items-center justify-between w-full h-full min-w-0 gap-2"
          >
            <div className={cn('flex items-center gap-2 md:gap-4 h-full min-w-0 flex-1 md:flex-none', isMobileSearchOpen && 'hidden min-[1180px]:flex')}>
              <div className="flex items-center gap-1 sm:gap-2 min-w-0">
                {activeTab !== 'dashboard' && (
                  <button
                    onClick={onGoBack}
                    className="min-[1180px]:hidden p-2 rounded-xl hover:bg-gp dark:hover:bg-white/5 text-gd dark:text-dk2 transition-all active:scale-95"
                    aria-label="Voltar"
                  >
                    <ArrowLeft size={20} />
                  </button>
                )}

                <button
                  onClick={toggleSidebar}
                  aria-label={isSidebarCollapsed ? 'Abrir menu lateral' : 'Recolher menu lateral'}
                  className="hidden min-[1180px]:flex p-2 rounded-xl hover:bg-gp dark:hover:bg-white/5 text-gd dark:text-dk2 transition-colors active:scale-95"
                >
                  {isSidebarCollapsed ? <Menu size={20} /> : <X size={20} />}
                </button>
              </div>

              <div className="flex flex-col justify-center h-full min-w-0">
                <div className="flex items-center gap-2 overflow-hidden min-w-0">
                  <PillarMark tab={activeTab} className="shrink-0" />
                  <h2 className="font-serif text-[18px] sm:text-[20px] md:text-[22px] lg:text-[26px] text-dk dark:text-white font-black leading-none tracking-tight line-clamp-1 break-words">
                    {title}
                  </h2>
                </div>

                {activeTab === 'dashboard' && (
                  <div className="hidden min-[380px]:flex items-start overflow-hidden">
                    <p className="text-xs sm:text-[12.5px] text-grl dark:text-gr leading-none items-center ml-[1px] font-medium mt-0.5 line-clamp-1">
                      {`- ${formattedDate}`}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className={cn('hidden min-[580px]:flex flex-1 items-center justify-center px-4 md:px-8 lg:px-12 min-w-0 h-full transition-all', isMobileSearchOpen && 'hidden')}>
              <div className="w-full max-w-2xl">
                <SearchBar setActiveTab={setActiveTab} className="w-full" isOpen={true} hideCloseButton={true} />
              </div>
            </div>

            <div className={cn('flex items-center gap-1 min-[400px]:gap-2 md:gap-4 shrink-0 h-full', isMobileSearchOpen && 'hidden')}>
              {getNavPillar(activeTab) === 'mente' && activeTab !== 'crise' && (
                // Plano "Duas metades": acesso fixo à Emergência nas telas de Mente.
                <button
                  onClick={() => setActiveTab('crise')}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-red-700 px-3 text-xs font-bold text-white shadow-sm transition-transform active:scale-95"
                  aria-label="Abrir Emergência"
                >
                  <LifeBuoy size={15} aria-hidden="true" />
                  <span className="hidden min-[400px]:inline">Ajuda agora</span>
                </button>
              )}
              <button
                onClick={() => setIsMobileSearchOpen(true)}
                className="min-[580px]:hidden p-1.5 rounded-full hover:bg-dk/5 dark:hover:bg-white/5 text-dk/70 dark:text-white/70 transition-all active:scale-95"
                aria-label="Pesquisar"
              >
                <Search size={20} />
              </button>

              <button
                onClick={() => setActiveTab('perfil')}
                className="flex min-[1180px]:hidden items-center transition-transform active:scale-95 hover:opacity-80 h-full px-1 min-w-0 max-w-[42vw] min-[430px]:max-w-[48vw] gap-1.5"
                aria-label="Ir para o perfil"
              >
                <div className="hidden min-[430px]:flex min-w-0 flex-col items-end leading-tight">
                  <span className="inline text-sm font-bold text-dk dark:text-white truncate max-w-[104px]">
                    {state.name || 'Usuário'}
                  </span>
                  <span className="mt-0.5 inline text-xs font-bold text-gd truncate max-w-[114px]">
                    {mobileProfileTitle}
                  </span>
                </div>
                <div className="relative h-8 w-8 shrink-0">
                  <div className="h-full w-full rounded-full overflow-hidden border border-black/10 dark:border-white/10 shadow-sm bg-gd/10">
                    {state.photoURL ? (
                      <img src={state.photoURL} alt={state.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" loading="lazy" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-gd to-gm flex items-center justify-center text-white text-xs font-black">
                        {state.name?.charAt(0)?.toUpperCase() || '?'}
                      </div>
                    )}
                  </div>
                  {activeBadge && (
                    <div className="absolute -left-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border border-gd/30 bg-sb text-gd shadow-sm dark:bg-[#0f131c]">
                      <div className="h-3 w-3">
                        {activeBadge.icon('currentColor')}
                      </div>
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
});
