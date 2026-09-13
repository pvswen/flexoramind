import React, { useState, useMemo } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Database,
  HelpCircle,
  Lock,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Trash2,
  Search,
  X,
  Compass,
  LifeBuoy,
  Zap,
  BookOpen,
} from 'lucide-react';
import { panelTransition, pageTransition } from '../lib/motion';
import { cn, glassCardClass } from '../lib/utils';
import { SupportSections } from '../components/SupportSections';
import { PageHero } from '../components/PageHero';
import { triggerHaptic } from '../utils/haptic';

interface AjudaProps {
  onBack: () => void;
  onGoToChangelog: () => void;
}

type HelpTab = 'faq' | 'guide' | 'privacy' | 'support';

const FAQS = [
  {
    category: 'Gamificação',
    question: 'Como o XP e os níveis funcionam?',
    answer: 'Você ganha XP ao concluir tarefas do checklist diário (+10 XP), registrar treinos (+30 XP), completar respirações guiadas (+10 XP) e manter sua hidratação. Conforme acumula XP, você sobe de nível (Iniciante até Lenda) e desbloqueia novos badges de conquista.',
  },
  {
    category: 'Offline',
    question: 'Consigo usar o aplicativo sem internet (offline)?',
    answer: 'Sim! Todos os registros essenciais (tarefas diárias, treinos, diário e passos) funcionam 100% offline no seu aparelho. Assim que a conexão com a internet for restabelecida, o FlexoraMind sincroniza tudo automaticamente com a nuvem de forma transparente.',
  },
  {
    category: 'Sequência',
    question: 'Como funcionam os Escudos de Ofensiva (Streak Shields)?',
    answer: 'Os escudos protegem sua sequência de dias consecutivos caso você tenha um imprevisto e não consiga acessar o app em um determinado dia. O escudo é consumido automaticamente no primeiro dia de ausência, mantendo seus dias de ofensiva intactos.',
  },
  {
    category: 'Metas',
    question: 'Onde altero minhas metas de saúde, peso e passos?',
    answer: 'Você pode personalizar sua meta de passos na página de Passos, e suas metas corporais (peso atual, peso meta, altura) no Meu Perfil. Os gráficos e resumos do Dashboard se adaptam imediatamente aos novos valores.',
  },
  {
    category: 'Personalização',
    question: 'Como personalizar o tema e o visual do aplicativo?',
    answer: 'Acesse a página de Personalização pelo menu lateral ou pela gaveta mobile. Você pode escolher entre mais de 25 temas prontos (divididos em Uso Diário, Dark & Minimal e Criativos), alternar modo Claro/Escuro ou até criar sua própria paleta no Studio de Temas.',
  },
  {
    category: 'Foco',
    question: 'Como funciona o temporizador Pomodoro e sons de foco?',
    answer: 'Na página de Rotina e no menu rápido mobile, você pode ativar o Pomodoro de 25 minutos. Durante o foco, você pode tocar sons relaxantes (chuva, floresta, ondas) através do player de ambiência no rodapé.',
  },
  {
    category: 'Segurança',
    question: 'Meus dados de saúde e registros estão seguros?',
    answer: 'Sim, totalmente. Seus dados de saúde, treinos e reflexões são armazenados de forma criptografada usando a infraestrutura do Google Firebase, com regras de segurança rígidas onde somente a sua conta autenticada possui permissão de leitura e escrita.',
  },
  {
    category: 'Privacidade',
    question: 'Posso exportar ou apagar definitivamente todos os meus dados?',
    answer: 'Sim, em conformidade com a LGPD e políticas de privacidade. Você pode exportar seu histórico em JSON/CSV e solicitar a exclusão definitiva da sua conta e de todos os registros vinculados diretamente nas configurações da conta.',
  },
];

const GUIDE_STEPS = [
  {
    step: '01',
    title: 'Rotina & Hábitos Matinais',
    desc: 'Comece o dia marcando tarefas essenciais no Checklist. Concluir tarefas eleva sua energia diária e concede XP.',
    icon: Zap,
    color: 'text-amber-500',
    bg: 'bg-amber-500/10 border-amber-500/20',
  },
  {
    step: '02',
    title: 'Treinos Personalizados',
    desc: 'Acesse a aba Treinos para seguir suas séries. Ative os timers de descanso entre séries com alertas sonoros e hápticos.',
    icon: Sparkles,
    color: 'text-blue-500',
    bg: 'bg-blue-500/10 border-blue-500/20',
  },
  {
    step: '03',
    title: 'Mente, Respiração & Diário',
    desc: 'Faça pausas de respiração guiada de 1 a 5 minutos, registre seu humor do dia e anote insights no diário reflexivo.',
    icon: Compass,
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10 border-emerald-500/20',
  },
  {
    step: '04',
    title: 'Evolução & Conquistas',
    desc: 'Acompanhe seu nível de XP, acumule dias de ofensiva e desbloqueie badges exclusivos na sua jornada de consistência.',
    icon: ShieldCheck,
    color: 'text-purple-500',
    bg: 'bg-purple-500/10 border-purple-500/20',
  },
];

