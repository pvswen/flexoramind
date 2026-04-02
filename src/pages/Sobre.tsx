import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from '../components/CardGlow';
import { Sparkles, Trophy, Activity, Heart, Brain, Moon, Book, Dumbbell, Utensils, CheckSquare, Home, Calendar, LayoutGrid, ChevronRight, ChevronLeft, Target, Gamepad2 } from 'lucide-react';

export function Sobre({ setActiveTab }: { setActiveTab: (id: string) => void }) {
  const [activeStep, setActiveStep] = useState(0);

  const tutorialSteps = [
    {
      id: 'intro',
      title: 'O Ecossistema ZenFit',
      subtitle: 'Sua matriz unificada de performance humana.',
      desc: 'O ZenFit não é apenas um rastreador. É um ecossistema projetado para unir o seu desenvolvimento físico (hipertrofia e nutrição) com o seu equilíbrio mental (foco, sono e controle emocional). Tudo em uma única interface inteligente.',
      icon: LayoutGrid,
      color: 'text-[#3A86FF]',
      bg: 'bg-[#3A86FF]/10',
      tabAction: 'dashboard',
      bgImg: 'radial-gradient(circle at 100% 0%, rgba(58,134,255,0.15) 0%, transparent 50%)'
    },
    {
      id: 'visao_geral',
      title: '1. Visão Geral',
      subtitle: 'O seu centro de controle estratégico.',
      desc: 'Comece o seu dia pelo Início. Aqui você visualiza o resumo das suas vitórias, acesso rápido às suas tarefas e o impacto geral das suas ações. Utilize a Agenda Geral para gerenciar o histórico completo dos seus treinos, sono e humor em um calendário unificado.',
      icon: Home,
      color: 'text-indigo-400',
      bg: 'bg-indigo-500/10',
      tabAction: 'dashboard',
      modules: [
        { name: 'Início', icon: Home },
        { name: 'Agenda Geral', icon: Calendar }
      ],
      bgImg: 'radial-gradient(circle at 0% 100%, rgba(99,102,241,0.15) 0%, transparent 50%)'
    },
    {
      id: 'saude',
      title: '2. Saúde Física',
      subtitle: 'Engenharia aplicada ao seu corpo.',
      desc: 'Construa disciplina e hipertrofia com dados precisos. Registre suas métricas corporais, acompanhe o TDEE e os macros diários, monte sua rotina de treinamento e gerencie sua hidratação e afazeres diários.',
      icon: Heart,
      color: 'text-[#2EC4B6]',
      bg: 'bg-[#2EC4B6]/10',
      tabAction: 'saude',
      modules: [
        { name: 'Treinos', icon: Dumbbell },
        { name: 'Refeições', icon: Utensils },
        { name: 'Rotina', icon: CheckSquare },
        { name: 'Métricas', icon: Activity }
      ],
      bgImg: 'radial-gradient(circle at 100% 100%, rgba(46,196,182,0.12) 0%, transparent 50%)'
    },
    {
      id: 'mente',
      title: '3. Saúde Mental',
      subtitle: 'A base para uma constância inabalável.',
      desc: 'A mente sustenta o corpo. Utilize o Diário de Humor para entender suas oscilações emocionais, faça sessões de Meditação para focar, e alinhe o seu ritmo natural com o Balanço de Sono.',
      icon: Brain,
      color: 'text-[#3A86FF]',
      bg: 'bg-[#3A86FF]/10',
      tabAction: 'mental',
      modules: [
        { name: 'Mente', icon: Brain },
        { name: 'Diário de Humor', icon: Book },
        { name: 'Meditação', icon: Sparkles },
        { name: 'Sono', icon: Moon }
      ],
      bgImg: 'radial-gradient(circle at 50% 0%, rgba(58,134,255,0.15) 0%, transparent 50%)'
    },
    {
      id: 'gamificacao',
      title: '4. Progressão Gamificada',
      subtitle: 'Transforme disciplina em jogo.',
      desc: 'Cada copo de água, treino pesado ou noite bem dormida te recompensa com Experiência (XP). Complete missões e conquiste Patentes. Você não compete contra ferramentas, apenas contra as suas próprias estatísticas de ontem.',
      icon: Trophy,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
      tabAction: 'xp',
      modules: [
        { name: 'Progresso (XP)', icon: Trophy },
        { name: 'Missões', icon: Target }
      ],
      bgImg: 'radial-gradient(circle at 0% 0%, rgba(251,191,36,0.15) 0%, transparent 50%)'
    }
  ];

  const nextStep = () => setActiveStep(prev => Math.min(prev + 1, tutorialSteps.length - 1));
  const prevStep = () => setActiveStep(prev => Math.max(prev - 1, 0));

  const currentStepData = tutorialSteps[activeStep];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-5xl mx-auto flex flex-col justify-center min-h-[calc(100dvh-180px)] md:min-h-0 md:space-y-8 pb-10 md:pb-32 pt-0 md:pt-4 px-4 sm:px-6 overflow-hidden"
    >
      <div className="text-center mb-6 md:mb-10 space-y-2 md:space-y-4 shrink-0">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#3A86FF]/10 text-[#3A86FF] text-[9px] md:text-[10px] font-black uppercase tracking-widest ring-1 ring-[#3A86FF]/20 shadow-[0_0_15px_rgba(58,134,255,0.2)]">
          <Gamepad2 size={12} className="animate-pulse" />
          <span>Tutorial Interativo ZenFit</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-serif font-black text-dk dark:text-white tracking-tighter leading-tight">
          Dominando o Sistema.
        </h1>
        <p className="text-gr dark:text-white/60 max-w-xl mx-auto text-[11px] sm:text-base leading-relaxed">
          Aprenda a utilizar cada engrenagem da aplicação para construir a rotina definitiva.
        </p>
      </div>

      {/* Main Interactive Viewer */}
      <div className={cn(glassCardClass, "relative overflow-hidden p-0 border border-[#3A86FF]/20 bg-dk dark:bg-black/40 shadow-2xl min-h-[400px] md:min-h-[480px] flex flex-col flex-1 max-h-[70vh] md:max-h-none")}>
        <div className="absolute inset-0 transition-all duration-1000 ease-in-out" style={{ backgroundImage: currentStepData.bgImg }} />
        
        {/* Progress Bar Top */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-black/20 dark:bg-white/5 flex">
          {tutorialSteps.map((step, i) => (
            <div 
              key={step.id} 
              className={cn(
                "h-full flex-1 transition-all duration-500",
                i <= activeStep ? "bg-[#3A86FF] shadow-[0_0_10px_rgba(58,134,255,0.5)]" : "bg-transparent",
                i < tutorialSteps.length - 1 && "border-r border-black/10 dark:border-white/10"
              )}
            />
          ))}
        </div>

        {/* Content Area */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-8 sm:p-12 text-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStepData.id}
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 1.05, opacity: 0, y: -20 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="max-w-2xl w-full flex flex-col items-center"
            >
              <div className={cn("w-20 h-20 sm:w-24 sm:h-24 rounded-3xl flex items-center justify-center mb-8 shadow-xl border border-white/10", currentStepData.bg, currentStepData.color)}>
                <currentStepData.icon size={48} className="drop-shadow-lg" />
              </div>
              
              <h2 className="text-3xl sm:text-4xl font-black text-white mb-2">{currentStepData.title}</h2>
              <h3 className={cn("text-sm sm:text-base font-bold uppercase tracking-widest mb-6", currentStepData.color)}>
                {currentStepData.subtitle}
              </h3>
              
              <p className="text-white/80 leading-relaxed text-base sm:text-lg mb-8">
                {currentStepData.desc}
              </p>

              {currentStepData.modules && (
                <div className="flex flex-wrap items-center justify-center gap-3 w-full">
                  {currentStepData.modules.map((mod, i) => (
                    <div key={i} className="flex items-center gap-2 px-4 py-2 bg-black/40 rounded-xl border border-white/5 text-white/90 text-xs font-bold ring-1 ring-white/5 shadow-inner">
                      <mod.icon size={14} className={currentStepData.color} />
                      {mod.name}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation Footer */}
        <div className="relative z-10 border-t border-white/10 bg-black/20 p-4 sm:p-8 flex items-center justify-between">
          <button
            onClick={prevStep}
            disabled={activeStep === 0}
            className={cn(
              "px-5 py-3 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center gap-2 transition-all duration-300 border",
              activeStep === 0 
                ? "opacity-30 cursor-not-allowed border-transparent text-white" 
                : "bg-white/5 text-white hover:bg-white/10 border-white/10 hover:border-white/20"
            )}
          >
            <ChevronLeft size={16} /> Anterior
          </button>

          <button
            onClick={() => setActiveTab(currentStepData.tabAction)}
            className="hidden sm:flex px-6 py-3 bg-[#3A86FF]/20 text-[#3A86FF] hover:bg-[#3A86FF] hover:text-white border border-[#3A86FF]/30 hover:border-[#3A86FF] rounded-2xl font-black text-xs uppercase tracking-wider items-center gap-2 transition-all shadow-[0_0_20px_rgba(58,134,255,0.15)] hover:shadow-[0_0_30px_rgba(58,134,255,0.4)]"
          >
            Acessar Módulo
          </button>

          <button
            onClick={activeStep === tutorialSteps.length - 1 ? () => setActiveTab('dashboard') : nextStep}
            className={cn(
              "px-5 py-3 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center gap-2 transition-all duration-300 shadow-xl",
              activeStep === tutorialSteps.length - 1
                ? "bg-gradient-to-r from-[#2EC4B6] to-[#3A86FF] text-white hover:opacity-90"
                : "bg-white text-black hover:bg-white/90"
            )}
          >
            {activeStep === tutorialSteps.length - 1 ? 'Começar Jornada' : 'Próximo'}
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

    </motion.div>
  );
}
