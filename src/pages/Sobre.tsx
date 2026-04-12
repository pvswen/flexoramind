import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { cn, glassCardClass } from '../lib/utils';
import { useAppContext, DayData } from '../context/AppContext';
import { BADGES } from '../data/core/badges';
import { MISSIONS } from '../constants';
import {
  Activity,
  ArrowRight,
  Bell,
  BookOpen,
  Brain,
  CalendarDays,
  CheckSquare,
  ChevronRight,
  Dumbbell,
  Flame,
  Footprints,
  Heart,
  Home,
  LayoutGrid,
  Moon,
  Palette,
  Share2,
  Shield,
  Sparkles,
  Target,
  Trophy,
  User,
  Utensils,
  Wind,
  Settings,
  FileText,
  Clock3,
  MessageCircle,
} from 'lucide-react';

type TabId =
  | 'dashboard'
  | 'checklist'
  | 'saude'
  | 'treinos'
  | 'refeicoes'
  | 'mental'
  | 'diario'
  | 'meditacao'
  | 'sono'
  | 'calendario'
  | 'passos'
  | 'xp'
  | 'perfil'
  | 'compartilhar'
  | 'customizacao'
  | 'config'
  | 'ajuda'
  | 'changelog';

type FeatureCard = {
  id: string;
  tab: TabId;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ElementType;
  chips: string[];
  accentClass: string;
};

type FeatureGroup = {
  id: string;
  eyebrow: string;
  title: string;
  icon: React.ElementType;
  cards: FeatureCard[];
};