const PRIVACY_ITEMS = [
  {
    icon: Database,
    title: 'Dados essenciais',
    text: 'Guardamos apenas informações estritamente necessárias para hábitos, treinos, saúde, progresso e autenticação.',
  },
  {
    icon: Lock,
    title: 'Acesso protegido',
    text: 'A conta usa autenticação criptografada e regras de acesso de banco de dados para manter seus registros seguros.',
  },
  {
    icon: ShieldCheck,
    title: 'Sem venda de dados',
    text: 'Seus dados nunca são comercializados. Eles são usados unicamente para calcular suas métricas e consistência pessoal.',
  },
  {
    icon: Trash2,
    title: 'Controle total do usuário',
    text: 'Você pode atualizar informações, exportar relatórios ou solicitar exclusão definitiva conforme preconizado pela LGPD.',
  },
  {
    icon: Database,
    title: 'Exportação e retenção',
    text: 'Relatórios completos podem ser exportados em CSV/JSON para análise externa ou backup pessoal a qualquer momento.',
  },
  {
    icon: ShieldCheck,
    title: 'Consentimento transparente',
    text: 'Permissões de notificações e dados do dispositivo são sempre opcionais e podem ser revogadas a qualquer momento.',
  },
  {
    icon: HelpCircle,
    title: 'Aviso ético de saúde',
    text: 'O FlexoraMind não substitui atendimento médico, psicológico ou nutricional. Em caso de risco, procure auxílio especializado.',
  },
];

