import React from 'react';
import { motion } from 'motion/react';
import { cn, glassCardClass } from '../lib/utils';
import {
  LayoutGrid, Heart, Brain, Trophy, Target, Dumbbell,
  Utensils, CheckSquare, Activity, Book, Sparkles, Moon,
  Calendar, Home, ChevronRight, Gamepad2,
} from 'lucide-react';

interface Section {
  id: string;
  title: string;
  subtitle: string;
  desc: string;
  icon: React.ElementType;
  color: string;
  bg: string;
  glow: string;
  tabAction: string;
  modules?: { name: string; icon: React.ElementType }[];
  span?: boolean; // whether this card spans 2 cols on md
}

const sections: Section[] = [
  {
    id: 'intro',
    title: 'O Ecossistema ZenFit',
    subtitle: 'Sua matriz unificada de performance humana.',
    desc: 'O ZenFit não é apenas um rastreador. É um ecossistema projetado para unir o seu desenvolvimento físico (hipertrofia e nutrição) com o seu equilíbrio mental (foco, sono e controle emocional). Tudo em uma única interface inteligente.',
    icon: LayoutGrid,
    color: 'text-[#3A86FF]',
    bg: 'bg-[#3A86FF]/10',
    glow: 'shadow-[0_0_30px_rgba(58,134,255,0.18)]',
    tabAction: 'dashboard',
    span: true,
  },
  {
    id: 'visao_geral',
    title: 'Visão Geral',
    subtitle: 'Centro de controle estratégico.',
    desc: 'Comece o seu dia pelo Início. Visualize o resumo das suas vitórias, acesso rápido às tarefas e o impacto das suas ações. Use a Agenda Geral para gerir treinos, sono e humor em um calendário unificado.',
    icon: Home,
    color: 'text-indigo-400',
    bg: 'bg-indigo-500/10',
    glow: 'shadow-[0_0_24px_rgba(99,102,241,0.15)]',
    tabAction: 'dashboard',
    modules: [
      { name: 'Início', icon: Home },
      { name: 'Agenda', icon: Calendar },
    ],
  },
  {
    id: 'saude',
    title: 'Saúde Física',
    subtitle: 'Engenharia aplicada ao seu corpo.',
    desc: 'Construa disciplina e hipertrofia com dados precisos. Registre métricas corporais, acompanhe macros diários, monte sua rotina e gerencie hidratação.',
    icon: Heart,
    color: 'text-[#2EC4B6]',
    bg: 'bg-[#2EC4B6]/10',
    glow: 'shadow-[0_0_24px_rgba(46,196,182,0.15)]',
    tabAction: 'saude',
    modules: [
      { name: 'Treinos', icon: Dumbbell },
      { name: 'Refeições', icon: Utensils },
      { name: 'Rotina', icon: CheckSquare },
      { name: 'Métricas', icon: Activity },
    ],
  },
  {
    id: 'mente',
    title: 'Saúde Mental',
    subtitle: 'A base para uma constância inabalável.',
    desc: 'Utilize o Diário de Humor para entender suas oscilações emocionais, faça sessões de Meditação para focar e alinhe o ritmo natural com o Balanço de Sono.',
    icon: Brain,
    color: 'text-[#3A86FF]',
    bg: 'bg-[#3A86FF]/10',
    glow: 'shadow-[0_0_24px_rgba(58,134,255,0.15)]',
    tabAction: 'mental',
    modules: [
      { name: 'Mente', icon: Brain },
      { name: 'Diário', icon: Book },
      { name: 'Meditação', icon: Sparkles },
      { name: 'Sono', icon: Moon },
    ],
  },
  {
    id: 'gamificacao',
    title: 'Progressão Gamificada',
    subtitle: 'Transforme disciplina em jogo.',
    desc: 'Cada copo de água, treino pesado ou noite bem dormida te recompensa com XP. Complete missões e conquiste Patentes.',
    icon: Trophy,
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    glow: 'shadow-[0_0_24px_rgba(251,191,36,0.15)]',
    tabAction: 'xp',
    span: true,
    modules: [
      { name: 'Progresso (XP)', icon: Trophy },
      { name: 'Missões', icon: Target },
    ],
  },
];

export function Sobre({ setActiveTab }: { setActiveTab: (id: string) => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="pb-24 pt-2 md:pt-4 max-w-4xl mx-auto"
    >
      {/* Header */}
      <div className="text-center mb-8 space-y-2">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#3A86FF]/10 text-[#3A86FF] text-[10px] font-black uppercase tracking-widest ring-1 ring-[#3A86FF]/20">
          <Gamepad2 size={12} className="animate-pulse" />
          <span>Tutorial Interativo ZenFit</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-black text-dk dark:text-white tracking-tighter leading-tight">
          Dominando o Sistema.
        </h1>
        <p className="text-gr dark:text-white/50 max-w-lg mx-auto text-sm leading-relaxed">
          Aprenda a utilizar cada engrenagem da aplicação para construir a rotina definitiva.
        </p>
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {sections.map((section, i) => {
          const Icon = section.icon;
          return (
            <motion.button
              key={section.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.3 }}
              onClick={() => setActiveTab(section.tabAction)}
              className={cn(
                glassCardClass,
                'p-6 text-left flex flex-col gap-4 hover:scale-[1.015] active:scale-[0.99] transition-all duration-200 group',
                section.glow,
                section.span ? 'sm:col-span-2' : '',
              )}
            >
              {/* Top row */}
              <div className="flex items-start justify-between gap-4">
                <div className={cn('w-12 h-12 rounded-2xl flex items-center justify-center shrink-0', section.bg)}>
                  <Icon size={24} className={section.color} />
                </div>
                <ChevronRight
                  size={18}
                  className="text-dk/20 dark:text-white/20 mt-1 group-hover:translate-x-0.5 transition-transform shrink-0"
                />
              </div>

              {/* Text */}
              <div>
                <p className={cn('text-[10px] font-black uppercase tracking-widest mb-1', section.color)}>
                  {section.subtitle}
                </p>
                <h2 className="text-lg font-black text-dk dark:text-white leading-snug mb-2">
                  {section.title}
                </h2>
                <p className="text-[13px] text-gr dark:text-white/50 leading-relaxed">
                  {section.desc}
                </p>
              </div>

              {/* Module pills */}
              {section.modules && (
                <div className="flex flex-wrap gap-2 mt-auto pt-2">
                  {section.modules.map((mod, j) => {
                    const ModIcon = mod.icon;
                    return (
                      <div
                        key={j}
                        className={cn(
                          'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold bg-dk/5 dark:bg-white/5 border border-black/5 dark:border-white/5',
                          section.color,
                        )}
                      >
                        <ModIcon size={12} />
                        {mod.name}
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* CTA */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-8 text-center"
      >
        <button
          onClick={() => setActiveTab('dashboard')}
          className="inline-flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-[#2EC4B6] to-[#3A86FF] text-white font-black rounded-full shadow-xl hover:opacity-90 transition-all text-sm uppercase tracking-widest"
        >
          <Sparkles size={16} />
          Começar Jornada
        </button>
      </motion.div>
    </motion.div>
  );
}
