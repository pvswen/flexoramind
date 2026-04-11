import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useSoundContext } from '../../context/SoundContext';
import { cn, glassCardClass } from '../../lib/utils';
import { CardGlow } from '../../components/CardGlow';
import {
  Sparkles,
  ChevronRight,
  CheckCircle2,
  Activity,
  Droplets,
  Moon,
  Sun,
  Brain,
  Utensils,
  Pill,
  Scale,
  HeartPulse,
  Target,
} from 'lucide-react';

type TipCategory = 'Rotina' | 'Sono' | 'Nutrição' | 'Mental' | 'Suplementação' | 'Métricas';

type TipTargetTab = 'overview' | 'supplements' | 'metrics';

interface HealthTip {
  id: string;
  title: string;
  category: TipCategory;
  summary: string;
  benefits: string[];
  steps: string[];
  caution: string;
  targetTab?: TipTargetTab;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  accentClass: string;
}

const HEALTH_TIPS: HealthTip[] = [
  {
    id: 'hidratacao-inteligente',
    title: 'Hidratação Inteligente',
    category: 'Rotina',
    summary: 'Pequenas doses de água ao longo do dia melhoram energia, digestão e foco.',
    benefits: [
      'Mais energia e menor fadiga no período da tarde.',
      'Melhor desempenho em treino e recuperação muscular.',
      'Menor chance de dor de cabeça ligada à desidratação.',
    ],
    steps: [
      'Defina meta diária: peso corporal x 35ml.',
      'Use lembretes a cada 60-90 minutos.',
      'Mantenha uma garrafa visível na mesa ou bolsa.',
    ],
    caution: 'Se tiver restrições médicas renais ou cardíacas, ajuste a meta com profissional.',
    targetTab: 'overview',
    icon: Droplets,
    accentClass: 'text-gm bg-gm/15 border-gm/35',
  },
  {
    id: 'higiene-do-sono',
    title: 'Higiene do Sono',
    category: 'Sono',
    summary: 'Sono consistente regula hormônios, humor e recuperação física.',
    benefits: [
      'Melhora da disposição ao acordar.',
      'Recuperação muscular e cognitiva mais eficiente.',
      'Maior controle de apetite no dia seguinte.',
    ],
    steps: [
      'Durma e acorde em horários parecidos todos os dias.',
      'Reduza luz de tela por 60 minutos antes de deitar.',
      'Mantenha o quarto escuro, silencioso e fresco.',
    ],
    caution: 'Cafeína no fim da tarde pode prejudicar o sono profundo.',
    targetTab: 'overview',
    icon: Moon,
    accentClass: 'text-[#3A86FF] bg-[#3A86FF]/12 border-[#3A86FF]/35',
  },
  {
    id: 'cafe-da-manha-com-proteina',
    title: 'Café da Manhã com Proteína',
    category: 'Nutrição',
    summary: 'Começar o dia com proteína facilita controle de fome e constância.',
    benefits: [
      'Melhor saciedade entre refeições.',
      'Apoio à preservação de massa magra.',
      'Menos picos de fome no final do dia.',
    ],
    steps: [
      'Inclua 20-35g de proteína no café da manhã.',
      'Combine com fibra: aveia, frutas ou pão integral.',
      'Planeje opções rápidas para dias corridos.',
    ],
    caution: 'Ajuste por alergias ou intolerancias alimentares.',
    targetTab: 'overview',
    icon: Utensils,
    accentClass: 'text-gd bg-gd/15 border-gd/35',
  },
  {
    id: 'respiracao-anti-estresse',
    title: 'Respiração Anti-Estresse',
    category: 'Mental',
    summary: 'Respirar com intenção reduz resposta de estresse em poucos minutos.',
    benefits: [
      'Redução da tensão física e mental.',
      'Melhor foco para estudo e trabalho.',
      'Mais estabilidade emocional em dias intensos.',
    ],
    steps: [
      'Inspire por 4 segundos.',
      'Segure por 2 segundos.',
      'Expire por 6 segundos durante 2 a 5 minutos.',
    ],
    caution: 'Se houver tontura, pare e retome com ciclos mais curtos.',
    targetTab: 'overview',
    icon: Brain,
    accentClass: 'text-indigo-400 bg-indigo-500/12 border-indigo-500/35',
  },
  {
    id: 'suplemento-com-horario-fixo',
    title: 'Suplemento com Horário Fixo',
    category: 'Suplementação',
    summary: 'Associar suplementos a horários fixos reduz esquecimentos.',
    benefits: [
      'Maior adesão ao protocolo semanal.',
      'Menos doses perdidas por rotina corrida.',
      'Melhor previsibilidade de resultados.',
    ],
    steps: [
      'Escolha horário ancorado a uma refeição.',
      'Cadastre nome, dose e frequência no app.',
      'Revise protocolo uma vez por semana.',
    ],
    caution: 'Não misture suplementos sem avaliar interações.',
    targetTab: 'supplements',
    icon: Pill,
    accentClass: 'text-gm bg-gm/15 border-gm/35',
  },
  {
    id: 'monitoramento-de-peso',
    title: 'Monitoramento de Peso com Contexto',
    category: 'Métricas',
    summary: 'Peso diário oscila; a tendência semanal é o que importa.',
    benefits: [
      'Decisões mais racionais sobre dieta e treino.',
      'Menos ansiedade por variações curtas.',
      'Ajustes mais precisos em metas de composição corporal.',
    ],
    steps: [
      'Meça 2-3 vezes por semana no mesmo horário.',
      'Observe média semanal em vez do número isolado.',
      'Combine com cintura, fotos e desempenho no treino.',
    ],
    caution: 'Não use a balança como única medida de progresso.',
    targetTab: 'metrics',
    icon: Scale,
    accentClass: 'text-[#3A86FF] bg-[#3A86FF]/12 border-[#3A86FF]/35',
  },
  {
    id: 'sol-da-manha',
    title: 'Luz Solar pela Manhã',
    category: 'Rotina',
    summary: 'Exposição matinal à luz natural ajuda a regular energia e sono.',
    benefits: [
      'Melhor alerta nas primeiras horas do dia.',
      'Ajuste do ritmo circadiano.',
      'Apoio indireto para qualidade do sono noturno.',
    ],
    steps: [
      'Pegue 10 a 20 minutos de luz natural ao acordar.',
      'Se puder, caminhe em área aberta.',
      'Evite o celular nesse primeiro bloco do dia.',
    ],
    caution: 'Em horários de UV alto, use proteção adequada.',
    targetTab: 'overview',
    icon: Sun,
    accentClass: 'text-amber-500 bg-amber-500/12 border-amber-500/35',
  },
  {
    id: 'movimento-ao-longo-do-dia',
    title: 'Movimento ao Longo do Dia',
    category: 'Rotina',
    summary: 'Pausas ativas de 3 a 5 minutos reduzem rigidez e melhoram foco.',
    benefits: [
      'Menor dor de costas em dias sentados.',
      'Melhor circulação sanguínea.',
      'Mais energia para o treino principal.',
    ],
    steps: [
      'Levante a cada 60 minutos.',
      'Faça 10 agachamentos ou 2 minutos de caminhada.',
      'Repita 4 a 6 vezes por dia.',
    ],
    caution: 'Respeite dor articular e adapte o movimento.',
    targetTab: 'overview',
    icon: Activity,
    accentClass: 'text-gd bg-gd/15 border-gd/35',
  },
  {
    id: 'gestao-de-estresse',
    title: 'Gestão de Estresse',
    category: 'Mental',
    summary: 'Reduzir estresse crônico melhora constância alimentar e de treino.',
    benefits: [
      'Menos impulsos por comida emocional.',
      'Sono e recuperação mais consistentes.',
      'Mais clareza para manter plano de longo prazo.',
    ],
    steps: [
      'Bloqueie 10 minutos de pausa mental por dia.',
      'Defina uma rotina curta de desaceleração noturna.',
      'Use registro rápido de humor no app.',
    ],
    caution: 'Se estresse impactar o dia a dia, busque suporte profissional.',
    targetTab: 'overview',
    icon: HeartPulse,
    accentClass: 'text-rose-400 bg-rose-500/12 border-rose-500/35',
  },
];

