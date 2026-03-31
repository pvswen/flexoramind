import React from 'react';
import { motion } from 'motion/react';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from '../components/CardGlow';
import { useAppContext } from '../context/AppContext';
import { ArrowRight, Sparkles, Activity, Star, Brain, Zap, Dumbbell, Heart, Shield, Target, TrendingUp, Info, HelpCircle, MessageCircle } from 'lucide-react';

export function Sobre({ setActiveTab }: { setActiveTab: (id: string) => void }) {
  const { state, updateState, setAppMode } = useAppContext();
  const { appMode } = state;

  const features = [
    {
      id: 'treinos',
      title: 'Sistema de Treinamento',
      desc: 'Sessões guiadas com monitoramento de volume, repetições e séries. Inclui rotinas para calistenia e musculação personalizada.',
      icon: Dumbbell,
      color: 'text-rose-500',
      bg: 'bg-rose-100 dark:bg-rose-900/30',
      tab: 'treinos'
    },
    {
      id: 'mental',
      title: 'Recuperação Mental',
      desc: 'Ferramentas de meditação guiada, regulação da respiração e controle de humor para otimização do bem-estar psicológico.',
      icon: Brain,
      color: 'text-blue-500',
      bg: 'bg-blue-100 dark:bg-blue-900/30',
      tab: 'meditacao'
    },
    {
      id: 'refeicoes',
      title: 'Gestão Nutricional',
      desc: 'Planejamento de dieta baseado no Gasto Energético Total (TDEE). Sugestões de macros conforme objetivo calórico.',
      icon: Zap,
      color: 'text-orange-500',
      bg: 'bg-orange-100 dark:bg-orange-900/30',
      tab: 'refeicoes'
    },
    {
      id: 'checklist',
      title: 'Controle de Hábitos',
      desc: 'Lista de verificação diária para acompanhamento de tarefas recorrentes e monitoramento de consistência habitual.',
      icon: Activity,
      color: 'text-emerald-500',
      bg: 'bg-emerald-100 dark:bg-emerald-900/30',
      tab: 'checklist'
    },
    {
      id: 'xp',
      title: 'Mecânica de XP',
      desc: 'Sistema de pontuação baseado em atividades concluídas. Níveis de progressão para mensuração do engajamento do usuário.',
      icon: Star,
      color: 'text-amber-500',
      bg: 'bg-amber-100 dark:bg-amber-900/30',
      tab: 'xp'
    },
    {
      id: 'saude',
      title: 'Indicadores Biométricos',
      desc: 'Análise de dados físicos: Cálculo de IMC, TDEE, déficit/superávit calórico e evolução histórica de massa corporal.',
      icon: Heart,
      color: 'text-red-500',
      bg: 'bg-red-100 dark:bg-red-900/30',
      tab: 'saude'
    }
  ];

  const faqs = [
    {
      q: "O que é o sistema de Modos?",
      a: "O FitRoutine possui duas camadas de interface: a Física, para gestão de performance e dieta, e a Mental, para recuperação e mindfulness."
    },
    {
      q: "Como funciona a pontuação?",
      a: "Cada ação registrada (treino, meditação, dieta) soma pontos de experiência (XP) específicos no perfil do usuário."
    },
    {
      q: "A agenda é sincronizada?",
      a: "Sim, todas as tarefas do checklist e treinos registrados são consolidados no calendário histórico para análise de desempenho."
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.15 }}
      className="max-w-6xl lg:max-w-none mx-auto lg:mx-0 space-y-16 lg:space-y-24 pb-28 px-4 sm:px-8 lg:px-4"
    >
      {/* Hero Section */}
      <div className={cn(
        "rounded-[48px] p-10 sm:p-20 text-center text-white shadow-2xl relative overflow-hidden",
        appMode === 'physical' ? "bg-gradient-to-br from-gd to-gm" : "bg-gradient-to-br from-blue-600 to-blue-800"
      )}>
        <div className="absolute w-[500px] h-[500px] bg-[radial-gradient(circle,rgba(255,255,255,0.2),transparent_70%)] -top-[200px] -right-[200px] rounded-full pointer-events-none" />
        <div className="absolute w-[400px] h-[400px] bg-[radial-gradient(circle,rgba(255,255,255,0.1),transparent_70%)] -bottom-[150px] -left-[150px] rounded-full pointer-events-none" />
        
        <div className="relative z-10 flex flex-col items-center">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white/20 p-6 rounded-[32px] backdrop-blur-md mb-8 inline-block shadow-inner ring-1 ring-white/30"
          >
            <Sparkles size={56} className="text-white" />
          </motion.div>
          <h1 className="text-4xl sm:text-7xl font-serif font-black mb-8 tracking-tighter leading-[1.1]">
            Gestão Integrada<br />de Saúde e<br /><span className="italic text-white/80">Performance.</span>
          </h1>
          <p className="text-lg sm:text-2xl text-white/90 max-w-2xl mx-auto leading-relaxed font-medium">
            Plataforma centralizada para monitoramento de rotinas de treinamento, nutrição, métricas biométricas e bem-estar emocional.
          </p>
        </div>
      </div>

      {/* The Vision Section */}
      <div className="grid md:grid-cols-2 gap-10 items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gd/10 text-gd text-xs font-black uppercase tracking-widest ring-1 ring-gd/20">
            <Info size={14} /> Documentação Funcional
          </div>
          <h2 className="text-4xl font-serif font-black text-dk dark:text-white leading-tight">Monitoramento<br />360º de Dados.</h2>
          <p className="text-gr dark:text-gray-400 leading-relaxed text-lg">
            "A eficácia da saúde moderna depende da coleta e análise precisa de indicadores biológicos e comportamentais."
          </p>
          <p className="text-gr dark:text-gray-400 leading-relaxed">
            O FitRoutine integra os pilares da saúde física e mental em um único ecossistema digital. Oferecemos ferramentas de diagnóstico (Saúde) e execução (Treinos/Mente) que se sincronizam em tempo real.
          </p>
          <div className="grid grid-cols-2 gap-4 pt-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gd/10 flex items-center justify-center text-gd"><Target size={20}/></div>
              <span className="text-sm font-bold text-dk dark:text-white">Metas Analíticas</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gm/10 flex items-center justify-center text-gm"><TrendingUp size={20}/></div>
              <span className="text-sm font-bold text-dk dark:text-white">Acompanhamento</span>
            </div>
          </div>
        </div>
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-tr from-gd/20 to-gm/20 rounded-[40px] blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <div className={cn(glassCardClass, "p-8 relative z-10 border-2 border-gd/20")}>
            <div className="space-y-6">
              <div className="flex items-center gap-4 border-b border-gl/10 pb-4">
                <Shield className="text-gd" size={32} />
                <div>
                  <h4 className="font-black text-dk dark:text-white">Integridade de Dados</h4>
                  <p className="text-[10px] text-gr uppercase font-bold tracking-wider">Criptografia Local e Nuvem</p>
                </div>
              </div>
              <p className="text-sm text-gr dark:text-gray-400">
                Seu histórico de massa corporal, ingestão calórica e registros de saúde mental são armazenados de forma persistente e protegidos, garantindo total privacidade sobre seu progresso.
              </p>
              <div className="bg-cr dark:bg-black/20 p-4 rounded-2xl border border-gl/5">
                <p className="text-xs font-bold text-gd mb-2">— Nota Técnica</p>
                <p className="text-xs text-gr leading-relaxed">Para otimização da taxa metabólica, mantenha o consumo hídrico estável e sincronize seus macro-nutrientes com o TDEE calculado na aba Saúde.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dual Modes Explanation */}
      <div className="space-y-10">
        <div className="text-center space-y-4">
          <h2 className="text-3xl sm:text-5xl font-serif font-black text-dk dark:text-white tracking-tighter leading-tight">Interfaces Adaptativas</h2>
          <p className="text-gr dark:text-gray-400 max-w-2xl mx-auto">
            Selecione a camada de interface mais adequada aos seus objetivos do dia. A aplicação alterna dinamicamente o tema e os recursos prioritários.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <motion.div 
            whileHover={{ y: -5 }}
            className={cn(
              "p-10 rounded-[40px] border-2 transition-all cursor-pointer group relative overflow-hidden",
              appMode === 'physical' 
                ? "bg-amber-500/10 border-amber-500 shadow-2xl shadow-amber-500/10" 
                : "bg-white dark:bg-sb border-transparent hover:border-amber-500/30"
            )}
            onClick={() => { setAppMode('physical'); }}
          >
            <CardGlow />
            <div className="relative z-10 text-center">
              <div className={cn(
                "w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-8 transition-all",
                appMode === 'physical' ? "bg-amber-500 text-white shadow-xl scale-110" : "bg-amber-100 dark:bg-amber-900/30 text-amber-600"
              )}>
                <Dumbbell size={40} />
              </div>
              <h3 className="text-3xl font-black text-dk dark:text-white mb-4">Modo Físico</h3>
              <p className="text-gr dark:text-gray-400 leading-relaxed mb-8">
                Desenvolve performance muscular, resistência aeróbica e controle nutricional avançado. Foco no monitoramento de cargas e metas calóricas.
              </p>
              <ul className="text-left space-y-3 mb-8">
                <li className="flex items-center gap-3 text-sm text-gr"><Zap size={14}/> Regulação de Macro-nutrientes</li>
                <li className="flex items-center gap-3 text-sm text-gr"><Zap size={14}/> Monitoramento de Cargas e Reps</li>
                <li className="flex items-center gap-3 text-sm text-gr"><Zap size={14}/> Geração de XP de Força</li>
              </ul>
              <div className="flex items-center justify-center gap-2 text-amber-600 font-black uppercase text-xs tracking-widest">
                {appMode === 'physical' ? 'Ambiente Ativo' : 'Mudar para Modo Físico'} <ArrowRight size={16} />
              </div>
            </div>
          </motion.div>

          <motion.div 
            whileHover={{ y: -5 }}
            className={cn(
              "p-10 rounded-[40px] border-2 transition-all cursor-pointer group relative overflow-hidden",
              appMode === 'mental' 
                ? "bg-blue-500/10 border-blue-500 shadow-2xl shadow-blue-500/10" 
                : "bg-white dark:bg-sb border-transparent hover:border-blue-500/30"
            )}
            onClick={() => { setAppMode('mental'); }}
          >
            <CardGlow />
            <div className="relative z-10 text-center">
              <div className={cn(
                "w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-8 transition-all",
                appMode === 'mental' ? "bg-blue-600 text-white shadow-xl scale-110" : "bg-blue-100 dark:bg-blue-900/30 text-blue-600"
              )}>
                <MessageCircle size={40} />
              </div>
              <h3 className="text-3xl font-black text-dk dark:text-white mb-4">Modo Mental</h3>
              <p className="text-gr dark:text-gray-400 leading-relaxed mb-8">
                Prioriza rotinas de autocuidado, regulação emocional e clareza mental através de meditação, diários reflexivos e controle de humor.
              </p>
              <ul className="text-left space-y-3 mb-8">
                <li className="flex items-center gap-3 text-sm text-gr"><Sparkles size={14}/> Meditação e Respiração</li>
                <li className="flex items-center gap-3 text-sm text-gr"><Sparkles size={14}/> Histórico de Humor e Diário</li>
                <li className="flex items-center gap-3 text-sm text-gr"><Sparkles size={14}/> Geração de XP de Paz</li>
              </ul>
              <div className="flex items-center justify-center gap-2 text-blue-600 font-black uppercase text-xs tracking-widest">
                {appMode === 'mental' ? 'Ambiente Ativo' : 'Mudar para Modo Mental'} <ArrowRight size={16} />
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Gamification Guide */}
      <div className={cn(glassCardClass, "p-8 sm:p-16 text-center space-y-12")}>
        <div className="space-y-4">
          <h2 className="text-3xl sm:text-5xl font-serif font-black text-dk dark:text-white tracking-tighter">Gamificação e Progressão</h2>
          <p className="text-gr dark:text-gray-400 max-w-2xl mx-auto">Mecânicas de RPG aplicadas ao gerenciamento de saúde para estimular a consistência habitual.</p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { label: 'Monitoramento', val: '+10 XP', icon: <Activity className="text-gd"/> },
            { label: 'Execução de Treino', val: '+50 XP', icon: <Dumbbell className="text-gd"/> },
            { label: 'Check-in Mental', val: '+20 XP', icon: <MessageCircle className="text-gd"/> },
            { label: 'Checklist Diário', val: '+100 XP', icon: <Zap className="text-gd"/> }
          ].map((item, i) => (
            <div key={i} className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-cr dark:bg-white/5 flex items-center justify-center shadow-inner">
                {item.icon}
              </div>
              <div className="font-black text-dk dark:text-white text-lg">{item.val}</div>
              <div className="text-[10px] text-gr uppercase font-bold tracking-widest">{item.label}</div>
            </div>
          ))}
        </div>

        <p className="text-sm text-gr max-w-xl mx-auto leading-relaxed">
          Cada conquista eleva o índice de progressão da conta. Os níveis representam marcos históricos de consistência em sua jornada de gerenciamento pessoal.
        </p>
      </div>

      {/* Features Detailed Grid */}
      <div className="space-y-12">
        <div className="text-center">
          <h2 className="text-3xl font-serif font-black text-dk dark:text-white mb-4">Arquitetura Funcional</h2>
          <p className="text-gr dark:text-gray-400 max-w-xl mx-auto">Módulos especializados para cobertura total de indicadores de performance e bem-estar.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feat, idx) => (
            <motion.button
              key={feat.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              onClick={() => setActiveTab(feat.tab)}
              className="flex flex-col items-start p-10 rounded-[40px] bg-white dark:bg-sb border border-transparent hover:border-gd/30 dark:hover:border-white/20 transition-all text-left group shadow-lg hover:shadow-2xl"
            >
              <div className={cn("p-5 rounded-2xl mb-8 transition-transform group-hover:scale-110 shadow-lg", feat.bg, feat.color)}>
                <feat.icon size={32} />
              </div>
              <h4 className="font-black text-dk dark:text-white text-2xl mb-3 group-hover:text-gd transition-colors leading-tight">{feat.title}</h4>
              <p className="text-sm text-gr dark:text-gray-400 leading-relaxed mb-6">{feat.desc}</p>
              <div className="mt-auto flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gd">
                Acessar Módulo <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* FAQ Section */}
      <div className="space-y-8">
        <div className="flex items-center gap-3">
          <HelpCircle size={28} className="text-gd" />
          <h2 className="text-3xl font-serif font-black text-dk dark:text-white">Informações Técnicas</h2>
        </div>
        <div className="grid md:grid-cols-1 gap-4">
          {faqs.map((faq, i) => (
            <div key={i} className={cn(glassCardClass, "p-6 sm:p-8")}>
              <h4 className="font-black text-dk dark:text-white text-lg mb-3">Q: {faq.q}</h4>
              <p className="text-gr dark:text-gray-400 text-sm leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Final CTA */}
      <div className="text-center space-y-10 pt-10">
        <h2 className="text-4xl sm:text-7xl font-serif font-black text-dk dark:text-white tracking-tighter leading-tight italic opacity-20">
          Monitoramento.<br />Sincronização.
        </h2>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className="w-full sm:w-auto px-10 py-5 rounded-3xl bg-gd text-white text-md font-black uppercase tracking-[3px] hover:bg-gd/90 transition-all duration-300 shadow-2xl shadow-gd/40 flex items-center justify-center gap-3"
          >
            Ir ao inicio
          </button>
        </div>
      </div>
    </motion.div>
  );
}