export function Ajuda({ onBack, onGoToChangelog }: AjudaProps) {
  const [activeTab, setActiveTab] = useState<HelpTab>('faq');
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return FAQS;
    return FAQS.filter(
      (f) =>
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleTabChange = (tab: HelpTab) => {
    triggerHaptic('light');
    setActiveTab(tab);
  };

  const toggleFaq = (index: number) => {
    triggerHaptic('light');
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={pageTransition}
      className="app-page-spacing app-page-stack"
    >
      <PageHero
        eyebrow="Central de Ajuda & Privacidade"
        title="Respostas claras, suporte ágil e dados protegidos."
        description="Tire dúvidas sobre funcionamento, explore o guia de início ou envie uma mensagem direta para a equipe."
        icon={LifeBuoy}
        actions={
          <>
            <button
              onClick={() => {
                triggerHaptic('light');
                onBack();
              }}
              className="inline-flex items-center gap-2 rounded-[18px] border border-black/8 bg-white/70 px-4 py-2.5 text-sm font-black text-dk transition-colors hover:border-gd/25 hover:text-gd dark:border-white/10 dark:bg-white/[0.04] dark:text-white active:scale-95 select-none"
            >
              <ArrowLeft size={15} />
              Voltar
            </button>
            <button
              onClick={() => {
                triggerHaptic('light');
                onGoToChangelog();
              }}
              className="inline-flex items-center gap-2 rounded-[18px] bg-gd px-4 py-2.5 text-sm font-black text-white shadow-md transition-opacity hover:opacity-90 active:scale-95 select-none"
            >
              <Sparkles size={15} />
              Novidades
              <ChevronRight size={14} />
            </button>
          </>
        }
      />

      {/* ── Navegação por Abas Temáticas ─────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-[22px] border border-black/6 dark:border-white/8 bg-white/60 dark:bg-white/[0.02] backdrop-blur-md">
        {([
          { id: 'faq' as HelpTab, label: 'Perguntas Frequentes', icon: HelpCircle },
          { id: 'guide' as HelpTab, label: 'Primeiros Passos', icon: BookOpen },
          { id: 'privacy' as HelpTab, label: 'Privacidade & Dados', icon: ShieldCheck },
          { id: 'support' as HelpTab, label: 'Central de Suporte', icon: MessageCircle },
        ]).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => handleTabChange(tab.id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 rounded-[18px] text-xs font-black transition-all duration-200 select-none',
              activeTab === tab.id
                ? 'bg-gd text-white shadow-[0_8px_20px_rgba(37,99,235,0.25)]'
                : 'text-gr dark:text-white/60 hover:text-dk dark:hover:text-white hover:bg-black/4 dark:hover:bg-white/4'
            )}
          >
            <tab.icon size={15} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── Conteúdo por Aba ────────────────────────────────────────────── */}
      <AnimatePresence mode="wait">
        {activeTab === 'faq' && (
          <motion.div
            key="tab-faq"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={panelTransition}
            className="space-y-4"
          >
            {/* Barra de Busca Inteligente */}
            <div className="relative rounded-2xl border border-black/8 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] p-2 flex items-center gap-3 shadow-xs">
              <Search size={18} className="text-gr ml-2 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar dúvidas (ex: offline, xp, treinos, metas, pomodoro)..."
                className="flex-1 bg-transparent text-sm text-dk dark:text-white outline-none placeholder:text-gr/50"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="h-7 w-7 rounded-full bg-black/5 dark:bg-white/10 text-gr flex items-center justify-center hover:text-dk dark:hover:text-white"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Contador de resultados */}
            {searchQuery && (
              <p className="text-xs font-bold text-gr dark:text-white/50 px-1">
                {filteredFaqs.length === 0
                  ? 'Nenhuma resposta encontrada para sua pesquisa.'
                  : `${filteredFaqs.length} pergunta(s) encontrada(s):`}
              </p>
            )}

            {/* Lista de Acordeons do FAQ */}
            {filteredFaqs.length > 0 ? (
              <div className="divide-y divide-black/6 dark:divide-white/8 overflow-hidden rounded-[24px] border border-black/6 dark:border-white/8 bg-white/70 dark:bg-white/[0.03]">
                {filteredFaqs.map((faq, index) => {
                  const isOpen = openFaq === index;
                  return (
                    <div key={faq.question} className="bg-white/40 dark:bg-white/[0.01]">
                      <button
                        type="button"
                        onClick={() => toggleFaq(index)}
                        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left select-none hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="shrink-0 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-gd/10 text-gd">
                            {faq.category}
                          </span>
                          <span className="text-sm font-black text-dk dark:text-white">
                            {faq.question}
                          </span>
                        </div>
                        <ChevronDown
                          size={16}
                          className={cn('shrink-0 text-gr transition-transform duration-200', isOpen && 'rotate-180 text-gd')}
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={panelTransition}
                            className="overflow-hidden"
                          >
                            <p className="px-5 pb-4 text-sm leading-relaxed text-gr dark:text-white/70">
                              {faq.answer}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-10 px-4 rounded-[24px] border border-black/6 dark:border-white/8 bg-white/50 dark:bg-white/[0.02] space-y-3">
                <p className="text-sm font-black text-dk dark:text-white">
                  Não encontrou o que procurava?
                </p>
                <p className="text-xs text-gr dark:text-white/50 max-w-sm mx-auto">
                  Nossa equipe pode te ajudar diretamente. Envie uma mensagem pela aba de suporte.
                </p>
                <button
                  type="button"
                  onClick={() => handleTabChange('support')}
                  className="inline-flex items-center gap-2 rounded-2xl bg-gd px-4 py-2 text-xs font-black text-white shadow-md active:scale-95 transition-all select-none"
                >
                  <MessageCircle size={14} /> Abrir Chamado de Suporte
                </button>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'guide' && (
          <motion.div
            key="tab-guide"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={panelTransition}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {GUIDE_STEPS.map((step) => (
                <div
                  key={step.step}
                  className={cn(
                    glassCardClass,
                    'rounded-[24px] p-5 relative overflow-hidden flex flex-col justify-between space-y-3'
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div className={cn('h-10 w-10 rounded-2xl flex items-center justify-center border', step.bg)}>
                      <step.icon size={18} className={step.color} />
                    </div>
                    <span className="text-2xl font-black text-black/10 dark:text-white/10 tracking-wider">
                      {step.step}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-base font-black text-dk dark:text-white">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-gr dark:text-white/60">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'privacy' && (
          <motion.div
            key="tab-privacy"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={panelTransition}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {PRIVACY_ITEMS.map((item) => (
                <div
                  key={item.title}
                  className="rounded-[22px] border border-black/6 bg-white/65 p-4.5 dark:border-white/8 dark:bg-white/[0.03]"
                >
                  <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-2xl bg-gd/10 text-gd">
                    <item.icon size={16} />
                  </div>
                  <h3 className="text-sm font-black text-dk dark:text-white">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-gr dark:text-white/60">{item.text}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-3 rounded-[22px] border border-black/6 bg-black/[0.025] p-4.5 dark:border-white/8 dark:bg-white/[0.03] sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gr dark:text-white/45">
                  Conformidade e Diretrizes
                </p>
                <p className="mt-0.5 text-sm font-black text-dk dark:text-white">
                  LGPD & Criptografia Firebase Google
                </p>
              </div>
              <span className="inline-flex w-fit items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-emerald-500">
                <ShieldCheck size={12} /> Protegido
              </span>
            </div>
          </motion.div>
        )}

        {activeTab === 'support' && (
          <motion.div
            key="tab-support"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={panelTransition}
            className={cn(glassCardClass, 'rounded-[26px] p-5 sm:p-6')}
          >
            <SupportSections initialSection="bugs" hideOtherSections />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