const TARGET_LABEL: Record<TipTargetTab, string> = {
  overview: 'Abrir Início',
  supplements: 'Abrir Suplementação',
  metrics: 'Abrir Métricas',
};

interface SaudeDicasProps {
  handleSetActiveTab: (tab: string) => void;
}

interface TipCardProps {
  tip: HealthTip;
  expanded: boolean;
  onToggle: () => void;
  onRedirect: (tab: TipTargetTab) => void;
}

const TipCard: React.FC<TipCardProps> = ({ tip, expanded, onToggle, onRedirect }) => {
  const { playSound } = useSoundContext();

  return (
    <motion.article
      layout
      onClick={() => {
        playSound('UI');
        onToggle();
      }}
      className={cn(glassCardClass, 'relative overflow-hidden cursor-pointer')}
    >
      <CardGlow />
      <div className="relative z-10 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className={cn('rounded-xl border p-2.5 shrink-0', tip.accentClass)}>
            <tip.icon size={16} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] font-bold text-gr dark:text-white/55">{tip.category}</p>
                <h4 className="text-sm sm:text-base font-black text-dk dark:text-white leading-tight mt-0.5">{tip.title}</h4>
              </div>
              <div className="rounded-full border border-white/15 bg-black/5 dark:bg-white/5 p-1.5">
                <ChevronRight
                  size={14}
                  className={cn('text-gr dark:text-white/55 transition-transform', expanded && 'rotate-90')}
                />
              </div>
            </div>

            <p className="text-[11px] text-gr dark:text-white/60 mt-2 leading-relaxed">{tip.summary}</p>
          </div>
        </div>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-4 pt-4 border-t border-white/10 space-y-4">
                <section>
                  <h5 className="text-[10px] uppercase tracking-[0.14em] font-black text-dk dark:text-white mb-2">Benefícios</h5>
                  <ul className="space-y-1.5">
                    {tip.benefits.map((benefit) => (
                      <li key={benefit} className="flex items-start gap-2 text-[11px] text-gr dark:text-white/65">
                        <CheckCircle2 size={13} className="text-gd mt-0.5 shrink-0" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                <section>
                  <h5 className="text-[10px] uppercase tracking-[0.14em] font-black text-dk dark:text-white mb-2">Como aplicar hoje</h5>
                  <ol className="space-y-1.5">
                    {tip.steps.map((step, index) => (
                      <li key={step} className="flex items-start gap-2 text-[11px] text-gr dark:text-white/65">
                        <span className="mt-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full border border-gd/40 bg-gd/12 text-[9px] font-black text-gd shrink-0">
                          {index + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </section>

                <section className="rounded-xl border border-amber-500/30 bg-amber-500/8 p-3">
                  <p className="text-[10px] uppercase tracking-[0.14em] font-black text-amber-500 mb-1">Atenção</p>
                  <p className="text-[11px] leading-relaxed text-gr dark:text-white/65">{tip.caution}</p>
                </section>

                {tip.targetTab && (
                  <button
                    onClick={(event) => {
                      event.stopPropagation();
                      playSound('UI');
                      onRedirect(tip.targetTab as TipTargetTab);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl border border-gd/35 bg-gd/12 px-3 py-2 text-[11px] font-bold text-gd hover:bg-gd/22 transition-colors"
                  >
                    <Target size={13} />
                    {TARGET_LABEL[tip.targetTab]}
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.article>
  );
};

export const SaudeDicas: React.FC<SaudeDicasProps> = ({ handleSetActiveTab }) => {
  const { playSound } = useSoundContext();
  const [expandedTipId, setExpandedTipId] = useState<string | null>(HEALTH_TIPS[0]?.id || null);
  const [activeCategory, setActiveCategory] = useState<'Todas' | TipCategory>('Todas');

  const categories = useMemo(
    () => ['Todas', ...Array.from(new Set(HEALTH_TIPS.map((tip) => tip.category)))] as Array<'Todas' | TipCategory>,
    []
  );

  const visibleTips = useMemo(() => {
    if (activeCategory === 'Todas') return HEALTH_TIPS;
    return HEALTH_TIPS.filter((tip) => tip.category === activeCategory);
  }, [activeCategory]);

  return (
    <motion.div
      key="tips"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.18 }}
      className="space-y-5"
    >
      <section className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-6')}>
        <CardGlow />
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-2">
            <div className="rounded-lg border border-gd/35 bg-gd/15 p-2 text-gd">
              <Sparkles size={15} />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] font-bold text-gr dark:text-white/55">Guia prático</p>
              <h3 className="font-serif text-xl sm:text-2xl font-black text-dk dark:text-white">Dicas de saúde</h3>
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-gr dark:text-white/60 max-w-3xl">
            Conteúdo objetivo para transformar orientações gerais em ações simples no seu dia a dia. Abra uma dica,
            aplique hoje e use os atalhos para ir direto para a aba relacionada.
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => {
                playSound('UI');
                handleSetActiveTab('overview');
              }}
              className="rounded-xl border border-[#3A86FF]/35 bg-[#3A86FF]/12 px-3 py-2 text-[11px] font-bold text-[#3A86FF] hover:bg-[#3A86FF]/20 transition-colors"
            >
              Ir para Início
            </button>
            <button
              onClick={() => {
                playSound('UI');
                handleSetActiveTab('supplements');
              }}
              className="rounded-xl border border-gd/35 bg-gd/12 px-3 py-2 text-[11px] font-bold text-gd hover:bg-gd/20 transition-colors"
            >
              Abrir Suplementação
            </button>
            <button
              onClick={() => {
                playSound('UI');
                handleSetActiveTab('metrics');
              }}
              className="rounded-xl border border-gm/35 bg-gm/12 px-3 py-2 text-[11px] font-bold text-gm hover:bg-gm/20 transition-colors"
            >
              Abrir Métricas
            </button>
          </div>
        </div>
      </section>

      <section className={cn(glassCardClass, 'p-4 sm:p-5')}>
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => {
                playSound('UI');
                setActiveCategory(category);
              }}
              className={cn(
                'rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] transition-colors',
                activeCategory === category
                  ? 'border-gd/45 bg-gd/15 text-gd'
                  : 'border-white/10 bg-black/5 dark:bg-white/5 text-gr dark:text-white/60 hover:border-gd/30'
              )}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {visibleTips.map((tip) => (
          <TipCard
            key={tip.id}
            tip={tip}
            expanded={expandedTipId === tip.id}
            onToggle={() => setExpandedTipId((current) => (current === tip.id ? null : tip.id))}
            onRedirect={(tab) => handleSetActiveTab(tab)}
          />
        ))}
      </section>
    </motion.div>
  );
};