const FEATURE_GROUPS: FeatureGroup[] = [
  {
    id: 'core',
    eyebrow: 'Nucleo Diario',
    title: 'Tudo para executar o seu dia com clareza',
    icon: LayoutGrid,
    cards: [
      {
        id: 'dashboard',
        tab: 'dashboard',
        title: 'Inicio inteligente',
        subtitle: 'Painel central do dia',
        description:
          'Reune progresso diario, atalhos rapidos, status de rotina, saude e foco em uma unica tela.',
        icon: Home,
        chips: ['Resumo diario', 'Atalhos', 'Nivel atual', 'Alertas'],
        accentClass: 'from-[#3A86FF]/18 via-[#3A86FF]/7 to-transparent',
      },
      {
        id: 'checklist',
        tab: 'checklist',
        title: 'Rotina com modo foco',
        subtitle: 'Checklist modular',
        description:
          'Organiza tarefas por modulo, mostra consistencia, streak e oferece foco com cronometro pomodoro integrado.',
        icon: CheckSquare,
        chips: ['Modulos diarios', 'Pomodoro', 'XP por tarefa', 'Status em tempo real'],
        accentClass: 'from-[#2EC4B6]/18 via-[#2EC4B6]/7 to-transparent',
      },
      {
        id: 'calendario',
        tab: 'calendario',
        title: 'Agenda geral',
        subtitle: 'Calendario, lembretes e resumo',
        description:
          'Centraliza calendario de progresso, lembretes recorrentes e resumo de historico em uma unica area.',
        icon: CalendarDays,
        chips: ['Calendario', 'Lembretes', 'Resumo semanal', 'Historico'],
        accentClass: 'from-indigo-400/18 via-indigo-400/8 to-transparent',
      },
      {
        id: 'saude',
        tab: 'saude',
        title: 'Saude em 4 abas',
        subtitle: 'Visao completa de bem-estar',
        description:
          'Traz check-in diario, metricas corporais, suplementos com lembretes e dicas praticas em fluxo unico.',
        icon: Heart,
        chips: ['Check-in', 'Metricas', 'Suplementos', 'Dicas'],
        accentClass: 'from-emerald-400/20 via-emerald-400/8 to-transparent',
      },
      {
        id: 'mental',
        tab: 'mental',
        title: 'Mente e autorregulacao',
        subtitle: 'Ferramentas emocionais completas',
        description:
          'Inclui desapego, pensamentos positivos, scan corporal, reflexao guiada e praticas de respiracao.',
        icon: Brain,
        chips: ['Desapego', 'Scan corporal', 'Respiracao', 'Reflexao'],
        accentClass: 'from-[#3A86FF]/20 via-[#3A86FF]/8 to-transparent',
      },
    ],
  },
  {
    id: 'performance',
    eyebrow: 'Corpo e Evolucao',
    title: 'Treino, nutricao, passos e progresso em ciclo continuo',
    icon: Activity,
    cards: [
      {
        id: 'treinos',
        tab: 'treinos',
        title: 'Treinos completos',
        subtitle: 'Casa, academia e personalizado',
        description:
          'Oferece series por nivel, criacao de series personalizadas, tracker com timer, historico e desafios.',
        icon: Dumbbell,
        chips: ['Casa e academia', 'Series personalizadas', 'Tracker', 'Desafios'],
        accentClass: 'from-cyan-400/20 via-cyan-400/8 to-transparent',
      },
      {
        id: 'refeicoes',
        tab: 'refeicoes',
        title: 'Nutricao e jejum',
        subtitle: 'Planejamento alimentar pratico',
        description:
          'Combina plano de refeicoes, macros, jejum intermitente, lista de compras e refeicoes customizadas.',
        icon: Utensils,
        chips: ['Plano alimentar', 'Macros', 'Jejum', 'Lista de compras'],
        accentClass: 'from-amber-400/20 via-amber-300/9 to-transparent',
      },
      {
        id: 'passos',
        tab: 'passos',
        title: 'Passos e mapa ao vivo',
        subtitle: 'Rastreio no celular',
        description:
          'Usa sensores do dispositivo para passos, rota, distancia, desafios diarios e analise semanal.',
        icon: Footprints,
        chips: ['Sensor nativo', 'Mapa ao vivo', 'Desafios', 'Grafico semanal'],
        accentClass: 'from-violet-400/20 via-violet-400/8 to-transparent',
      },
      {
        id: 'xp',
        tab: 'xp',
        title: 'Progresso (XP)',
        subtitle: 'Evolucao visual e metas',
        description:
          'Mostra nivel, XP fisico e mental, missoes, streak, roadmap e consolidacao de desempenho geral.',
        icon: Trophy,
        chips: ['Niveis', 'Missoes', 'XP fisico/mental', 'Roadmap'],
        accentClass: 'from-fuchsia-400/20 via-fuchsia-400/8 to-transparent',
      },
      {
        id: 'sono',
        tab: 'sono',
        title: 'Balanco de sono',
        subtitle: 'Recuperacao monitorada',
        description:
          'Registra horas e qualidade, calcula score de sono e traz protocolo noturno para melhorar recuperacao.',
        icon: Moon,
        chips: ['Horas e qualidade', 'Score', 'Saldo semanal', 'Protocolo noturno'],
        accentClass: 'from-sky-400/20 via-sky-300/8 to-transparent',
      },
    ],
  },
  {
    id: 'tools',
    eyebrow: 'Conta e Personalizacao',
    title: 'Controle total de identidade, aparencia e suporte',
    icon: Settings,
    cards: [
      {
        id: 'perfil',
        tab: 'perfil',
        title: 'Meu perfil',
        subtitle: 'Dados, foto e badges',
        description:
          'Permite editar dados corporais, preferencias, foto e acompanhar os 15 badges desbloqueaveis por missao.',
        icon: User,
        chips: ['Foto e dados', 'Preferencias', '15 badges', 'Metas pessoais'],
        accentClass: 'from-rose-400/20 via-rose-400/8 to-transparent',
      },
      {
        id: 'compartilhar',
        tab: 'compartilhar',
        title: 'Compartilhar resultados',
        subtitle: 'Cards para redes sociais',
        description:
          'Gera cards em Story e Feed com tema do app, estatisticas reais e mensagem personalizada para download.',
        icon: Share2,
        chips: ['Story 9:16', 'Feed 1:1', 'Temas', 'Download'],
        accentClass: 'from-[#3A86FF]/20 via-[#2EC4B6]/10 to-transparent',
      },
      {
        id: 'customizacao',
        tab: 'customizacao',
        title: 'Temas e atmosfera',
        subtitle: 'Visual totalmente customizavel',
        description:
          'Entrega catalogo de temas, filtros por estilo, opacidade de fundo e nivel de glass blur.',
        icon: Palette,
        chips: ['Catalogo de temas', 'Filtros', 'Opacidade', 'Glass blur'],
        accentClass: 'from-teal-400/20 via-teal-300/9 to-transparent',
      },
      {
        id: 'config',
        tab: 'config',
        title: 'Configuracoes e conta',
        subtitle: 'Seguranca, notificacoes e atualizacao',
        description:
          'Concentra preferencias gerais, notificacoes, canal beta, acoes de conta e controles de seguranca.',
        icon: Shield,
        chips: ['Notificacoes', 'Canal beta', 'Conta', 'Privacidade'],
        accentClass: 'from-slate-400/18 via-slate-300/8 to-transparent',
      },
      {
        id: 'ajuda',
        tab: 'ajuda',
        title: 'Ajuda e privacidade',
        subtitle: 'Suporte e transparencia',
        description:
          'Reune FAQ, orientacoes de suporte e politicas de privacidade para uso seguro da plataforma.',
        icon: MessageCircle,
        chips: ['FAQ', 'Suporte', 'Privacidade', 'Transparencia'],
        accentClass: 'from-lime-400/20 via-lime-300/8 to-transparent',
      },
      {
        id: 'changelog',
        tab: 'changelog',
        title: 'Notas de atualizacao',
        subtitle: 'Historico da evolucao do produto',
        description:
          'Exibe releases, agrupamento por datas e tudo que foi entregue nas versoes recentes.',
        icon: FileText,
        chips: ['Historico', 'Versoes', 'Datas', 'Releases'],
        accentClass: 'from-orange-400/20 via-orange-300/8 to-transparent',
      },
    ],
  },
];

