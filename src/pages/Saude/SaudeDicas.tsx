import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useSoundContext } from '../../context/SoundContext';
import { cn, glassCardClass } from '../../lib/utils';
import { CardGlow } from '../../components/CardGlow';
import {
  Sparkles,
  ChevronRight,
  Zap,
  Droplets,
  Moon,
  Heart,
  Sun,
  Activity,
  Utensils,
  Brain,
  Scale,
  Pill,
  Smile,
} from 'lucide-react';

interface HealthTip {
  title: string;
  category: string;
  icon: any;
  color: string;
  description: string;
  benefits: string[];
  guidance: string;
  precautions: string;
}

export const HEALTH_TIPS: HealthTip[] = [
  {
    title: 'Hidratação Inteligente',
    category: 'Nutrição',
    icon: Droplets,
    color: 'text-gm',
    description: 'A água é o combustível essencial para todas as funções metabólicas do seu corpo.',
    benefits: [
      'Melhora a elasticidade e viço da pele.',
      'Aumenta os níveis de energia e foco mental.',
      'Auxilia na regulação da temperatura corporal.',
      'Facilita a digestão e absorção de nutrientes.'
    ],
    guidance: 'Calcule 35ml por cada quilo de peso corporal. Se você pesa 70kg, sua meta é 2.45L. Tente beber pequenos goles ao longo do dia em vez de grandes volumes de uma vez.',
    precautions: 'Evite o consumo excessivo de água imediatamente antes de dormir para não interromper o ciclo do sono com idas ao banheiro.'
  },
  {
    title: 'Higiene do Sono',
    category: 'Recuperação',
    icon: Moon,
    color: 'text-gd',
    description: 'O sono de qualidade é onde a mágica da recuperação muscular e hormonal acontece.',
    benefits: [
      'Otimiza a produção de GH (hormônio do crescimento).',
      'Melhora a consolidação da memória e aprendizado.',
      'Reduz os níveis de cortisol (hormônio do estresse).',
      'Fortalece o sistema imunológico.'
    ],
    guidance: 'Mantenha o quarto escuro e fresco. Evite telas (celular, TV) pelo menos 60 minutos antes de deitar. Tente manter horários consistentes para acordar e dormir.',
    precautions: 'Cuidado com a cafeína após as 15h ou 16h, pois ela pode permanecer no sistema por até 8 horas, prejudicando o sono profundo.'
  },
  {
    title: 'Alimentação Consciente',
    category: 'Nutrição',
    icon: Heart,
    color: 'text-gm',
    description: 'Não é apenas o que você come, mas como você come que determina seu bem-estar digestivo.',
    benefits: [
      'Melhor percepção dos sinais de saciedade.',
      'Redução de episódios de compulsão alimentar.',
      'Melhor quebra enzimática dos alimentos.',
      'Menor sensação de inchaço após as refeições.'
    ],
    guidance: 'Mastigue cada garfada pelo menos 20 vezes. Desligue a TV e afaste o celular durante as refeições. Saboreie as texturas e aromas dos alimentos.',
    precautions: 'Comer rápido demais pode levar à ingestão excessiva de ar e calorias, além de causar desconforto gástrico.'
  },
  {
    title: 'Exposição Solar Matinal',
    category: 'Saúde',
    icon: Sun,
    color: 'text-[#3A86FF]',
    description: 'A luz do sol pela manhã é o principal regulador do seu relógio biológico.',
    benefits: [
      'Ajusta o ritmo circadiano para melhor sono à noite.',
      'Estimula a produção de vitamina D.',
      'Aumenta os níveis de serotonina (hormônio do humor).',
      'Melhora o estado de alerta matinal.'
    ],
    guidance: 'Tente se expor à luz solar direta (sem óculos escuros ou janelas) por 10 a 30 minutos logo após acordar.',
    precautions: 'Evite exposição excessiva sem proteção nos horários de pico de radiação UV (entre 10h e 16h).'
  },
  {
    title: 'Pausas Ativas',
    category: 'Movimento',
    icon: Activity,
    color: 'text-gd',
    description: 'Quebrar o sedentarismo ao longo do dia é tão importante quanto o treino em si.',
    benefits: [
      'Melhora a circulação sanguínea.',
      'Alivia a tensão muscular no pescoço e costas.',
      'Aumenta o gasto calórico diário (NEAT).',
      'Restaura o foco e a produtividade.'
    ],
    guidance: 'A cada 60 minutos de trabalho sentado, levante-se por 5 minutos. Caminhe, alongue-se ou faça alguns agachamentos.',
    precautions: 'Se você tem problemas articulares, adapte os movimentos para não causar dor durante as pausas.'
  },
  {
    title: 'Saúde Intestinal',
    category: 'Nutrição',
    icon: Utensils,
    color: 'text-gm',
    description: 'O intestino é o seu segundo cérebro e a base do seu sistema imunológico.',
    benefits: [
      'Melhora a absorção de nutrientes.',
      'Fortalece a imunidade contra infecções.',
      'Regula o humor e a produção de neurotransmissores.',
      'Reduz a inflamação sistêmica.'
    ],
    guidance: 'Inclua alimentos ricos em fibras (frutas, vegetais, grãos integrais) e probióticos naturais (iogurte, kefir, kombucha) na sua dieta.',
    precautions: 'Aumente a ingestão de fibras gradualmente e beba bastante água para evitar constipação temporária.'
  },
  {
    title: 'Gerenciamento de Estresse',
    category: 'Mental',
    icon: Brain,
    color: 'text-indigo-500',
    description: 'O estresse crônico sabota seus resultados físicos e seu bem-estar mental.',
    benefits: [
      'Reduz a pressão arterial e a frequência cardíaca.',
      'Melhora a qualidade do sono e a recuperação.',
      'Diminui a compulsão por doces e carboidratos.',
      'Aumenta a clareza mental e a resiliência.'
    ],
    guidance: 'Pratique 5 a 10 minutos de respiração profunda, meditação ou mindfulness diariamente. Encontre um hobby relaxante.',
    precautions: 'Se o estresse estiver incontrolável e afetando sua vida diária, procure ajuda de um profissional de bem-estar mental.'
  },
  {
    title: 'Mobilidade e Postura',
    category: 'Treino',
    icon: Activity,
    color: 'text-gd',
    description: 'Um corpo flexível é um corpo resiliente e menos propenso a lesões crônicas.',
    benefits: [
      'Aumento da amplitude de movimento nos treinos.',
      'Redução de dores lombares e cervicais.',
      'Melhora na circulação sanguínea periférica.',
      'Postura mais confiante e alinhada.'
    ],
    guidance: 'Dedique 5 a 10 minutos por dia para alongamentos dinâmicos. Se trabalha sentado, levante-se a cada 50 minutos para caminhar e mobilizar as articulações.',
    precautions: 'Nunca force um alongamento até sentir dor aguda. O movimento deve ser fluido e controlado, respeitando os limites do seu corpo.'
  },
  {
    title: 'Gestão de Estresse',
    category: 'Mental',
    icon: Smile,
    color: 'text-gm',
    description: 'O bem-estar mental é o alicerce para manter a constância em qualquer rotina física.',
    benefits: [
      'Melhora na qualidade das decisões diárias.',
      'Redução da inflamação sistêmica no corpo.',
      'Maior paciência e resiliência emocional.',
      'Equilíbrio na pressão arterial.'
    ],
    guidance: 'Pratique a técnica de respiração 4-7-8 (inspire por 4s, segure por 7s, expire por 8s) em momentos de tensão. Reserve 15 minutos de silêncio absoluto por dia.',
    precautions: 'Dicas de bem-estar não substituem acompanhamento profissional. Se sentir ansiedade ou tristeza persistente, busque um psicólogo ou psiquiatra.'
  },
  {
    title: 'Suplementação Estratégica',
    category: 'Suplementação',
    icon: Pill,
    color: 'text-gd',
    description: 'Suplementos são ferramentas para otimizar sua performance, não a base do seu bem-estar.',
    benefits: [
      'Preenchimento de lacunas nutricionais.',
      'Aumento da performance em treinos intensos.',
      'Melhora na recuperação muscular.',
      'Suporte a funções cognitivas específicas.'
    ],
    guidance: 'Foque primeiro na dieta. Use suplementos como creatina, ômega 3 ou vitaminas apenas se houver necessidade comprovada ou recomendação profissional.',
    precautions: 'Não substitua refeições sólidas por suplementos. O excesso de certas vitaminas pode ser tóxico.'
  },
  {
    title: 'Monitoramento de Peso',
    category: 'Métricas',
    icon: Scale,
    color: 'text-gm',
    description: 'O peso é apenas uma métrica. A composição corporal é o que realmente importa.',
    benefits: [
      'Maior clareza sobre o progresso real.',
      'Motivação baseada em dados concretos.',
      'Ajustes mais precisos na dieta e treino.',
      'Melhor compreensão do seu corpo.'
    ],
    guidance: 'Pese-se no mesmo horário, preferencialmente em jejum, uma ou duas vezes por semana. Não se prenda ao número diário, pois flutuações de água são normais.',
    precautions: 'Se o peso for uma fonte de ansiedade excessiva, foque em medidas de roupas ou fotos de progresso em vez da balança.'
  }
];

