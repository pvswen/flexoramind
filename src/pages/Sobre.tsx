import React from 'react';
import { motion } from 'motion/react';
import { cn, glassCardClass } from '../lib/utils';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Brain,
  CalendarDays,
  CheckSquare,
  Dumbbell,
  Footprints,
  Heart,
  Home,
  Moon,
  Sparkles,
  Target,
  Trophy,
  Utensils,
  Zap,
} from 'lucide-react';

type TabId =
  | 'dashboard'
  | 'saude'
  | 'mental'
  | 'xp'
  | 'passos'
  | 'calendario'
  | 'checklist';

type JourneyStep = {
  id: string;
  eyebrow: string;
  title: string;
  desc: string;
  icon: React.ElementType;
  tab: TabId;
  cta: string;
  accent: string;
  pill: string;
};

type FocusCard = {
  id: string;
  title: string;
  subtitle: string;
  desc: string;
  icon: React.ElementType;
  tab: TabId;
  cta: string;
  chipColor: string;
  chips: string[];
};

const JOURNEY_STEPS: JourneyStep[] = [
  {
    id: 'inicio',
    eyebrow: 'PASSO 01',
    title: 'Abra o app e entenda seu dia em segundos',
    desc: 'O Início funciona como painel central. Ali você vê rotina, progresso, hidratação, sono e atalhos para o que precisa fazer agora.',
    icon: Home,
    tab: 'dashboard',
    cta: 'Abrir Início',
    accent: 'from-[#3A86FF]/18 via-[#3A86FF]/6 to-transparent',
    pill: 'text-[#3A86FF] bg-[#3A86FF]/10',
  },
  {
    id: 'foco',
    eyebrow: 'PASSO 02',
    title: 'Escolha seu foco sem se perder em menus',
    desc: 'Quer cuidar do corpo? Vá para Saúde. Quer organizar a mente? Vá para Mente. Quer ver evolução? O progresso gamificado fica no XP.',
    icon: Target,
    tab: 'saude',
    cta: 'Ir para Saúde',
    accent: 'from-[#2EC4B6]/18 via-[#2EC4B6]/6 to-transparent',
    pill: 'text-[#2EC4B6] bg-[#2EC4B6]/10',
  },
  {
    id: 'constancia',
    eyebrow: 'PASSO 03',
    title: 'Transforme pequenas ações em constância real',
    desc: 'O ZenFit junta rotina, passos, refeições, diário e sono para mostrar progresso ao longo dos dias, não só em momentos isolados.',
    icon: Zap,
    tab: 'xp',
    cta: 'Ver meu progresso',
    accent: 'from-amber-400/20 via-amber-300/8 to-transparent',
    pill: 'text-amber-400 bg-amber-400/10',
  },
];

const FOCUS_CARDS: FocusCard[] = [
  {
    id: 'corpo',
    title: 'Corpo',
    subtitle: 'Treino, refeições, rotina e métricas.',
    desc: 'Use esta área para montar base física consistente, acompanhar alimentação e manter seu plano visível durante a semana.',
    icon: Heart,
    tab: 'saude',
    cta: 'Explorar Saúde',
    chipColor: 'text-[#2EC4B6] border-[#2EC4B6]/20 bg-[#2EC4B6]/10',
    chips: ['Treinos', 'Refeições', 'Rotina', 'Métricas'],
  },
  {
    id: 'mente',
    title: 'Mente',
    subtitle: 'Diário, meditação e balanço do sono.',
    desc: 'Aqui você registra humor, descarrega o dia, faz pausas guiadas e observa padrões que afetam foco e energia.',
    icon: Brain,
    tab: 'mental',
    cta: 'Explorar Mente',
    chipColor: 'text-[#3A86FF] border-[#3A86FF]/20 bg-[#3A86FF]/10',
    chips: ['Mente', 'Diário', 'Meditação', 'Sono'],
  },
  {
    id: 'movimento',
    title: 'Movimento',
    subtitle: 'Passos e deslocamento do dia.',
    desc: 'O rastreio de passos foi pensado para o celular e ajuda a visualizar caminhada, tempo ativo e ritmo sem sair do app.',
    icon: Footprints,
    tab: 'passos',
    cta: 'Abrir Passos',
    chipColor: 'text-indigo-300 border-indigo-300/20 bg-indigo-400/10',
    chips: ['Mapa', 'Passos', 'Tempo', 'Pace'],
  },
  {
    id: 'progresso',
    title: 'Progresso',
    subtitle: 'XP, streak e senso de evolução.',
    desc: 'Cada ação registrada volta para você como feedback visual. O objetivo é deixar a disciplina mais clara, tangível e motivadora.',
    icon: Trophy,
    tab: 'xp',
    cta: 'Abrir XP',
    chipColor: 'text-amber-400 border-amber-400/20 bg-amber-400/10',
    chips: ['XP', 'Streak', 'Metas', 'Histórico'],
  },
];

