import React, { useState } from 'react';
import { motion, AnimatePresence, PanInfo } from 'motion/react';
import { cn } from '../lib/utils';
// @ts-ignore
import Logo from '../assets/logo.svg?url';
import { Sparkles, Brain, Smartphone, CheckSquare, Dumbbell, Utensils } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useAppContext } from '../context/AppContext';
import { DAILY_CARDS, DESTAQUE_PHRASES } from '../constants';

export const HomeCarousel = React.memo(({ setActiveTab }: { setActiveTab: (id: string) => void }) => {
  const { state, setAppMode, awardXP, updateState } = useAppContext();
  const { isInstallable, promptInstall } = usePWAInstall();
  const { appMode, tutorialCompleted, startDate } = state;
  const day = React.useMemo(() => new Date().getDay(), []);

  const cards = React.useMemo(() => {
    const destaqueCard = {
      id: 'destaque',
      title: appMode === 'physical' ? 'Mantenha o Foco!' : 'Cultive a Paz',
      desc: DESTAQUE_PHRASES[day],
      icon: appMode === 'physical' ? Sparkles : Brain,
      action: () => setAppMode(appMode === 'physical' ? 'mental' : 'physical'),
      actionText: 'Alternar Modo'
    };

    const pwaCard = {
      id: 'pwa',
      title: 'Instale o FitRoutine',
      desc: 'Coloque o app na tela inicial para a experiência completa e off-line.',
      icon: Smartphone,
      action: async () => {
        const success = await promptInstall();
        if (success) { awardXP(100, 'App Instalado'); updateState({ pwaInstalled: true }); }
      },
      actionText: 'Instalar Agora'
    };

    const sobreCard = {
      id: 'sobre',
      title: 'O que é o FitRoutine?',
      desc: 'Descubra como aproveitar ao máximo o seu novo companheiro diário de bem-estar.',
      icon: Sparkles,
      action: () => setActiveTab('sobre'),
      actionText: 'Conhecer o App'
    };

    // Slot 1: PWA (Sempre que não estiver instalado)
    const card1 = !state.pwaInstalled ? pwaCard : destaqueCard;
    
    // Slot 2: Sobre FitRoutine (Fixo)
    const card2 = sobreCard;

    // Slots 3-5: 3 Cards Únicos filtrados pelo Modo Atual
    const allUniqueCards = DAILY_CARDS.flat().filter((card, index, self) => 
      index === self.findIndex((t) => t.title === card.title)
    );
    const modeCards = allUniqueCards.filter(c => {
      const isMental = ['mental', 'diario', 'meditacao'].includes(c.actionTab);
      return appMode === 'mental' ? isMental : !isMental;
    });

    const startIndex = (day * 3) % modeCards.length;
    let selectedCards = modeCards.slice(startIndex, startIndex + 3);
    if (selectedCards.length < 3) {
      selectedCards = [...selectedCards, ...modeCards.slice(0, 3 - selectedCards.length)];
    }

    const dailyOnes = selectedCards.map(card => ({
      ...card,
      action: () => {
        if (['mental', 'diario', 'meditacao'].includes(card.actionTab)) setAppMode('mental');
        if (['saude', 'treinos', 'refeicoes', 'checklist'].includes(card.actionTab)) setAppMode('physical');
        setActiveTab(card.actionTab);
      }
    }));

    return [card1, card2, ...dailyOnes];
  }, [appMode, day, setActiveTab, setAppMode, isInstallable, state.pwaInstalled, promptInstall, awardXP, updateState]);

  const [currentIndex, setCurrentIndex] = useState(0);

  const handleDragEnd = (e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const swipe = info.offset.x;
    if (swipe < -50) {
      setCurrentIndex((prev) => (prev + 1) % cards.length);
    } else if (swipe > 50) {
      setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
    }
  };

  return (
    <div className="relative w-full overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={cards[currentIndex].id + currentIndex}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.15 }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          onDragEnd={handleDragEnd}
          className={cn(
            "home-carousel-card bg-gradient-to-br rounded-3xl p-6 text-white relative overflow-hidden shadow-shl border border-white/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-white/5",
            "from-gd to-gm dark:from-black/40 dark:to-black/60",
            "h-[220px] flex flex-col justify-between cursor-grab active:cursor-grabbing"
          )}
          style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }}
        >
          <div className="absolute w-[300px] h-[300px] bg-[radial-gradient(circle,rgba(255,255,255,0.15),transparent_70%)] -top-[100px] -right-[100px] rounded-full pointer-events-none" />
          <div className="relative z-10 flex flex-col gap-3 h-full">
            <div className="flex justify-between items-start">
              <div className="bg-white/20 p-3 rounded-2xl border border-white/30 shadow-inner flex items-center justify-center w-12 h-12">
                {(() => {
                  const Icon = cards[currentIndex].icon as React.ElementType;
                  return <Icon size={24} className="text-gl" />;
                })()}
              </div>
              <div className="text-[10px] font-bold tracking-[2px] uppercase bg-white/10 px-3 py-1 rounded-full">
                {currentIndex + 1} / {cards.length}
              </div>
            </div>
            <div className="flex-1 flex flex-col justify-center">
              <h2 className="text-xl font-bold mb-1">{cards[currentIndex].title}</h2>
              <p className="text-sm text-white/90 leading-relaxed line-clamp-2">{cards[currentIndex].desc}</p>
            </div>
            <button 
              onClick={cards[currentIndex].action}
              className="px-4 py-2 bg-white text-xs font-bold rounded-xl shadow-sm text-gd hover:bg-gl transition-all w-fit active:scale-95"
            >
              {cards[currentIndex].actionText}
            </button>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation Indicators */}
      <div className="flex justify-center gap-2 mt-4">
        {cards.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={cn(
              "h-2 rounded-full transition-all duration-300",
              currentIndex === idx ? "bg-gd w-6" : "bg-gray-300 w-2"
            )}
            aria-label={`Ir para o card ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
});