export const HealthTipCard: React.FC<{ tip: HealthTip; onRedirect?: (tab: string) => void }> = ({ tip, onRedirect }) => {
  const { playSound } = useSoundContext();
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <motion.div
      layout
      onClick={() => {
        playSound('UI');
        setIsExpanded(!isExpanded);
      }}
      className={cn(glassCardClass, isExpanded ? 'p-6' : 'p-4')}
    >
      <CardGlow />
      <div className="flex items-start gap-4 relative z-10">
        <div className={cn('p-3 rounded-2xl bg-gp shrink-0', tip.color)}>
          <tip.icon size={24} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-bold text-gr uppercase tracking-wider">{tip.category}</span>
              <h4 className="font-serif text-lg font-bold text-dk truncate">{tip.title}</h4>
            </div>
            <div className="p-2 bg-gp/50 rounded-full">
              <ChevronRight size={20} className={cn('text-gl/40 transition-transform', isExpanded && 'rotate-90')} />
            </div>
          </div>
          {!isExpanded && (
            <p className="text-xs text-gr line-clamp-2 mt-1 leading-relaxed">{tip.description}</p>
          )}
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="pt-6 space-y-6">
              <p className="text-sm text-gr leading-relaxed">{tip.description}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h5 className="text-xs font-bold text-dk flex items-center gap-2">
                    <Sparkles size={14} className="text-gd" /> Benefícios
                  </h5>
                  <ul className="space-y-2">
                    {tip.benefits.map((b, i) => (
                      <li key={i} className="text-xs text-gr flex items-start gap-2">
                        <div className="w-1 h-1 rounded-full bg-gd mt-1.5 shrink-0" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3">
                  <h5 className="text-xs font-bold text-dk flex items-center gap-2">
                    <Zap size={14} className="text-gm" /> Guia Prático
                  </h5>
                  <p className="text-xs text-gr leading-relaxed bg-gm/5 dark:bg-gm/10 p-3 rounded-xl border border-gm/10 dark:border-gm/20">
                    {tip.guidance}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-gl/5 flex justify-between items-center">
                <div className="text-xs text-gr italic">{tip.precautions}</div>
                {onRedirect && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const target = tip.category === 'Suplementação' ? 'supplements' : 'overview';
                      onRedirect(target);
                    }}
                    className="px-4 py-2 bg-gd text-white text-xs font-bold rounded-xl hover:scale-105 transition-all"
                  >
                    Praticar agora
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

interface SaudeDicasProps {
  handleSetActiveTab: (tab: string) => void;
}

export const SaudeDicas: React.FC<SaudeDicasProps> = ({ handleSetActiveTab }) => {
  return (
    <motion.div
      key="tips"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.15 }}
      className="space-y-6"
    >
      <h3 className="font-serif text-xl font-bold text-dk">Dicas de Saúde</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {HEALTH_TIPS.map((tip, i) => (
          <HealthTipCard key={i} tip={tip} onRedirect={handleSetActiveTab} />
        ))}
      </div>
    </motion.div>
  );
};
