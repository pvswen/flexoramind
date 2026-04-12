import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, PanInfo } from 'motion/react';
import { cn } from '../lib/utils';

import { Dumbbell, CheckSquare, Leaf, Moon, Utensils, Trophy, Calendar, Share2, Palette, Sparkles } from 'lucide-react';

// ─── Slide Definitions ────────────────────────────────────────────────────────

type Slide = {
  id: string;
  tab: string;
  eyebrow: string;
  title: string;
  desc: string;
  Icon: React.FC<{ className?: string }>;
  gradient: string;
  pill: string;
};

const SOBRE_SLIDE: Slide = {
  id: 'sobre',
  tab: 'sobre',
  eyebrow: 'Descubra',
  title: 'O que é o FlexoraMind?',
  desc: 'Entenda como aproveitar ao máximo seu ecossistema diário de bem-estar.',
  Icon: Sparkles,
  gradient: 'from-[#3A86FF] via-[#2E6FE8] to-[#1c52c2]',
  pill: 'Conhecer app',
};

const FEATURE_SLIDES: Slide[] = [
  {
    id: 'treinos',
    tab: 'treinos',
    eyebrow: 'Corpo',
    title: 'Treinos inteligentes',
    desc: 'Academia, casa ou personalizado. Tracker com timer, histórico e desafios semanais.',
    Icon: Dumbbell,
    gradient: 'from-[#2EC4B6] via-[#1ea89e] to-[#1188a0]',
    pill: 'Iniciar treino',
  },
  {
    id: 'checklist',
    tab: 'checklist',
    eyebrow: 'Rotina',
    title: 'Rotina com modo foco',
    desc: 'Hábitos por módulo, pomodoro integrado e XP a cada tarefa concluída.',
    Icon: CheckSquare,
    gradient: 'from-[#5856D6] via-[#4845c2] to-[#2d2b94]',
    pill: 'Ir para rotina',
  },
  {
    id: 'mental',
    tab: 'mental',
    eyebrow: 'Mente',
    title: 'Saúde mental completa',
    desc: 'Diário emocional, meditação guiada, scan corporal e respiração anti-estresse.',
    Icon: Leaf,
    gradient: 'from-[#7C63E8] via-[#6b50d4] to-[#5438b8]',
    pill: 'Explorar mente',
  },
  {
    id: 'sono',
    tab: 'sono',
    eyebrow: 'Sono',
    title: 'Balanço de sono',
    desc: 'Registre horas e qualidade, veja seu score semanal e protocolo noturno guiado.',
    Icon: Moon,
    gradient: 'from-[#1e4080] via-[#1a3568] to-[#111f42]',
    pill: 'Registrar sono',
  },
  {
    id: 'refeicoes',
    tab: 'refeicoes',
    eyebrow: 'Nutrição',
    title: 'Alimentação e jejum',
    desc: 'Plano semanal, macros, jejum intermitente e lista de compras integrada.',
    Icon: Utensils,
    gradient: 'from-[#d97706] via-[#c46a05] to-[#9f4d00]',
    pill: 'Ver cardápio',
  },
  {
    id: 'xp',
    tab: 'xp',
    eyebrow: 'Progresso',
    title: 'XP e missões',
    desc: 'Evolua de nível, complete missões, desbloqueie badges e veja seu roadmap de crescimento.',
    Icon: Trophy,
    gradient: 'from-[#f59e0b] via-[#e08d0a] to-[#b96d00]',
    pill: 'Ver progresso',
  },
  {
    id: 'calendario',
    tab: 'calendario',
    eyebrow: 'Agenda',
    title: 'Agenda e lembretes',
    desc: 'Calendário de progresso, lembretes recorrentes e histórico semanal em um só lugar.',
    Icon: Calendar,
    gradient: 'from-[#2EC4B6] via-[#3a86ff] to-[#5856D6]',
    pill: 'Abrir agenda',
  },
  {
    id: 'compartilhar',
    tab: 'compartilhar',
    eyebrow: 'Social',
    title: 'Compartilhe resultados',
    desc: 'Gere cards Story e Feed com seus stats reais, tema do app e mensagem personalizada.',
    Icon: Share2,
    gradient: 'from-[#ec4899] via-[#d93d89] to-[#b82070]',
    pill: 'Criar card',
  },
  {
    id: 'customizacao',
    tab: 'customizacao',
    eyebrow: 'Visual',
    title: '+20 temas disponíveis',
    desc: 'Bosque, Neon, Dreamcore, Katana e muito mais. Glass blur, gradientes e backgrounds exclusivos.',
    Icon: Palette,
    gradient: 'from-[#6366f1] via-[#4f46e5] to-[#312e81]',
    pill: 'Personalizar',
  },
];

