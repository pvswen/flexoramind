import React, { useState } from 'react';
import { motion, AnimatePresence, PanInfo } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';
import { DAILY_CARDS, DESTAQUE_PHRASES } from '../constants';

type CarouselCard = {
  id: string;
  title: string;
  desc: string;
  icon: React.ElementType;
  action: () => void;
  actionText: string;
};

const RunIcon = ({ size = 24, className }: { size?: number | string; className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    stroke="currentColor"
    strokeWidth="6"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <circle cx="50" cy="15" r="10" />
    <path d="M 45 32 L 35 32 L 10 45 L 2 30 L 12 40 L 15 58 L 35 50 L 35 70 L 15 80 L 15 98 L 30 98 L 30 80 L 50 72 L 60 85 L 85 98 L 95 88 L 70 75 L 65 65 L 60 50 L 80 60 L 85 80 L 98 72 L 90 50 L 65 32 L 55 32 Z" />
  </svg>
);

export const HomeCarousel = React.memo(({ setActiveTab }: { setActiveTab: (id: string) => void }) => {
  const day = React.useMemo(() => new Date().getDay(), []);

  const cards = React.useMemo(() => {
    const destaqueCard: CarouselCard = {
      id: 'destaque',
      title: 'Mente e Corpo Sãos',
      desc: DESTAQUE_PHRASES[day],
      icon: RunIcon,
      action: () => setActiveTab('diario'),
      actionText: 'Escrever Agora',
    };

    const sobreCard: CarouselCard = {
      id: 'sobre',
      title: 'O que é o ZenFit?',
      desc: 'Descubra como aproveitar ao máximo o seu novo companheiro diário de bem-estar.',
      icon: Sparkles,
      action: () => setActiveTab('sobre'),
      actionText: 'Conhecer o App',
    };

    const allUniqueCards = DAILY_CARDS.flat().filter((card, index, self) => index === self.findIndex((t) => t.title === card.title));
    const startIndex = (day * 3) % allUniqueCards.length;
    let selectedCards = allUniqueCards.slice(startIndex, startIndex + 3);

    if (selectedCards.length < 3) {
      selectedCards = [...selectedCards, ...allUniqueCards.slice(0, 3 - selectedCards.length)];
    }

    const dailyOnes: CarouselCard[] = selectedCards.map((card) => ({
      id: card.id,
      title: card.title,
      desc: card.desc,
      icon: card.icon as React.ElementType,
      action: () => setActiveTab(card.actionTab),
      actionText: card.actionText,
    }));

    return [destaqueCard, sobreCard, ...dailyOnes];
  }, [day, setActiveTab]);

  const [currentIndex, setCurrentIndex] = useState(0);

  const handleDragEnd = (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const swipe = info.offset.x;
    if (swipe < -50) {
      setCurrentIndex((prev) => (prev + 1) % cards.length);
    } else if (swipe > 50) {
      setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length);
    }
  };

  return (
    <div className="relative w-full overflow-hidden py-6 -my-6">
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
            'home-carousel-card bg-gradient-to-br rounded-3xl p-6 text-white relative overflow-hidden shadow-shl border border-white/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-white/5',
            'from-[#2563EB] via-[#1E78E8] to-[#18B7C9]',
            'h-[220px] flex flex-col justify-between cursor-grab active:cursor-grabbing',
          )}
          style={{ transform: 'translateZ(0)' }}
        >
          <div className="absolute w-[300px] h-[300px] bg-[radial-gradient(circle,rgba(255,255,255,0.15),transparent_70%)] -top-[100px] -right-[100px] rounded-full pointer-events-none" />
          <div className="relative z-10 flex flex-col gap-3 h-full">
            <div className="flex justify-between items-start">
              <div className="bg-white/18 p-3 rounded-2xl border border-white/24 shadow-inner flex items-center justify-center w-12 h-12 text-[#D8F3FF]">
                {(() => {
                  const Icon = cards[currentIndex].icon;
                  return <Icon size={24} className="text-current" />;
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
              className="px-4 py-2 bg-white text-xs font-bold rounded-xl shadow-sm text-[#2563EB] hover:bg-[#E8F2FF] hover:text-[#1F5FD3] transition-all w-fit active:scale-95"
            >
              {cards[currentIndex].actionText}
            </button>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-center gap-2 mt-4">
        {cards.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={cn('h-2 rounded-full transition-all duration-300', currentIndex === idx ? 'bg-gd w-6' : 'bg-cd dark:bg-white/20 w-2')}
            aria-label={`Ir para o card ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
});