const SPECIAL_SHORTCUTS: Array<{
  id: string;
  tab: TabId;
  title: string;
  description: string;
  icon: React.ElementType;
}> = [
  {
    id: 'diario',
    tab: 'diario',
    title: 'Diario emocional',
    description: 'Registre humor, energia, tags e reflexoes pessoais com ganho de XP.',
    icon: BookOpen,
  },
  {
    id: 'meditacao',
    tab: 'meditacao',
    title: 'Meditacao guiada',
    description: 'Sessoes de foco, alivio de ansiedade e preparacao para sono profundo.',
    icon: Wind,
  },
  {
    id: 'sono',
    tab: 'sono',
    title: 'Rotina de sono',
    description: 'Painel de qualidade de sono com score, tendencia e recomendacoes.',
    icon: Clock3,
  },
];

function getMissionProgress(state: ReturnType<typeof useAppContext>['state'], missionId: string): number {
  if (missionId === 'w1') {
    return Object.values(state.days || {}).filter((day: any) => day?.completed).length;
  }
  if (missionId === 'w2') {
    return Object.values(state.days || {}).filter((day: any) => Number(day?.mood || 0) > 0).length;
  }
  if (missionId === 'w3') {
    return Object.keys(state.diary || {}).length;
  }
  if (missionId === 'w4') {
    return Object.values(state.days || {}).filter((day: any) => Boolean(day?.tasks?.[4])).length;
  }
  if (missionId === 'w5') {
    return Object.values(state.dailyCheckins || {}).reduce((maxSteps: number, checkin: any) => {
      const steps = Number(checkin?.steps || 0);
      return Math.max(maxSteps, steps);
    }, 0);
  }
  return 0;
}