// ─── Component ────────────────────────────────────────────────────────────────

export const HomeCarousel = React.memo(({ setActiveTab }: { setActiveTab: (id: string) => void }) => {
  const currentSlides = React.useMemo(() => {
    const day = new Date().getDay();
    const startIndex = day % FEATURE_SLIDES.length;
    const selected = [
      ...FEATURE_SLIDES.slice(startIndex),
      ...FEATURE_SLIDES.slice(0, startIndex)
    ].slice(0, 5);
    return [SOBRE_SLIDE, ...selected];
  }, []);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [direction, setDirection] = useState(1);

  const goTo = useCallback((idx: number, dir = 1) => {
    setDirection(dir);
    setCurrentIndex(idx);
  }, []);

  const goNext = useCallback(() => {
    goTo((currentIndex + 1) % currentSlides.length, 1);
  }, [currentIndex, goTo, currentSlides.length]);

  const goPrev = useCallback(() => {
    goTo((currentIndex - 1 + currentSlides.length) % currentSlides.length, -1);
  }, [currentIndex, goTo, currentSlides.length]);

  // Auto-advance every 5s
  useEffect(() => {
    if (isPaused) return;
    const id = setInterval(goNext, 5000);
    return () => clearInterval(id);
  }, [isPaused, goNext]);

  const handleDragEnd = (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -50) goNext();
    else if (info.offset.x > 50) goPrev();
  };

  const slide = currentSlides[currentIndex];

  return (
    <div
      className="relative w-full select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Card */}
      <div className="relative overflow-hidden rounded-3xl shadow-xl" style={{ minHeight: 200 }}>
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={slide.id}
            custom={direction}
            initial={{ opacity: 0, x: direction * 48 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -48 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.12}
            onDragEnd={handleDragEnd}
            className={cn(
              'relative w-full h-full min-h-[200px] flex flex-col justify-between p-5 sm:p-6',
              'bg-gradient-to-br cursor-grab active:cursor-grabbing overflow-hidden',
              slide.gradient,
            )}
          >
            {/* Background radial glow */}
            <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-3xl" />
            <div className="pointer-events-none absolute -left-8 bottom-0 h-36 w-36 rounded-full bg-black/10 blur-2xl" />

            {/* Top row */}
            <div className="relative z-10 flex items-start justify-between">
              <div className="flex flex-col gap-1">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-2.5 py-0.5 text-[9px] font-black uppercase tracking-[0.2em] text-white/90 w-fit">
                  {slide.eyebrow}
                </span>
                <h2 className="text-[1.35rem] font-black leading-tight tracking-tight text-white mt-1 drop-shadow-sm">
                  {slide.title}
                </h2>
              </div>
              {/* Large bg icon */}
              <div className="h-16 w-16 shrink-0 -mt-1 -mr-1 opacity-80 text-white">
                <slide.Icon className="h-full w-full" />
              </div>
            </div>

            {/* Description */}
            <p className="relative z-10 mt-3 text-[13px] leading-relaxed text-white/85 line-clamp-2 max-w-[80%]">
              {slide.desc}
            </p>

            {/* Bottom row */}
            <div className="relative z-10 mt-4 flex items-center justify-between">
              <button
                onClick={() => setActiveTab(slide.tab)}
                className="rounded-xl bg-white/20 border border-white/30 backdrop-blur-md px-4 py-2 text-[11px] font-black tracking-wide text-white hover:bg-white/30 active:scale-95 transition-all"
              >
                {slide.pill} →
              </button>
              {/* Progress dots inline */}
              <div className="flex items-center gap-1.5">
                {currentSlides.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => goTo(idx, idx > currentIndex ? 1 : -1)}
                    className={cn(
                      'h-1.5 rounded-full transition-all duration-300',
                      idx === currentIndex ? 'bg-white w-5' : 'bg-white/35 w-1.5'
                    )}
                    aria-label={`Slide ${idx + 1}`}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Left / Right tap zones */}
        <button
          onClick={goPrev}
          className="absolute left-0 top-0 bottom-0 w-10 z-20 opacity-0"
          aria-label="Anterior"
        />
        <button
          onClick={goNext}
          className="absolute right-0 top-0 bottom-0 w-10 z-20 opacity-0"
          aria-label="Próximo"
        />
      </div>
    </div>
  );
});