const QUICK_ACCESS = [
  { label: 'Início', icon: Home, tab: 'dashboard' as TabId },
  { label: 'Agenda', icon: CalendarDays, tab: 'calendario' as TabId },
  { label: 'Rotina', icon: CheckSquare, tab: 'checklist' as TabId },
  { label: 'Passos', icon: Footprints, tab: 'passos' as TabId },
  { label: 'Treinos', icon: Dumbbell, tab: 'saude' as TabId },
  { label: 'Refeições', icon: Utensils, tab: 'saude' as TabId },
  { label: 'Diário', icon: BookOpen, tab: 'mental' as TabId },
  { label: 'Sono', icon: Moon, tab: 'mental' as TabId },
];

export function Sobre({ setActiveTab }: { setActiveTab: (id: string) => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.24 }}
      className="mx-auto flex w-full max-w-2xl flex-col gap-5 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-0 md:pt-0"
    >
      <section className={cn(glassCardClass, 'relative overflow-hidden rounded-[32px] px-5 py-6 sm:px-6 sm:py-7')}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(58,134,255,0.22),transparent_38%),radial-gradient(circle_at_bottom_left,rgba(46,196,182,0.18),transparent_36%)]" />
        <div className="absolute right-[-32px] top-[-42px] h-28 w-28 rounded-full bg-[#3A86FF]/12 blur-3xl" />
        <div className="absolute bottom-[-48px] left-[-18px] h-28 w-28 rounded-full bg-[#2EC4B6]/14 blur-3xl" />

        <div className="relative z-10 space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#3A86FF]/20 bg-[#3A86FF]/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.22em] text-[#3A86FF]">
            <Sparkles size={12} />
            Guia mobile ZenFit
          </div>

          <div className="space-y-3">
            <h1 className="max-w-sm font-serif text-[34px] font-black leading-[0.98] tracking-[-0.04em] text-dk dark:text-white">
              O que é o ZenFit?
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-gr dark:text-white/65">
              O ZenFit é um app para organizar corpo, mente e constância em um único fluxo. Em vez de espalhar sua rotina em vários lugares, você acompanha tudo em uma experiência pensada para o celular.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {[
              { label: '1 app', value: 'Tudo junto' },
              { label: '2 pilares', value: 'Corpo + mente' },
              { label: 'Uso real', value: 'Feito p/ mobile' },
            ].map((item) => (
              <div key={item.label} className="rounded-[22px] border border-black/5 bg-black/5 px-3 py-3 text-center dark:border-white/10 dark:bg-white/5">
                <div className="text-[10px] font-black uppercase tracking-[0.18em] text-gr">{item.label}</div>
                <div className="mt-2 text-[13px] font-bold leading-tight text-dk dark:text-white">{item.value}</div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="inline-flex w-full items-center justify-center gap-2 rounded-[22px] bg-gradient-to-r from-[#2EC4B6] to-[#3A86FF] px-5 py-4 text-sm font-black uppercase tracking-[0.18em] text-white shadow-[0_18px_40px_rgba(58,134,255,0.22)] transition hover:opacity-95"
          >
            Começar pelo Início
            <ArrowRight size={16} />
          </button>
        </div>
      </section>

      <section className="space-y-3">
        <div className="px-1">
          <div className="text-[10px] font-black uppercase tracking-[0.22em] text-[#3A86FF]">Como funciona no celular</div>
          <h2 className="mt-2 font-serif text-2xl font-black tracking-tight text-dk dark:text-white">
            Uma jornada simples para usar todo dia
          </h2>
        </div>

        <div className="space-y-3">
          {JOURNEY_STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.button
                key={step.id}
                type="button"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04 * index, duration: 0.22 }}
                onClick={() => setActiveTab(step.tab)}
                className={cn(glassCardClass, 'group relative w-full overflow-hidden rounded-[28px] p-5 text-left')}
              >
                <div className={cn('absolute inset-0 bg-gradient-to-br', step.accent)} />
                <div className="relative z-10 flex items-start gap-4">
                  <div className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-[18px]', step.pill)}>
                    <Icon size={22} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className={cn('inline-flex rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.18em]', step.pill)}>
                      {step.eyebrow}
                    </div>
                    <h3 className="mt-3 text-lg font-black leading-snug text-dk dark:text-white">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-gr dark:text-white/60">{step.desc}</p>
                    <div className="mt-4 inline-flex items-center gap-2 text-[12px] font-black uppercase tracking-[0.16em] text-dk dark:text-white">
                      {step.cta}
                      <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <div className="px-1">
          <div className="text-[10px] font-black uppercase tracking-[0.22em] text-[#2EC4B6]">Escolha seu foco</div>
          <h2 className="mt-2 font-serif text-2xl font-black tracking-tight text-dk dark:text-white">
            O app muda junto com o objetivo do dia
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {FOCUS_CARDS.map((card, index) => {
            const Icon = card.icon;
            return (
              <motion.button
                key={card.id}
                type="button"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * index, duration: 0.24 }}
                onClick={() => setActiveTab(card.tab)}
                className={cn(glassCardClass, 'group flex h-full flex-col gap-4 rounded-[28px] p-5 text-left')}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className={cn('flex h-12 w-12 items-center justify-center rounded-[18px] border', card.chipColor)}>
                    <Icon size={22} />
                  </div>
                  <div className="text-[11px] font-black uppercase tracking-[0.18em] text-gr">Touch-first</div>
                </div>

                <div>
                  <div className="text-[11px] font-black uppercase tracking-[0.18em] text-gr">{card.subtitle}</div>
                  <h3 className="mt-2 text-[22px] font-black leading-none text-dk dark:text-white">{card.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-gr dark:text-white/60">{card.desc}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {card.chips.map((chip) => (
                    <span key={chip} className={cn('rounded-full border px-3 py-1.5 text-[11px] font-bold', card.chipColor)}>
                      {chip}
                    </span>
                  ))}
                </div>

                <div className="mt-auto inline-flex items-center gap-2 text-[12px] font-black uppercase tracking-[0.16em] text-dk dark:text-white">
                  {card.cta}
                  <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      <section className={cn(glassCardClass, 'rounded-[30px] p-5 sm:p-6')}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-[10px] font-black uppercase tracking-[0.22em] text-amber-400">Acesso rápido</div>
            <h2 className="mt-2 font-serif text-2xl font-black tracking-tight text-dk dark:text-white">
              O que você encontra aqui dentro
            </h2>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-[18px] bg-amber-400/10 text-amber-400">
            <Activity size={22} />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {QUICK_ACCESS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => setActiveTab(item.tab)}
                className="flex min-h-[88px] flex-col items-start justify-between rounded-[22px] border border-black/6 bg-black/4 px-4 py-3 text-left transition hover:border-[#3A86FF]/20 hover:bg-[#3A86FF]/5 dark:border-white/8 dark:bg-white/5"
              >
                <Icon size={18} className="text-[#3A86FF]" />
                <span className="text-sm font-bold text-dk dark:text-white">{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className={cn(glassCardClass, 'rounded-[32px] p-5 sm:p-6')}>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-md">
            <div className="text-[10px] font-black uppercase tracking-[0.22em] text-[#3A86FF]">Resumo curto</div>
            <h2 className="mt-2 font-serif text-2xl font-black tracking-tight text-dk dark:text-white">
              O ZenFit existe para reduzir atrito
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-gr dark:text-white/60">
              Em vez de abrir vários apps para lembrar treino, registrar humor, acompanhar alimentação e medir constância, você faz tudo em um único lugar e enxerga o impacto da semana inteira.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:w-[260px]">
            {[
              { icon: Dumbbell, label: 'Corpo' },
              { icon: Brain, label: 'Mente' },
              { icon: Footprints, label: 'Passos' },
              { icon: Trophy, label: 'XP' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="rounded-[20px] border border-black/6 bg-black/4 px-4 py-3 dark:border-white/8 dark:bg-white/5">
                  <Icon size={18} className="text-[#2EC4B6]" />
                  <div className="mt-3 text-sm font-bold text-dk dark:text-white">{item.label}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="inline-flex items-center justify-center gap-2 rounded-[22px] bg-gradient-to-r from-[#3A86FF] to-[#2EC4B6] px-5 py-4 text-sm font-black uppercase tracking-[0.18em] text-white transition hover:opacity-95"
          >
            Abrir o app
            <ArrowRight size={16} />
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('xp')}
            className="inline-flex items-center justify-center gap-2 rounded-[22px] border border-black/8 bg-black/4 px-5 py-4 text-sm font-black uppercase tracking-[0.18em] text-dk transition hover:border-[#3A86FF]/20 hover:bg-[#3A86FF]/5 dark:border-white/10 dark:bg-white/5 dark:text-white"
          >
            Ver progresso
            <Trophy size={16} />
          </button>
        </div>
      </section>
    </motion.div>
  );
}