export function Sobre({ setActiveTab }: { setActiveTab: (id: string) => void }) {
  const { state } = useAppContext();

  const daysCompleted = useMemo(
    () => (Object.values(state.days || {}) as DayData[]).filter((day) => day?.completed).length,
    [state.days],
  );

  const streak = useMemo(() => {
    const today = new Date();
    const startDate = new Date(`${state.startDate}T00:00:00`);
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const diff = Math.abs(today.getTime() - startDate.getTime());
    const currentDay = Math.min(daysInMonth, Math.floor(diff / 86400000) + 1);

    let value = 0;
    for (let d = currentDay; d >= 1; d -= 1) {
      if (state.days?.[String(d)]?.completed) value += 1;
      else break;
    }
    return value;
  }, [state.days, state.startDate]);

  const diaryEntries = useMemo(() => Object.keys(state.diary || {}).length, [state.diary]);

  const workoutSessions = useMemo(() => state.workoutHistory?.length || 0, [state.workoutHistory]);

  const customSeries = useMemo(
    () => Object.values(state.customWorkouts || {}).reduce((sum, list: any) => sum + (list?.length || 0), 0),
    [state.customWorkouts],
  );

  const unlockedBadges = useMemo(() => {
    return BADGES.filter((badge) => {
      const progress = getMissionProgress(state, badge.missionId);
      const missionTarget = MISSIONS.find((mission) => mission.id === badge.missionId)?.target ?? badge.unlockAt;
      return progress >= Math.min(badge.unlockAt, missionTarget);
    }).length;
  }, [state]);

  const allCardsCount = FEATURE_GROUPS.reduce((sum, group) => sum + group.cards.length, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="mx-auto flex w-full max-w-[1160px] flex-col gap-5 pb-[calc(7rem+env(safe-area-inset-bottom))]"
    >
      <section className={cn(glassCardClass, 'relative overflow-hidden rounded-[34px] px-5 py-6 sm:px-7 sm:py-7')}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(58,134,255,0.24),transparent_34%),radial-gradient(circle_at_bottom_left,rgba(46,196,182,0.18),transparent_32%)]" />
        <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#3A86FF]/14 blur-3xl" />
        <div className="absolute -left-8 bottom-0 h-28 w-28 rounded-full bg-[#2EC4B6]/14 blur-3xl" />

        <div className="relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#3A86FF]/25 bg-[#3A86FF]/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-[#3A86FF]">
            <Sparkles size={12} />
            Ecossistema FlexoraMind
          </div>

          <div className="max-w-3xl space-y-2">
            <h1 className="font-serif text-[2rem] font-black leading-[0.95] tracking-[-0.03em] text-dk dark:text-white sm:text-[2.45rem]">
              O que e o FlexoraMind hoje
            </h1>
            <p className="text-sm leading-relaxed text-gr dark:text-white/62 sm:text-[15px]">
              Um app unico para executar rotina, saude, mente, treino, nutricao e evolucao com feedback diario real.
              Esta pagina mostra todas as funcionalidades ativas da aplicacao em um mapa completo.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'Modulos mapeados', value: allCardsCount, icon: LayoutGrid },
              { label: 'Dias concluidos', value: daysCompleted, icon: CheckSquare },
              { label: 'Streak atual', value: streak, icon: Flame },
              { label: 'Entradas diario', value: diaryEntries, icon: BookOpen },
              { label: 'Treinos logados', value: workoutSessions, icon: Dumbbell },
              { label: 'Badges liberados', value: `${unlockedBadges}/${BADGES.length}`, icon: Trophy },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-[22px] border border-black/6 bg-black/4 px-3 py-3 dark:border-white/10 dark:bg-white/4"
                >
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.14em] text-gr dark:text-white/48">
                    <Icon size={12} className="text-[#3A86FF]" />
                    {item.label}
                  </div>
                  <div className="mt-2 text-lg font-black leading-none text-dk dark:text-white">{item.value}</div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="inline-flex items-center justify-center gap-2 rounded-[22px] bg-gradient-to-r from-[#2EC4B6] to-[#3A86FF] px-5 py-3.5 text-[11px] font-black uppercase tracking-[0.16em] text-white shadow-[0_16px_32px_rgba(58,134,255,0.22)] transition hover:opacity-95"
            >
              Abrir inicio
              <ArrowRight size={15} />
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('checklist')}
              className="inline-flex items-center justify-center gap-2 rounded-[22px] border border-black/8 bg-black/4 px-5 py-3.5 text-[11px] font-black uppercase tracking-[0.16em] text-dk transition hover:border-[#3A86FF]/28 hover:bg-[#3A86FF]/6 dark:border-white/10 dark:bg-white/4 dark:text-white"
            >
              Ir para rotina
              <CheckSquare size={15} />
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('xp')}
              className="inline-flex items-center justify-center gap-2 rounded-[22px] border border-black/8 bg-black/4 px-5 py-3.5 text-[11px] font-black uppercase tracking-[0.16em] text-dk transition hover:border-[#3A86FF]/28 hover:bg-[#3A86FF]/6 dark:border-white/10 dark:bg-white/4 dark:text-white"
            >
              Ver progresso
              <Trophy size={15} />
            </button>
          </div>
        </div>
      </section>

      {FEATURE_GROUPS.map((group) => {
        const GroupIcon = group.icon;
        return (
          <section key={group.id} className="space-y-3">
            <div className="px-1">
              <div className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#3A86FF]">
                <GroupIcon size={12} />
                {group.eyebrow}
              </div>
              <h2 className="mt-2 font-serif text-2xl font-black tracking-tight text-dk dark:text-white">{group.title}</h2>
            </div>

            <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
              {group.cards.map((card, index) => {
                const Icon = card.icon;
                return (
                  <motion.button
                    key={card.id}
                    type="button"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03, duration: 0.22 }}
                    onClick={() => setActiveTab(card.tab)}
                    className={cn(
                      glassCardClass,
                      'group relative w-full overflow-hidden rounded-[28px] p-5 text-left transition-all hover:-translate-y-0.5 hover:border-[#3A86FF]/25',
                    )}
                  >
                    <div className={cn('absolute inset-0 bg-gradient-to-br', card.accentClass)} />

                    <div className="relative z-10 flex h-full flex-col gap-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[16px] border border-[#3A86FF]/25 bg-[#3A86FF]/10 text-[#3A86FF]">
                            <Icon size={20} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gr dark:text-white/45">{card.subtitle}</p>
                            <h3 className="mt-1 text-[20px] font-black leading-tight text-dk dark:text-white">{card.title}</h3>
                          </div>
                        </div>
                        <ChevronRight size={16} className="mt-0.5 shrink-0 text-gr transition-transform group-hover:translate-x-0.5 dark:text-white/55" />
                      </div>

                      <p className="text-sm leading-relaxed text-gr dark:text-white/62">{card.description}</p>

                      <div className="flex flex-wrap gap-2">
                        {card.chips.map((chip) => (
                          <span
                            key={chip}
                            className="rounded-full border border-[#3A86FF]/20 bg-[#3A86FF]/10 px-2.5 py-1 text-[11px] font-bold text-[#3A86FF]"
                          >
                            {chip}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </section>
        );
      })}

      <section className={cn(glassCardClass, 'rounded-[32px] p-5 sm:p-6')}>
        <div className="flex flex-col gap-2">
          <div className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#3A86FF]">
            <Target size={12} />
            Atalhos especializados
          </div>
          <h2 className="font-serif text-2xl font-black tracking-tight text-dk dark:text-white">
            Acessos diretos para Diario, Meditacao e Sono
          </h2>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {SPECIAL_SHORTCUTS.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04, duration: 0.2 }}
                onClick={() => setActiveTab(item.tab)}
                className="group rounded-[24px] border border-black/7 bg-black/4 p-4 text-left transition-all hover:border-[#3A86FF]/25 hover:bg-[#3A86FF]/6 dark:border-white/10 dark:bg-white/4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-[14px] border border-[#3A86FF]/25 bg-[#3A86FF]/10 text-[#3A86FF]">
                    <Icon size={18} />
                  </div>
                  <ChevronRight size={15} className="text-gr transition-transform group-hover:translate-x-0.5 dark:text-white/55" />
                </div>
                <h3 className="mt-3 text-base font-black text-dk dark:text-white">{item.title}</h3>
                <p className="mt-1 text-[13px] leading-relaxed text-gr dark:text-white/62">{item.description}</p>
              </motion.button>
            );
          })}
        </div>
      </section>

      <section className={cn(glassCardClass, 'rounded-[32px] p-5 sm:p-6')}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-[1.25fr_0.75fr] md:items-center">
          <div>
            <div className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#2EC4B6]">
              <Bell size={12} />
              Fluxo recomendado
            </div>
            <h2 className="mt-2 font-serif text-2xl font-black tracking-tight text-dk dark:text-white">
              Comece no Inicio, execute a Rotina e feche no Progresso
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-gr dark:text-white/62">
              O ciclo mais eficiente no FlexoraMind e: planejar no Inicio, executar na Rotina, registrar nos modulos e revisar tudo no XP.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="inline-flex items-center justify-center gap-2 rounded-[20px] bg-gradient-to-r from-[#3A86FF] to-[#2EC4B6] px-4 py-3 text-[11px] font-black uppercase tracking-[0.16em] text-white transition hover:opacity-95"
            >
              Etapa 1: Inicio
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('checklist')}
              className="inline-flex items-center justify-center gap-2 rounded-[20px] border border-black/8 bg-black/4 px-4 py-3 text-[11px] font-black uppercase tracking-[0.16em] text-dk transition hover:border-[#3A86FF]/25 hover:bg-[#3A86FF]/6 dark:border-white/10 dark:bg-white/4 dark:text-white"
            >
              Etapa 2: Rotina
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('xp')}
              className="inline-flex items-center justify-center gap-2 rounded-[20px] border border-black/8 bg-black/4 px-4 py-3 text-[11px] font-black uppercase tracking-[0.16em] text-dk transition hover:border-[#3A86FF]/25 hover:bg-[#3A86FF]/6 dark:border-white/10 dark:bg-white/4 dark:text-white"
            >
              Etapa 3: Progresso
            </button>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
