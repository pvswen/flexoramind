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
  const { state, logout } = useAppContext();
  const { pomodoro, selfCareTimer, workoutTimer } = useTimerContext();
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
        setActiveTab('checklist');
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
      "fixed top-0 flex items-center justify-between px-4 md:px-6 lg:px-8 h-[64px] md:h-[88px] z-50 backdrop-blur-2xl transition-all duration-700",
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
            className="flex items-center justify-between w-full h-full"
          >
            {/* Left Section: Nav & Title */}
            <div className={cn("flex items-center gap-2 md:gap-4 h-full shrink-0", isMobileSearchOpen && "hidden md:flex")}>
              {/* Sidebar Toggle & Back Buttons */}
              <div className="flex items-center gap-1 sm:gap-2">
                {activeTab !== 'dashboard' && (
                  <button 
                    onClick={() => {
                      const event = new CustomEvent('app-back-request', { cancelable: true });
                      window.dispatchEvent(event);
                      if (!event.defaultPrevented) {
                        setActiveTab(previousTab !== activeTab ? previousTab : 'dashboard');
                      }
                    }}
                    className="md:hidden p-2 rounded-xl hover:bg-gp dark:hover:bg-white/5 text-gd dark:text-dk2 transition-all active:scale-95"
                    aria-label="Voltar"
                  >
                    <ArrowLeft size={20} />
                  </button>
                )}
                
                <button 
                  onClick={toggleSidebar}
                  className="hidden md:flex p-2 rounded-xl hover:bg-gp dark:hover:bg-white/5 text-gd dark:text-dk2 transition-colors active:scale-95"
                >
                  {isSidebarCollapsed ? <Menu size={20} /> : <X size={20} />}
                </button>
              </div>
              {/* Page Identity: Title and Description */}
              <div className="flex flex-col justify-center h-full min-w-0">
                <div className="flex items-center overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`title-${title}`}
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -20, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                    >
                      <h2 className="font-serif text-[18px] sm:text-[20px] md:text-[22px] lg:text-[26px] text-dk dark:text-white font-black leading-none tracking-tight">
                        {title}
                      </h2>
                    </motion.div>
                  </AnimatePresence>
                </div>
                
                <div className="hidden min-[380px]:flex items-start overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.p 
                      key={activeTab === 'dashboard' ? 'date' : `desc-${activeTab}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                      className="text-[10px] sm:text-[11px] text-grl dark:text-gr leading-none items-center ml-[1px] font-medium mt-0.5"
                    >
                      {activeTab === 'dashboard' ? `— ${formattedDate}` : (
                        {
                          checklist: 'Acompanhe e conclua sua rotina diária.',
                          xp: 'Veja sua evolução e marcos alcançados.',
                          saude: 'Gerencie seu bem-estar físico e métricas.',
                          mental: 'Cuide do seu equilíbrio e clareza mental.',
                          diario: 'Registre seus pensamentos e emoções.',
                          meditacao: 'Pratique a atenção plena e relaxamento.',
                          sono: 'Monitore a qualidade do seu descanso.',
                          treinos: 'Execute e acompanhe suas sessões de treino.',
                          refeicoes: 'Controle sua alimentação e nutrição.',
                          calendario: 'Planeje suas atividades e compromissos.',
                          config: 'Ajuste as configurações do seu ZenFit.',
                          perfil: 'Visualize seu histórico e estatísticas.',
                          customizacao: 'Escolha o tema que mais combina com você.',
                          sobre: 'Saiba mais sobre o propósito do ZenFit.',
                          ajuda: 'Tire suas dúvidas e conheça seus direitos.',
                          changelog: 'Acompanhe a evolução constante do app.',
                          'notificacoes-ajuda': 'Configure como deseja ser lembrado.',
                          compartilhar: 'Divulgue seu progresso com seus amigos.',
                        }[activeTab] || 'Bem-vindo de volta ao ZenFit.'
                      )}
                    </motion.p>
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* Middle Section: Global Search */}
            <div className={cn("hidden min-[580px]:flex flex-1 items-center justify-center px-4 md:px-8 lg:px-12 min-w-0 h-full transition-all", isMobileSearchOpen && "hidden")}>
              <div className="w-full max-w-2xl">
                <SearchBar setActiveTab={setActiveTab} className="w-full" isOpen={true} hideCloseButton={true} />
              </div>
            </div>

            {/* Right Section: Mobile Search & Profile */}
            <div className={cn("flex items-center gap-1 min-[400px]:gap-2 md:gap-4 shrink-0 h-full", isMobileSearchOpen && "hidden")}>
              <button 
                onClick={() => setIsMobileSearchOpen(true)}
                className="min-[580px]:hidden p-1.5 rounded-full hover:bg-dk/5 dark:hover:bg-white/5 text-dk/70 dark:text-white/70 transition-all active:scale-95"
                aria-label="Pesquisar"
              >
                <Search size={20} />
              </button>

              <button
                onClick={() => setActiveTab('perfil')}
                className="flex md:hidden items-center transition-transform active:scale-95 hover:opacity-80 h-full px-1 min-w-fit gap-1.5"
                aria-label="Ir para o perfil"
              >
                <div className="flex items-center gap-1">
                  {state.customization?.activeBadge && (
                    <div className="w-5 h-5 text-gd shrink-0 flex items-center justify-center">
                      {BADGES.find(b => b.id === state.customization.activeBadge)?.icon('currentColor')}
                    </div>
                  )}
                  <span className="hidden min-[360px]:inline text-sm font-bold text-dk dark:text-white leading-tight">
                    {state.name.split(' ')[0]}
                  </span>
                </div>
                <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-white/20 shadow-md shrink-0 bg-gd/10">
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
