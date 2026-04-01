import React, { useState, useMemo, useEffect } from 'react';
import { useAppContext, HealthMetrics, SupplementLog } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { useSoundContext } from '../context/SoundContext';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from '../components/CardGlow';
import { 
  Calculator, 
  Activity, 
  Pill, 
  Sparkles, 
  TrendingUp, 
  Heart, 
  Plus, 
  History, 
  CheckCircle2, 
  Clock, 
  Droplets, 
  Moon, 
  Smile,
  ChevronRight,
  Info,
  AlertCircle,
  Scale,
  Zap,
  Brain,
  RotateCcw,
  Bell,
  Utensils,
  Sun,
  Edit3,
  X,
  Lightbulb,
  Star,
  Award
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';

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

const HEALTH_TIPS: HealthTip[] = [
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
    color: 'text-orange-500',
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



const HealthTipCard: React.FC<{ tip: HealthTip, onRedirect?: (tab: string) => void }> = ({ tip, onRedirect }) => {
  const { playSound } = useSoundContext();
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <motion.div 
      layout
      onClick={() => {
        playSound('UI');
        setIsExpanded(!isExpanded);
      }}
      className={cn(
        glassCardClass,
        isExpanded ? "p-6" : "p-4"
      )}
    >
      <CardGlow />
      <div className="flex items-start gap-4 relative z-10">
        <div className={cn("p-3 rounded-2xl bg-gp shrink-0", tip.color)}>
          <tip.icon size={24} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-bold text-gr uppercase tracking-wider">{tip.category}</span>
              <h4 className="font-serif text-lg font-bold text-dk truncate">{tip.title}</h4>
            </div>
            <div className="p-2 bg-gp/50 rounded-full transition-colors group-hover:bg-gp">
              <ChevronRight size={20} className={cn("text-gl/40 transition-transform", isExpanded && "rotate-90")} />
            </div>
          </div>
          {!isExpanded && (
            <p className="text-xs text-gr line-clamp-2 mt-1 leading-relaxed">
              {tip.description}
            </p>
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
              <p className="text-sm text-gr leading-relaxed">
                {tip.description}
              </p>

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
                <div className="text-xs text-gr italic">
                  {tip.precautions}
                </div>
                {onRedirect && (
                  <button 
                    onClick={() => {
                      let target = 'overview';
                      if (tip.category === 'Suplementação') target = 'supplements';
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
}

export const Saude = React.memo(({ activeSubTab, setActiveSubTab, setActiveTab: setGlobalActiveTab }: { activeSubTab: string | null, setActiveSubTab: (tab: string | null) => void, setActiveTab: (tab: string) => void }) => {
  const { playSound } = useSoundContext();
  const { state, addHealthMetrics, editHealthMetric, logSupplement, toggleSupplement, deleteSupplement, editSupplement, saveCheckin, updateHydration, setHydrationGoal, resetHydration, updateSettings, updateWeight, setWeightGoal } = useAppContext();
  const [activeTab, setActiveTab] = useState<'overview' | 'metrics' | 'supplements' | 'tips'>((activeSubTab as any) === 'sleep' ? 'overview' : (activeSubTab as any) || 'overview');
  
  const today = new Date().toISOString().split('T')[0];
  const todayCheckin = state.dailyCheckins?.[today] || {};

  useEffect(() => {
    if (activeSubTab && activeSubTab !== 'sleep') {
      setActiveTab(activeSubTab as any);
    }
  }, [activeSubTab]);

  const handleSetActiveTab = React.useCallback((tab: any) => {
    playSound('UI');
    setActiveTab(tab);
    setActiveSubTab(tab);
  }, [playSound, setActiveSubTab]);

  const handleToggleHydration = async (checked: boolean) => {
    if (checked && typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission === 'default') {
        const permission = await Notification.requestPermission();
        if (permission !== 'granted') return;
      } else if (Notification.permission === 'denied') {
        setGlobalActiveTab('notificacoes-ajuda');
        return;
      }
    }
    updateSettings({ hydrationReminders: checked });
  };

  const [showMetricModal, setShowMetricModal] = useState(false);
  const [editingMetric, setEditingMetric] = useState<HealthMetrics | null>(null);
  const [expandedMetric, setExpandedMetric] = useState<string | null>(null);
  const [showSuppModal, setShowSuppModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<{ show: boolean; id: string; name: string } | null>(null);
  const [editingSupplement, setEditingSupplement] = useState<SupplementLog | null>(null);
  const [showWeightGoalModal, setShowWeightGoalModal] = useState(false);
  const [weightGoalForm, setWeightGoalForm] = useState({
    weight: state.weight || 0,
    weightGoal: state.weightGoal || 0,
  });
  const [promptModal, setPromptModal] = useState<{
    isOpen: boolean;
    title: string;
    value: string;
    onSubmit: (val: string) => void;
  }>({ isOpen: false, title: '', value: '', onSubmit: () => {} });
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    if (saveMessage) {
      const timer = setTimeout(() => setSaveMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [saveMessage]);

  const todayCheckin_old = state.dailyCheckins?.[today] || {}; // Renamed to avoid shadowing

  // Form states
  const [metricForm, setMetricForm] = useState({
    weight: state.weight || 0,
    height: state.height || 0,
    bodyFat: 0,
    activityLevel: 1.2,
  });

  const [suppForm, setSuppForm] = useState({
    name: '',
    dosage: '',
    time: '08:00',
    frequency: 'Diário',
    type: 'Cápsula',
    notes: '',
  });

  // Calculations
  const calculateAge = (dob: string) => {
    if (!dob) return 25;
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
    return age;
  };

  const age = calculateAge(state.dob);
  const h = state.height > 3 ? state.height / 100 : state.height;
  const bmi = state.weight / Math.pow(h, 2);
  
  const getBMICategory = (val: number) => {
    if (val < 18.5) return { label: 'Abaixo do peso', color: 'text-gm', risk: 'Baixo (mas risco de deficiências)' };
    if (val < 25) return { label: 'Peso normal', color: 'text-gd', risk: 'Mínimo' };
    if (val < 30) return { label: 'Sobrepeso', color: 'text-gm', risk: 'Moderado' };
    return { label: 'Obesidade', color: 'text-red-500', risk: 'Alto' };
  };

  const bmiInfo = getBMICategory(bmi);

  const bmr = state.gender === 'male' 
    ? (10 * state.weight) + (6.25 * (h * 100)) - (5 * age) + 5
    : (10 * state.weight) + (6.25 * (h * 100)) - (5 * age) - 161;
  
  const latestMetrics = state.healthHistory?.[state.healthHistory.length - 1];
  const tdee = Math.round(bmr * (latestMetrics?.activityLevel || 1.2));

  const handleSaveMetrics = (existingDate?: string) => {
    const newMetrics: HealthMetrics = {
      date: existingDate || new Date().toISOString(),
      weight: metricForm.weight,
      height: metricForm.height,
      bmi: metricForm.weight / Math.pow(metricForm.height / 100, 2),
      bodyFat: metricForm.bodyFat || undefined,
      leanMass: metricForm.bodyFat ? metricForm.weight * (1 - metricForm.bodyFat / 100) : undefined,
      bmr: state.gender === 'male' 
        ? (10 * metricForm.weight) + (6.25 * metricForm.height) - (5 * age) + 5
        : (10 * metricForm.weight) + (6.25 * metricForm.height) - (5 * age) - 161,
      tdee: 0, // Calculated below
      activityLevel: metricForm.activityLevel,
    };
    newMetrics.tdee = Math.round(newMetrics.bmr * newMetrics.activityLevel);
    
    if (existingDate) {
      editHealthMetric(existingDate, newMetrics);
    } else {
      addHealthMetrics(newMetrics);
    }
    setShowMetricModal(false);
  };

  const handleAddSupplement = () => {
    if (editingSupplement) {
      // Edit existing
      const updatedSupp: SupplementLog = {
        ...editingSupplement,
        name: suppForm.name,
        dosage: suppForm.dosage,
        time: suppForm.time,
        frequency: suppForm.frequency,
        type: suppForm.type,
        notes: suppForm.notes,
      } as any;
      
      editSupplement(today, updatedSupp);
    } else {
      // Add new
      const newSupp: SupplementLog = {
        id: Math.random().toString(36).substr(2, 9),
        name: suppForm.name,
        dosage: suppForm.dosage,
        time: suppForm.time,
        taken: false,
        frequency: suppForm.frequency,
        type: suppForm.type,
        notes: suppForm.notes,
      } as any;
      logSupplement(today, newSupp);
      setSaveMessage('O lembrete foi salvo em agenda');
    }
    setShowSuppModal(false);
    setEditingSupplement(null);
    setSuppForm({ name: '', dosage: '', time: '08:00', frequency: 'Diário', type: 'Cápsula', notes: '' });
  };

  const weightChartData = useMemo(() => {
    if (!state.healthHistory || state.healthHistory.length === 0) {
      return [
        { date: 'Início', weight: state.weight },
        { date: 'Hoje', weight: state.weight },
      ];
    }
    return state.healthHistory.map(m => ({
      date: new Date(m.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
      weight: m.weight,
      bmi: m.bmi,
    }));
  }, [state.healthHistory, state.weight]);

  const dailyLogs = state.supplementLogs?.[today] || [];

  const supplementRecommendations = useMemo(() => {
    const recs = [
      { name: 'Creatina', reason: 'Melhora performance e força muscular.', dose: '5g/dia' },
      { name: 'Multivitamínico', reason: 'Garante o aporte de micronutrientes essenciais.', dose: '1 cápsula no café' },
    ];
    
    if (state.weight > 80) {
      recs.push({ name: 'Whey Protein', reason: 'Praticidade para bater meta proteica elevada.', dose: '45g pós-treino' });
    } else {
      recs.push({ name: 'Whey Protein', reason: 'Auxilia na recuperação muscular.', dose: '30g pós-treino' });
    }

    if (age > 40) {
      recs.push({ name: 'Colágeno', reason: 'Saúde articular e elasticidade da pele.', dose: '10g/dia' });
    } else {
      recs.push({ name: 'Ômega 3', reason: 'Saúde cardiovascular e anti-inflamatório.', dose: '2 caps/dia' });
    }

    return recs;
  }, [state.weight, age]);

  const glassStyle = "bg-white/70 dark:bg-black/40 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-xl rounded-[32px]";

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.15 }}
      className="space-y-6 h-full overflow-hidden"
    >
      {/* Header Tabs */}
      <div className="grid grid-cols-4 bg-cd/50 p-1 rounded-2xl border border-gl/10">
        {[
          { id: 'overview', label: 'Início', icon: Activity },
          { id: 'metrics', label: 'Métricas', icon: Scale },
          { id: 'supplements', label: 'Suplementos', icon: Pill },
          { id: 'tips', label: 'Dicas', icon: Sparkles },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              playSound('UI');
              handleSetActiveTab(tab.id as any);
            }}
            className={cn(
              "flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2 rounded-xl text-[9px] sm:text-xs font-bold transition-all relative",
              activeTab === tab.id ? "bg-gd text-white shadow-lg" : "text-gr hover:bg-gp"
            )}
          >
            <tab.icon size={14} className="shrink-0" />
            <span className="truncate">{tab.label}</span>
          </button>
        ))}
      </div>


      <AnimatePresence mode="wait">
        {activeTab === 'tips' && (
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
        )}


        {activeTab === 'overview' && (
          <motion.div 
            key="overview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="space-y-6"
          >
            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'IMC', value: bmi.toFixed(1), sub: bmiInfo.label, color: bmiInfo.color, icon: Activity },
                { label: 'Peso', value: `${state.weight}kg`, sub: `Meta: ${state.weightGoal || '--'}kg`, color: 'text-gd', icon: Scale, editable: true },
                { 
                  label: 'Gordura', 
                  value: (latestMetrics?.bodyFat ? `${latestMetrics.bodyFat}%` : '--'), 
                  sub: 'Percentual', 
                  color: 'text-gm', 
                  icon: Activity
                },
                { label: 'TDEE', value: tdee, sub: 'kcal/dia', color: 'text-gd', icon: TrendingUp },
              ].map((stat, i) => (
                <div key={i} className={cn(glassCardClass, "p-4 flex flex-col items-center text-center")}>
                  <CardGlow />
                  <div className="relative z-10 flex flex-col items-center">
                    <div className={cn("p-2 rounded-xl bg-gp mb-2", stat.color)}>
                      <stat.icon size={18} />
                    </div>
                    <div className="text-[10px] font-bold text-gr uppercase">{stat.label}</div>
                    <div className={cn("text-xl font-serif font-black text-dk")}>{stat.value}</div>
                    <div className={cn("text-[10px] font-bold", stat.color)}>{stat.sub}</div>
                    {stat.editable && (
                      <button 
                        onClick={() => {
                          setWeightGoalForm({
                            weight: state.weight || 0,
                            weightGoal: state.weightGoal || 0,
                          });
                          setShowWeightGoalModal(true);
                        }}
                        className="mt-1 text-[10px] text-gd font-bold underline"
                      >
                        Editar
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Hydration Tracker */}
            <div className={cn(glassCardClass, "p-6 flex flex-col gap-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-gd/10")}>
              <CardGlow />
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
                <div className="flex items-center gap-4">
                  <div className="p-4 rounded-3xl bg-sky-500/10 text-sky-600 shadow-inner">
                    <Droplets size={32} />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-bold text-dk">Hidratação Diária</h3>
                    <div className="flex items-center gap-2">
                      <p className="text-sm text-gr font-medium">Meta: {((state.hydrationGoal || state.weight * 0.035)).toFixed(1)}L</p>
                      <button 
                        onClick={() => {
                          setPromptModal({
                            isOpen: true,
                            title: "Defina sua meta de hidratação (em Litros):",
                            value: (state.hydrationGoal || state.weight * 0.035).toFixed(1),
                            onSubmit: (val) => {
                              const newGoal = parseFloat(val);
                              if (!isNaN(newGoal)) {
                                setHydrationGoal(newGoal);
                                setSaveMessage('Meta de hidratação salva em agenda');
                              }
                            }
                          });
                        }}
                        className="text-[10px] text-sky-600 font-bold underline"
                      >
                        Editar Meta
                      </button>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col items-start sm:items-end gap-1 w-full sm:w-auto">
                  <div className="text-3xl font-serif font-black text-sky-600">
                    {(todayCheckin.hydration || 0).toFixed(2)}
                    <span className="text-sm text-sky-600/60 ml-1">/ {((state.hydrationGoal || state.weight * 0.035)).toFixed(1)}L</span>
                  </div>
                  <div className="text-xs font-bold text-sky-600">
                    {Math.round(Math.min(((todayCheckin.hydration || 0) / (state.hydrationGoal || state.weight * 0.035)) * 100, 100))}% Concluído
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-4 bg-sky-500/10 rounded-full overflow-hidden relative z-10">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(((todayCheckin.hydration || 0) / (state.hydrationGoal || state.weight * 0.035)) * 100, 100)}%` }}
                  className="h-full bg-sky-500 transition-all duration-500"
                />
              </div>

              {/* Quick Add Buttons */}
              <div className="flex flex-wrap gap-2 justify-center sm:justify-start relative z-10">
                <button 
                  onClick={() => {
                    playSound('UI');
                    updateHydration(today, 0.2);
                  }}
                  className="flex-1 sm:flex-none px-4 py-2 bg-sky-500/10 hover:bg-sky-500/20 text-sky-600 text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-1"
                >
                  <Plus size={16} /> 200ml
                </button>
                <button 
                  onClick={() => {
                    playSound('UI');
                    updateHydration(today, 0.5);
                  }}
                  className="flex-1 sm:flex-none px-4 py-2 bg-sky-500/10 hover:bg-sky-500/20 text-sky-600 text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-1"
                >
                  <Plus size={16} /> 500ml
                </button>
                <button 
                  onClick={() => {
                    playSound('UI');
                    updateHydration(today, 1.0);
                  }}
                  className="flex-1 sm:flex-none px-4 py-2 bg-sky-500/10 hover:bg-sky-500/20 text-sky-600 text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-1"
                >
                  <Plus size={16} /> 1L
                </button>
                <button 
                  onClick={() => {
                    playSound('UI');
                    resetHydration(today);
                  }}
                  className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-500 text-sm font-bold rounded-xl transition-colors flex items-center justify-center gap-1"
                  title="Zerar hidratação de hoje"
                >
                  <RotateCcw size={16} /> Zerar
                </button>
              </div>

              {/* History & Reminders */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gl/10 relative z-10">
                {/* History (Last 7 days) */}
                <div>
                  <h4 className="text-xs font-bold text-gr uppercase mb-3 flex items-center gap-2">
                    <History size={14} /> Histórico (7 dias)
                  </h4>
                  <div className="space-y-2">
                    {Array.from({ length: 7 }).map((_, i) => {
                      const d = new Date();
                      d.setDate(d.getDate() - i);
                      const dateStr = d.toISOString().split('T')[0];
                      const checkin = state.dailyCheckins?.[dateStr];
                      const hyd = checkin?.hydration || 0;
                      const goal = state.hydrationGoal || state.weight * 0.035;
                      const met = hyd >= goal;
                      
                      return (
                        <div key={dateStr} className="flex items-center justify-between p-2 rounded-lg bg-cr text-sm">
                          <span className="text-gr">{d.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric' })}</span>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-dk">{hyd.toFixed(2)}L</span>
                            {met ? (
                              <CheckCircle2 size={16} className="text-gd" />
                            ) : (
                              <div className="w-4 h-4 rounded-full border-2 border-gr/30" />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Reminders */}
                <div>
                  <h4 className="text-xs font-bold text-gr uppercase mb-3 flex items-center gap-2">
                    <Bell size={14} /> Lembretes
                  </h4>
                  <div className="p-4 rounded-xl bg-sky-500/5 border border-sky-500/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold text-dk">Lembrete a cada 2h</span>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          className="sr-only peer"
                          checked={state.settings?.hydrationReminders ?? false}
                          onChange={(e) => handleToggleHydration(e.target.checked)}
                        />
                        <div className="w-9 h-5 bg-sky-500/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-sky-500"></div>
                      </label>
                    </div>
                    <p className="text-xs text-gr">
                      Receba notificações para beber água durante o dia. (Requer permissão do navegador)
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Chart Section */}
            <div className={cn(glassStyle, "p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-gd/10")}>
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-serif text-lg font-bold text-dk flex items-center gap-2">
                  <TrendingUp size={20} className="text-gd" />
                  Evolução de Peso
                </h3>
                <div className="flex gap-2">
                  <div className="flex items-center gap-1 text-[10px] text-gr">
                    <div className="w-2 h-2 rounded-full bg-gd" /> Peso
                  </div>
                </div>
              </div>
              <div className="h-[240px] w-full min-h-[300px] block">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weightChartData}>
                    <defs>
                      <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--theme-gd)" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="var(--theme-gd)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#6b7280'}} />
                    <YAxis hide domain={['dataMin - 5', 'dataMax + 5']} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                      labelStyle={{ fontWeight: 'bold', color: '#1a2010' }}
                    />
                    <Area type="monotone" dataKey="weight" stroke="var(--theme-gd)" strokeWidth={3} fillOpacity={1} fill="url(#colorWeight)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Analysis & Alerts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className={cn(glassStyle, "p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-gd/10")}>
                <h4 className="font-bold text-dk mb-4 flex items-center gap-2">
                  <Info size={18} className="text-gm" />
                  Interpretação do IMC
                </h4>
                <div className="space-y-4">
                  <p className="text-sm text-gr leading-relaxed">
                    Seu IMC de <span className="font-bold text-dk">{bmi.toFixed(1)}</span> indica <span className={cn("font-bold", bmiInfo.color)}>{bmiInfo.label}</span>.
                  </p>
                  <div className="p-4 bg-gm/5 dark:bg-gm/10 rounded-2xl border border-gm/10 dark:border-gm/20">
                    <div className="text-xs font-bold text-gm dark:text-gm mb-1">Risco de Saúde</div>
                    <div className="text-sm text-dk">{bmiInfo.risk}</div>
                  </div>
                  <p className="text-xs text-gr italic">
                    * O IMC não diferencia massa gorda de massa magra. Para atletas, use o percentual de gordura.
                  </p>
                </div>
              </div>

              <div className={cn(glassStyle, "p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-gd/10")}>
                <h4 className="font-bold text-dk mb-4 flex items-center gap-2">
                  <AlertCircle size={18} className="text-gd" />
                  Alertas e Metas
                </h4>
                <div className="space-y-3">
                  {state.weightGoal && (
                    <div className="flex justify-between items-center p-3 bg-cr rounded-xl">
                      <div className="text-xs font-bold text-gr">Meta de Peso</div>
                      <div className="text-sm font-black text-gd">{state.weightGoal} kg</div>
                    </div>
                  )}
                  <div className="flex justify-between items-center p-3 bg-cr rounded-xl">
                    <div className="text-xs font-bold text-gr">Hidratação Diária</div>
                    <div className="text-sm font-black text-gm">{((state.hydrationGoal || state.weight * 0.035)).toFixed(1)} L</div>
                  </div>
                  <div className="p-3 bg-gp rounded-xl border border-gl/20">
                    <div className="text-[10px] font-bold text-gd uppercase mb-1">Dica Personalizada</div>
                    <div className="text-xs text-dk">
                      Baseado no seu TDEE, para perder peso de forma saudável, consuma cerca de <span className="font-bold">{tdee - 500} kcal</span> por dia.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'metrics' && (
          <motion.div 
            key="metrics"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.15 }}
            className="space-y-6"
          >
            <div className="flex justify-between items-center">
              <h3 className="font-serif text-xl font-bold text-dk">Histórico de Métricas</h3>
              <button 
                onClick={() => {
                  playSound('UI');
                  setEditingMetric(null);
                  setMetricForm({
                    weight: state.weight || 0,
                    height: state.height || 0,
                    bodyFat: 0,
                    activityLevel: 1.2,
                  });
                  setShowMetricModal(true);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-gd text-white rounded-xl text-xs font-bold shadow-lg hover:scale-105 transition-all"
              >
                <Plus size={16} />
                Nova Medição
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {state.healthHistory?.slice().reverse().map((m, i) => (
                <div 
                  key={i} 
                  onClick={() => setExpandedMetric(expandedMetric === m.date ? null : m.date)}
                  className={cn(glassStyle, "p-5 flex flex-col gap-4 cursor-pointer hover:bg-white/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-gd/10 group")}
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-gp rounded-2xl text-gd">
                        <History size={20} />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-dk">{new Date(m.date).toLocaleDateString('pt-BR')}</div>
                        <div className="text-[10px] text-gr uppercase">Data da Medição</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-8">
                      <div>
                        <div className="text-lg font-black text-dk">{m.weight}kg</div>
                        <div className="text-[10px] text-gr uppercase">Peso</div>
                      </div>
                      <div>
                        <div className="text-lg font-black text-gd">{m.bmi.toFixed(1)}</div>
                        <div className="text-[10px] text-gr uppercase">IMC</div>
                      </div>
                      {m.bodyFat && (
                        <div className="hidden sm:block">
                          <div className="text-lg font-black text-gd">{m.bodyFat}%</div>
                          <div className="text-[10px] text-gr uppercase">Gordura</div>
                        </div>
                      )}
                      <div className="flex items-center gap-4">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingMetric(m);
                            setMetricForm({
                              weight: m.weight,
                              height: m.height,
                              bodyFat: m.bodyFat || 0,
                              activityLevel: m.activityLevel,
                            });
                            setShowMetricModal(true);
                          }}
                          className="text-[10px] text-gd font-bold underline hover:text-gd/80"
                        >
                          Editar
                        </button>
                        <ChevronRight 
                          size={20} 
                          className={cn("text-gl/30 transition-transform duration-300", expandedMetric === m.date && "rotate-90 text-gd")} 
                        />
                      </div>
                    </div>
                  </div>

                  <AnimatePresence>
                    {expandedMetric === m.date && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="pt-4 border-t border-gl/10 grid grid-cols-2 md:grid-cols-4 gap-6">
                          <div>
                            <div className="text-xs font-bold text-dk">{m.height}cm</div>
                            <div className="text-[10px] text-gr uppercase">Altura</div>
                          </div>
                          <div>
                            <div className="text-xs font-bold text-dk">{Math.round(m.bmr)} kcal</div>
                            <div className="text-[10px] text-gr uppercase">Taxa Metabólica (BMR)</div>
                          </div>
                          <div>
                            <div className="text-xs font-bold text-gd">{Math.round(m.tdee)} kcal</div>
                            <div className="text-[10px] text-gr uppercase">Gasto Diário (TDEE)</div>
                          </div>
                          {m.leanMass && (
                            <div>
                              <div className="text-xs font-bold text-blue-500">{m.leanMass.toFixed(1)}kg</div>
                              <div className="text-[10px] text-gr uppercase">Massa Magra</div>
                            </div>
                          )}
                          <div>
                            <div className="text-xs font-bold text-dk">
                              {m.activityLevel === 1.2 ? 'Sedentário' : 
                               m.activityLevel === 1.375 ? 'Leve' :
                               m.activityLevel === 1.55 ? 'Moderado' :
                               m.activityLevel === 1.725 ? 'Ativo' : 'Muito Ativo'}
                            </div>
                            <div className="text-[10px] text-gr uppercase">Nível de Atividade</div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
              {(!state.healthHistory || state.healthHistory.length === 0) && (
                <div className="text-center py-12 text-gr">
                  Nenhuma medição registrada ainda.
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'supplements' && (
          <motion.div 
            key="supplements"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.15 }}
            className="space-y-6"
          >
            <div className="flex justify-between items-center">
              <h3 className="font-serif text-xl font-bold text-dk">Minha Suplementação</h3>
              <button 
                onClick={() => {
                  playSound('UI');
                  setShowSuppModal(true);
                }}
                className="flex items-center gap-2 px-4 py-2 bg-gd text-white rounded-xl text-xs font-bold shadow-lg hover:scale-105 transition-all"
              >
                <Plus size={16} />
                Adicionar
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dailyLogs.map((s) => (
                <div key={s.id} className={cn(glassStyle, "p-5 flex items-center justify-between group transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-gd/10")}>
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => {
                        playSound('UI');
                        toggleSupplement(today, s.id);
                      }}
                      className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center transition-all",
                        s.taken ? "bg-gd text-white" : "bg-gp text-gr border border-gl/10"
                      )}
                    >
                      {s.taken ? <CheckCircle2 size={20} /> : <div className="w-4 h-4 rounded-full border-2 border-gl/20" />}
                    </button>
                    <div>
                      <h4 className="font-bold text-dk text-sm">{s.name}</h4>
                      <div className="flex flex-wrap items-center gap-2 text-[10px] text-gr">
                        <span className="flex items-center gap-1"><Clock size={10} /> {s.time}</span>
                        <span>•</span>
                        <span>{s.dosage}</span>
                        <span>•</span>
                        <span>{s.type}</span>
                        <span>•</span>
                        <span>{s.frequency}</span>
                      </div>
                      {s.notes && <p className="text-[10px] text-gr/70 mt-1 italic">"{s.notes}"</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {s.taken && <span className="text-[10px] font-bold text-gd uppercase mr-2">Concluído</span>}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => {
                          setEditingSupplement(s);
                          setSuppForm({
                            name: s.name,
                            dosage: s.dosage,
                            time: s.time,
                            frequency: (s as any).frequency || 'Diário',
                            type: (s as any).type || 'Cápsula',
                            notes: (s as any).notes || '',
                          });
                          setShowSuppModal(true);
                        }}
                        className="p-2 text-gr hover:text-gd transition-colors"
                      >
                        <History size={16} />
                      </button>
                      <button 
                        onClick={() => {
                          playSound('UI');
                          setShowDeleteConfirm({ show: true, id: s.id, name: s.name });
                        }}
                        className="p-2 text-gr hover:text-red-500 transition-colors"
                      >
                        <RotateCcw size={16} className="rotate-45" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {dailyLogs.length === 0 && (
                <div className="col-span-full text-center py-12 text-gr">
                  Nenhum suplemento registrado para hoje.
                </div>
              )}
            </div>

            {/* Recomendações Inteligentes */}
            <div className={cn(glassStyle, "p-8")}>
              <h4 className="font-serif text-lg font-bold text-dk mb-6 flex items-center gap-2">
                <Sparkles size={20} className="text-gd" />
                Recomendações Inteligentes
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {supplementRecommendations.map((rec, i) => (
                  <div key={i} className="bg-cr p-4 rounded-2xl border border-gl/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-gd/10">
                    <div className="text-xs font-bold text-dk mb-1 font-serif">{rec.name}</div>
                    <p className="text-[10px] text-gr mb-2 leading-relaxed">{rec.reason}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-gd">{rec.dose}</span>
                      <button 
                        onClick={() => {
                          setSuppForm({ ...suppForm, name: rec.name, dosage: rec.dose });
                          setShowSuppModal(true);
                        }}
                        className="text-[10px] font-bold text-gr hover:text-gd transition-colors"
                      >
                        Adicionar +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Histórico de Suplementação */}
            <div className="mt-8">
              <h4 className="font-serif text-lg font-bold text-dk mb-6 flex items-center gap-2">
                <History size={20} className="text-gd" />
                Histórico de Suplementação
              </h4>
              <div className={cn(glassStyle, "p-6")}>
                <div className="flex items-center justify-between mb-6 overflow-x-auto pb-2">
                  <div className="flex gap-2 min-w-max">
                    {[...Array(7)].map((_, i) => {
                      const d = new Date();
                      d.setDate(d.getDate() - (6 - i));
                      const dateStr = d.toISOString().split('T')[0];
                      const logs = state.supplementLogs?.[dateStr] || [];
                      const allTaken = logs.length > 0 && logs.every(l => l.taken);
                      const someTaken = logs.length > 0 && logs.some(l => l.taken);
                      
                      return (
                        <div key={i} className="flex flex-col items-center gap-1">
                          <div className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center text-[10px] font-bold transition-all border",
                            allTaken ? "bg-gd text-white border-gd" : someTaken ? "bg-gd/10 text-gd border-gd/20" : "bg-gp text-gr border-gl/5"
                          )}>
                            {d.getDate()}
                          </div>
                          <span className="text-[8px] uppercase font-bold text-gr/50">
                            {d.toLocaleDateString('pt-BR', { weekday: 'short' }).slice(0, 3)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-gp/30 border border-gl/5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gd/10 flex items-center justify-center text-gd">
                        <Activity size={16} />
                      </div>
                      <span className="text-xs font-bold text-dk">Taxa de Adesão Semanal</span>
                    </div>
                    <span className="text-sm font-bold text-gd">
                      {(() => {
                        let totalCount = 0;
                        let takenCount = 0;
                        for (let i = 0; i < 7; i++) {
                          const d = new Date();
                          d.setDate(d.getDate() - i);
                          const dateStr = d.toISOString().split('T')[0];
                          const logs = state.supplementLogs?.[dateStr] || [];
                          totalCount += logs.length;
                          takenCount += logs.filter(l => l.taken).length;
                        }
                        return totalCount > 0 ? `${Math.round((takenCount / totalCount) * 100)}%` : '0%';
                      })()}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Dicas de Suplementação */}
            <div className="mt-8">
              <h4 className="font-serif text-lg font-bold text-dk mb-6 flex items-center gap-2">
                <Sparkles size={20} className="text-gd" />
                Dicas de Suplementação
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { title: 'Consistência', text: 'Tome seus suplementos no mesmo horário todos os dias.', icon: Clock },
                  { title: 'Hidratação', text: 'Muitos suplementos exigem uma ingestão maior de água.', icon: Droplets },
                  { title: 'Alimentação', text: 'Verifique se deve ser tomado com comida ou em jejum.', icon: Utensils },
                  { title: 'Profissional', text: 'Consulte sempre um nutricionista ou médico.', icon: Activity }
                ].map((tip, i) => (
                  <div key={i} className={cn(glassStyle, "p-4 flex gap-3")}>
                    <div className="w-8 h-8 rounded-lg bg-gp flex items-center justify-center text-gd shrink-0">
                      <tip.icon size={16} />
                    </div>
                    <div>
                      <h5 className="font-bold text-dk text-xs mb-1">{tip.title}</h5>
                      <p className="text-[10px] text-gr leading-relaxed">{tip.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Metric Modal */}
      <AnimatePresence>
        {showMetricModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                playSound('UI');
                setShowMetricModal(false);
              }}
              className="absolute inset-0 bg-dk/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-md bg-white dark:bg-sb rounded-[32px] p-8 shadow-2xl"
            >
              <h3 className="font-serif text-xl font-bold text-dk mb-6">{editingMetric ? 'Editar Medição' : 'Nova Medição'}</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-gr uppercase mb-1 block">Peso (kg)</label>
                  <input 
                    type="number"
                    value={metricForm.weight || ''}
                    onChange={(e) => setMetricForm({...metricForm, weight: e.target.value === '' ? 0 : parseFloat(e.target.value)})}
                    className="w-full p-3 rounded-xl bg-gp border border-gl/10 text-dk font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gr uppercase mb-1 block">Altura (cm)</label>
                  <input 
                    type="number"
                    value={metricForm.height || ''}
                    onChange={(e) => setMetricForm({...metricForm, height: e.target.value === '' ? 0 : parseFloat(e.target.value)})}
                    className="w-full p-3 rounded-xl bg-gp border border-gl/10 text-dk font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gr uppercase mb-1 block">Gordura Corporal (%)</label>
                  <input 
                    type="number"
                    value={metricForm.bodyFat || ''}
                    onChange={(e) => setMetricForm({...metricForm, bodyFat: e.target.value === '' ? 0 : parseFloat(e.target.value)})}
                    className="w-full p-3 rounded-xl bg-gp border border-gl/10 text-dk font-bold"
                  />
                </div>
                <button 
                  onClick={() => {
                    playSound('UI');
                    handleSaveMetrics(editingMetric?.date);
                  }}
                  className="w-full py-3 bg-gd text-white font-bold rounded-xl shadow-lg hover:scale-[1.02] transition-all mt-4"
                >
                  {editingMetric ? 'Salvar Edição' : 'Salvar Medição'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Supplement Modal */}
      <AnimatePresence>
        {showSuppModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                playSound('UI');
                setShowSuppModal(false);
              }}
              className="absolute inset-0 bg-dk/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-md bg-white dark:bg-sb rounded-[32px] p-8 shadow-2xl"
            >
              <h3 className="font-serif text-xl font-bold text-dk mb-6">{editingSupplement ? 'Editar Suplemento' : 'Adicionar Suplemento'}</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-gr uppercase mb-1 block">Nome</label>
                  <input 
                    type="text"
                    value={suppForm.name}
                    onChange={(e) => setSuppForm({...suppForm, name: e.target.value})}
                    className="w-full p-3 rounded-xl bg-gp border border-gl/10 text-dk font-bold"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-gr uppercase mb-1 block">Dosagem</label>
                    <input 
                      type="text"
                      value={suppForm.dosage}
                      onChange={(e) => setSuppForm({...suppForm, dosage: e.target.value})}
                      className="w-full p-3 rounded-xl bg-gp border border-gl/10 text-dk font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gr uppercase mb-1 block">Tipo</label>
                    <select 
                      value={suppForm.type}
                      onChange={(e) => setSuppForm({...suppForm, type: e.target.value})}
                      className="w-full p-3 rounded-xl bg-gp border border-gl/10 text-dk font-bold"
                    >
                      <option>Cápsula</option>
                      <option>Pó</option>
                      <option>Líquido</option>
                      <option>Comprimido</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-gr uppercase mb-1 block">Horário</label>
                    <input 
                      type="time"
                      value={suppForm.time}
                      onChange={(e) => setSuppForm({...suppForm, time: e.target.value})}
                      className="w-full p-3 rounded-xl bg-gp border border-gl/10 text-dk font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gr uppercase mb-1 block">Frequência</label>
                    <select 
                      value={suppForm.frequency}
                      onChange={(e) => setSuppForm({...suppForm, frequency: e.target.value})}
                      className="w-full p-3 rounded-xl bg-gp border border-gl/10 text-dk font-bold"
                    >
                      <option>Diário</option>
                      <option>Semanal</option>
                      <option>Conforme necessário</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gr uppercase mb-1 block">Notas</label>
                  <textarea 
                    value={suppForm.notes}
                    onChange={(e) => setSuppForm({...suppForm, notes: e.target.value})}
                    className="w-full p-3 rounded-xl bg-gp border border-gl/10 text-dk font-bold"
                    rows={2}
                  />
                </div>
                <button 
                  onClick={() => {
                    playSound('UI');
                    handleAddSupplement();
                  }}
                  className="w-full py-3 bg-gd text-white font-bold rounded-xl shadow-lg hover:scale-[1.02] transition-all mt-4"
                >
                  {editingSupplement ? 'Salvar Alterações' : 'Adicionar Suplemento'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Weight & Goal Modal */}
      <AnimatePresence>
        {showWeightGoalModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                playSound('UI');
                setShowWeightGoalModal(false);
              }}
              className="absolute inset-0 bg-dk/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-sm bg-white dark:bg-sb rounded-[32px] p-8 shadow-2xl"
            >
              <h3 className="font-serif text-xl font-bold text-dk mb-6">Atualizar Peso & Meta</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold text-gr uppercase mb-1 block">Peso Atual (kg)</label>
                  <input 
                    type="number"
                    step="0.1"
                    value={weightGoalForm.weight || ''}
                    onChange={(e) => setWeightGoalForm({...weightGoalForm, weight: e.target.value === '' ? 0 : parseFloat(e.target.value)})}
                    className="w-full p-3 rounded-xl bg-gp border border-gl/10 text-dk font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gr uppercase mb-1 block">Meta de Peso (kg)</label>
                  <input 
                    type="number"
                    step="0.1"
                    value={weightGoalForm.weightGoal || ''}
                    onChange={(e) => setWeightGoalForm({...weightGoalForm, weightGoal: e.target.value === '' ? 0 : parseFloat(e.target.value)})}
                    className="w-full p-3 rounded-xl bg-gp border border-gl/10 text-dk font-bold"
                  />
                </div>
                <div className="flex gap-3 mt-4">
                  <button 
                    onClick={() => {
                      playSound('UI');
                      setShowWeightGoalModal(false);
                    }}
                    className="flex-1 py-3 bg-cr text-gr font-bold rounded-xl hover:bg-gp transition-all"
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={() => {
                      playSound('UI');
                      if (!isNaN(weightGoalForm.weight)) updateWeight(weightGoalForm.weight);
                      if (!isNaN(weightGoalForm.weightGoal)) setWeightGoal(weightGoalForm.weightGoal);
                      setShowWeightGoalModal(false);
                    }}
                    className="flex-1 py-3 bg-gd text-white font-bold rounded-xl shadow-lg hover:scale-[1.02] transition-all"
                  >
                    Salvar
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Prompt Modal */}
      <AnimatePresence>
        {promptModal.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                playSound('UI');
                setPromptModal({ ...promptModal, isOpen: false });
              }}
              className="absolute inset-0 bg-dk/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-sm bg-white dark:bg-sb rounded-[32px] p-8 shadow-2xl"
            >
              <h3 className="font-serif text-xl font-bold text-dk mb-6">{promptModal.title}</h3>
              <div className="space-y-4">
                <input 
                  type="number"
                  step="0.1"
                  value={promptModal.value}
                  onChange={(e) => setPromptModal({...promptModal, value: e.target.value})}
                  className="w-full p-3 rounded-xl bg-gp border border-gl/10 text-dk font-bold"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      playSound('UI');
                      promptModal.onSubmit(promptModal.value);
                      setPromptModal({ ...promptModal, isOpen: false });
                    }
                  }}
                />
                <div className="flex gap-3 mt-4">
                  <button 
                    onClick={() => {
                      playSound('UI');
                      setPromptModal({ ...promptModal, isOpen: false });
                    }}
                    className="flex-1 py-3 bg-cr text-gr font-bold rounded-xl hover:bg-gp transition-all"
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={() => {
                      playSound('UI');
                      promptModal.onSubmit(promptModal.value);
                      setPromptModal({ ...promptModal, isOpen: false });
                    }}
                    className="flex-1 py-3 bg-gd text-white font-bold rounded-xl shadow-lg hover:scale-[1.02] transition-all"
                  >
                    Salvar
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {saveMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[60] px-6 py-3 bg-dk text-white rounded-2xl shadow-2xl flex items-center gap-3 border border-white/10"
          >
            <div className="w-6 h-6 rounded-full bg-gd flex items-center justify-center">
              <CheckCircle2 size={14} />
            </div>
            <span className="text-sm font-bold">{saveMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Delete Supplement Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm?.show && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-sb rounded-3xl p-6 w-full max-sm:max-w-xs max-w-sm shadow-2xl border border-red-500/20 dark:border-red-500/10 text-center"
            >
              <div className="w-16 h-16 bg-red-100 dark:bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <X className="text-red-500" size={32} />
              </div>
              <h3 className="text-xl font-black text-dk dark:text-white mb-2">Excluir Suplemento?</h3>
              <p className="text-gr dark:text-gray-400 text-sm mb-6">
                Tem certeza que deseja excluir "{showDeleteConfirm.name}"? Esta ação não pode ser desfeita.
              </p>
              <div className="space-y-3">
                <button 
                  onClick={() => {
                    playSound('SUCCESS');
                    deleteSupplement(today, showDeleteConfirm.id);
                    setShowDeleteConfirm(null);
                  }}
                  className="w-full py-3.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-black text-sm shadow-lg shadow-red-500/20 transition-all"
                >
                  Sim, Excluir
                </button>
                <button 
                  onClick={() => {
                    playSound('UI');
                    setShowDeleteConfirm(null);
                  }}
                  className="w-full py-3.5 bg-cr dark:bg-white/5 text-dk dark:text-white rounded-xl font-bold text-sm transition-all"
                >
                  Cancelar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
});
