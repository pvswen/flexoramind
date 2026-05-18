import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { pageTransition } from '../lib/motion';
import { cn, glassCardClass } from '../lib/utils';
import { useAppContext, DayData } from '../context/AppContext';
import { BADGES } from '../data/core/badges';
import { MISSIONS } from '../constants';
import { PwaInstallButton } from '../components/PwaInstallPrompt';
import { PlanComparison } from '../billing/PlanComparison';
import { Dumbbell, Utensils, Moon, Brain, Book, Wind, Share2, Palette, CheckSquare, Zap, Star, Heart, Footprints, Calendar, Crown, ShieldCheck } from 'lucide-react';

// ─── Inline SVG Icons ─────────────────────────────────────────────────────────

const IcoDumbbell = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" className={className}>
    <rect x="2" y="9" width="4" height="6" rx="1.5"/><rect x="18" y="9" width="4" height="6" rx="1.5"/>
    <rect x="5" y="11" width="14" height="2" rx="1"/>
    <rect x="1" y="10.5" width="3" height="3" rx="1"/>
    <rect x="20" y="10.5" width="3" height="3" rx="1"/>
  </svg>
);
const IcoChecklist = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" className={className}>
    <rect x="4" y="3" width="16" height="18" rx="3"/>
    <path d="M8 8l2 2 4-4"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>
  </svg>
);
const IcoBrain = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" className={className}>
    <path d="M12 5a7 7 0 0 0-7 7v1l-1 2 1 1v1a7 7 0 0 0 14 0v-1l1-1-1-2v-1a7 7 0 0 0-7-7z"/>
    <line x1="12" y1="9" x2="12" y2="15" opacity=".4"/>
    <path d="M9 11q1.5 2 3 0t3 0" opacity=".4"/>
  </svg>
);
const IcoMoon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" className={className}>
    <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z"/>
  </svg>
);
const IcoUtensils = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" className={className}>
    <path d="M3 3v7a5 5 0 0 0 10 0V3"/><line x1="8" y1="3" x2="8" y2="21"/>
    <path d="M16 3c0 0 3 2 3 6s-3 6-3 6v6"/>
  </svg>
);
const IcoTrophy = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" className={className}>
    <path d="M7 4h10v8a5 5 0 0 1-10 0V4z"/>
    <path d="M7 7H3a3 3 0 0 0 3 3M17 7h4a3 3 0 0 1-3 3"/>
    <line x1="12" y1="17" x2="12" y2="21"/><line x1="8" y1="21" x2="16" y2="21"/>
  </svg>
);
const IcoCalendar = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" className={className}>
    <rect x="3" y="4" width="18" height="18" rx="3"/>
    <line x1="3" y1="9" x2="21" y2="9"/>
    <line x1="8" y1="2" x2="8" y2="6"/><line x1="16" y1="2" x2="16" y2="6"/>
    <rect x="7" y="13" width="3" height="3" rx="1"/><rect x="14" y="13" width="3" height="3" rx="1"/>
  </svg>
);
const IcoHeart = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" className={className}>
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/>
  </svg>
);
const IcoShare = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" className={className}>
    <circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/>
    <line x1="8.5" y1="11" x2="15.5" y2="6.5"/><line x1="8.5" y1="13" x2="15.5" y2="17.5"/>
  </svg>
);
const IcoPalette = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" className={className}>
    <path d="M12 2a10 10 0 1 0 7 17.24A4 4 0 0 1 15 16a4 4 0 0 1 4-4h2.34A10 10 0 0 0 12 2z"/>
    <circle cx="8" cy="10" r="1.2" fill="currentColor"/><circle cx="12" cy="7" r="1.2" fill="currentColor"/>
    <circle cx="16" cy="10" r="1.2" fill="currentColor"/>
  </svg>
);
const IcoUser = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" className={className}>
    <circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.418 3.582-8 8-8s8 3.582 8 8"/>
  </svg>
);
const IcoShield = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" className={className}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    <path d="M9 12l2 2 4-4" opacity=".6"/>
  </svg>
);
const IcoFootsteps = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" className={className}>
    <path d="M8 3c0 2-1 4-1 6s1 4 3 4 3-2 3-4-1-4-1-6"/>
    <path d="M16 11c0 2-1 4-1 6s1 4 3 4 3-2 3-4-1-4-1-6"/>
    <path d="M7 13c-2 1-3 3-3 5s1 3 3 3h4a3 3 0 0 0 0-6"/>
    <path d="M15 16l2 5"/>
  </svg>
);
const IcoBook = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" className={className}>
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
    <line x1="9" y1="8" x2="15" y2="8"/><line x1="9" y1="12" x2="13" y2="12"/>
  </svg>
);
const IcoWind = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" className={className}>
    <path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/>
    <path d="M9.6 4.6A2 2 0 1 1 11 8H2"/>
    <path d="M12.6 19.4A2 2 0 1 0 14 16H2"/>
  </svg>
);
const IcoZap = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" className={className}>
    <path d="M13 2 4.09 12.56A1 1 0 0 0 5 14h7l-1 8 8.91-10.56A1 1 0 0 0 19 10h-7l1-8z"/>
  </svg>
);
const IcoArrow = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" className={className}>
    <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
  </svg>
);
const IcoStar = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" className={className}>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
);

// ─── Types ────────────────────────────────────────────────────────────────────

type TabId =
  | 'dashboard' | 'checklist' | 'saude' | 'treinos' | 'refeicoes'
  | 'mental' | 'diario' | 'meditacao' | 'sono' | 'calendario'
  | 'passos' | 'xp' | 'perfil' | 'compartilhar' | 'customizacao'
  | 'config' | 'ajuda' | 'changelog';

type FeatureItem = {
  id: string;
  tab: TabId;
  label: string;
  desc: string;
  Icon: React.FC<{ className?: string }>;
  accent: string;
  chips: string[];
  plan: 'free' | 'pro' | 'both';
};

type FeatureSection = {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  gradientFrom: string;
  gradientTo: string;
  items: FeatureItem[];
};

// ─── Data ─────────────────────────────────────────────────────────────────────

const SECTIONS: FeatureSection[] = [
  {
    id: 'corpo',
    eyebrow: 'Corpo & Evolução',
    title: 'Tudo para transformar seu físico',
    subtitle: 'Treinos, alimentação, passos, hidratação e suplementação — em ciclo contínuo.',
    gradientFrom: '#2EC4B6',
    gradientTo: '#3A86FF',
    items: [
      {
        id: 'treinos', tab: 'treinos',
        label: 'Treinos completos',
        desc: 'Academia, casa ou personalizado. Tracker com timer, histórico de sessões e desafios progressivos.',
        Icon: Dumbbell,
        accent: 'text-[#2EC4B6] bg-[#2EC4B6]/10 border-[#2EC4B6]/20',
        chips: ['Casa & Academia', 'Timer integrado', 'Séries customizadas', 'Histórico'],
        plan: 'both',
      },
      {
        id: 'refeicoes', tab: 'refeicoes',
        label: 'Nutrição e jejum',
        desc: 'Plano semanal com macros, jejum intermitente, lista de compras e refeições customizadas.',
        Icon: Utensils,
        accent: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
        chips: ['Plano alimentar', 'Macros', 'Jejum', 'Lista de compras'],
        plan: 'both',
      },
      {
        id: 'saude', tab: 'saude',
        label: 'Saúde & Métricas',
        desc: 'Registro diário, peso, hidratação, suplementos com lembretes e dicas práticas de bem-estar.',
        Icon: Heart,
        accent: 'text-rose-500 bg-rose-500/10 border-rose-500/20',
        chips: ['Registro', 'Peso e IMC', 'Hidratação', 'Suplementos'],
        plan: 'both',
      },
      {
        id: 'passos', tab: 'passos',
        label: 'Passos e mapa ao vivo',
        desc: 'Sensor nativo do celular para passos, rota GPS, distância, desafios diários e análise semanal.',
        Icon: Footprints,
        accent: 'text-violet-500 bg-violet-500/10 border-violet-500/20',
        chips: ['Sensor nativo', 'GPS ao vivo', 'Desafios', 'Gráfico semanal'],
        plan: 'free',
      },
    ],
  },
  {
    id: 'mente',
    eyebrow: 'Mente & Rotina',
    title: 'Cuide de quem executa',
    subtitle: 'Hábitos, saúde emocional, sono e foco — para que o corpo encontre a mente pronta.',
    gradientFrom: '#7C63E8',
    gradientTo: '#3A86FF',
    items: [
      {
        id: 'checklist', tab: 'checklist',
        label: 'Rotina com modo foco',
        desc: 'Hábitos organizados em módulos, pomodoro integrado e XP a cada tarefa concluída do dia.',
        Icon: CheckSquare,
        accent: 'text-[#3A86FF] bg-[#3A86FF]/10 border-[#3A86FF]/20',
        chips: ['Módulos diários', 'Pomodoro', 'XP por tarefa', 'Sequência'],
        plan: 'free',
      },
      {
        id: 'mental', tab: 'mental',
        label: 'Saúde mental completa',
        desc: 'Desapego guiado, scan corporal, pensamentos positivos, reflexão e ferramentas de autorregulação.',
        Icon: Brain,
        accent: 'text-[#7C63E8] bg-[#7C63E8]/10 border-[#7C63E8]/20',
        chips: ['Desapego', 'Scan corporal', 'Respiração', 'Reflexão'],
        plan: 'free',
      },
      {
        id: 'diario', tab: 'diario',
        label: 'Diário emocional',
        desc: 'Registre humor, energia, tags e reflexões pessoais. Ganhe XP mental por cada entrada.',
        Icon: Book,
        accent: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20',
        chips: ['Humor & energia', 'Tags', 'XP mental', 'Revisão semanal'],
        plan: 'free',
      },
      {
        id: 'meditacao', tab: 'meditacao',
        label: 'Meditação guiada',
        desc: 'Sessões de foco, alívio de ansiedade, exercícios de respiração e preparação para sono profundo.',
        Icon: Wind,
        accent: 'text-sky-500 bg-sky-500/10 border-sky-500/20',
        chips: ['Foco', 'Anti-ansiedade', 'Respiração', 'Sono'],
        plan: 'free',
      },
      {
        id: 'sono', tab: 'sono',
        label: 'Sono',
        desc: 'Registre horas e qualidade, acompanhe seu score semanal e siga o protocolo noturno guiado.',
        Icon: Moon,
        accent: 'text-slate-400 bg-slate-400/10 border-slate-400/20',
        chips: ['Horas & qualidade', 'Score', 'Saldo semanal', 'Protocolo'],
        plan: 'both',
      },
      {
        id: 'calendario', tab: 'calendario',
        label: 'Agenda e lembretes',
        desc: 'Calendário de progresso, lembretes recorrentes de suplementos e hábitos e histórico completo.',
        Icon: Calendar,
        accent: 'text-teal-500 bg-teal-500/10 border-teal-500/20',
        chips: ['Calendário', 'Lembretes', 'Histórico', 'Resumo semanal'],
        plan: 'both',
      },
    ],
  },
  {
    id: 'conta',
    eyebrow: 'Progresso & Identidade',
    title: 'Seu app, do seu jeito',
    subtitle: 'XP, badges, temas exclusivos, cards para redes sociais e configurações avançadas.',
    gradientFrom: '#f59e0b',
    gradientTo: '#ec4899',
    items: [
      {
        id: 'xp', tab: 'xp',
        label: 'Sistema de XP & Missões',
        desc: 'Evolua de nível, complete missões, desbloqueie badges e visualize seu roadmap de crescimento.',
        Icon: IcoTrophy,
        accent: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
        chips: ['Níveis & XP', 'Missões', 'Badges', 'Roadmap'],
        plan: 'free',
      },
      {
        id: 'compartilhar', tab: 'compartilhar',
        label: 'Compartilhe resultados',
        desc: 'Gere cards Story 9:16 e Feed 1:1 com seus stats reais, tema do app e mensagem personalizada.',
        Icon: IcoShare,
        accent: 'text-pink-500 bg-pink-500/10 border-pink-500/20',
        chips: ['Story 9:16', 'Feed 1:1', 'Temas', 'Download HD'],
        plan: 'both',
      },
      {
        id: 'customizacao', tab: 'customizacao',
        label: '+20 temas & atmosferas',
        desc: 'Bosque, Dreamcore, Katana, Orbit, Neon e muito mais. Glass blur, gradientes e fundos exclusivos.',
        Icon: IcoPalette,
        accent: 'text-fuchsia-500 bg-fuchsia-500/10 border-fuchsia-500/20',
        chips: ['20+ temas', 'Glass blur', 'Gradientes', 'Bg exclusivos'],
        plan: 'both',
      },
      {
        id: 'perfil', tab: 'perfil',
        label: 'Perfil & badges',
        desc: 'Edite dados corporais, foto e preferências. Colecione os 11 badges desbloqueáveis por missão.',
        Icon: IcoUser,
        accent: 'text-rose-400 bg-rose-400/10 border-rose-400/20',
        chips: ['Foto & dados', '11 badges', 'Metas pessoais', 'Preferências'],
        plan: 'free',
      },
      {
        id: 'config', tab: 'config',
        label: 'Configurações & conta',
        desc: 'Notificações, experiência web, animações adaptativas, segurança e controles avançados de conta.',
        Icon: IcoShield,
        accent: 'text-slate-400 bg-slate-400/10 border-slate-400/20',
        chips: ['Notificações', 'Web', 'Privacidade', 'Conta'],
        plan: 'free',
      },
    ],
  },
];

// ─── Flow Steps ───────────────────────────────────────────────────────────────

const FLOW = [
  { num: '01', tab: 'dashboard' as TabId, label: 'Início', desc: 'Veja seu resumo diário, pontos, hidratação e atalhos rápidos.', Icon: IcoZap, color: '#3A86FF' },
  { num: '02', tab: 'checklist' as TabId, label: 'Rotina', desc: 'Execute seu checklist modular e ative o modo foco.', Icon: IcoChecklist, color: '#2EC4B6' },
  { num: '03', tab: 'treinos' as TabId, label: 'Treinos', desc: 'Faça sua sessão com timer e registre no histórico.', Icon: IcoDumbbell, color: '#7C63E8' },
  { num: '04', tab: 'diario' as TabId, label: 'Diário', desc: 'Registre como você se sentiu e ganhe pontos de mente.', Icon: IcoBook, color: '#f59e0b' },
  { num: '05', tab: 'xp' as TabId, label: 'Progresso', desc: 'Revise seus pontos, missões concluídas e badges desbloqueados.', Icon: IcoTrophy, color: '#ec4899' },
];

const FREE_HIGHLIGHTS = [
  'Emergência, apoio imediato e respiração básica sempre gratuitos.',
  'Rotina diária, check-ins, diário, sono, pontos, badges e passos.',
  'Treinos base, refeições base e calendário simples para manter consistência.',
  'Limites iniciais para criar temas, treinos, refeições, lembretes e suplementos.',
];

const PRO_HIGHLIGHTS = [
  'Temas premium, templates avançados e cards sem marca do app.',
  'Criações sem limite definido para temas, treinos, refeições, lembretes e protocolos.',
  'Histórico expandido com relatórios de sono, humor, saúde, passos e treino.',
  'Exportações CSV/JSON para acompanhar progresso fora do app.',
];

// ─── MissionProgress helper ───────────────────────────────────────────────────

function getMissionProgress(state: ReturnType<typeof useAppContext>['state'], missionId: string): number {
  if (missionId === 'w1') return Object.values(state.days || {}).filter((d: any) => d?.completed).length;
  if (missionId === 'w2') return Object.values(state.days || {}).filter((d: any) => Number(d?.mood || 0) > 0).length;
  if (missionId === 'w3') return Object.keys(state.diary || {}).length;
  if (missionId === 'w4') return Object.values(state.days || {}).filter((d: any) => Boolean(d?.tasks?.[4])).length;
  if (missionId === 'w5') return Object.values(state.dailyCheckins || {}).reduce((max: number, c: any) => Math.max(max, Number(c?.steps || 0)), 0);
  return 0;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatPill({ label, value, Icon }: { label: string; value: string | number; Icon: React.FC<{ className?: string }> }) {
  return (
    <div className="flex flex-col items-center gap-1 px-4 py-3 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm min-w-[90px]">
      <Icon className="w-4 h-4 text-[#3A86FF]" />
      <span className="text-xl font-black text-white leading-none">{value}</span>
      <span className="text-[9px] font-bold uppercase tracking-wider text-white/50 text-center leading-tight">{label}</span>
    </div>
  );
}

function FeatureCard({ item, onClick }: { item: FeatureItem; onClick: () => void }) {
  const planLabel = item.plan === 'free' ? 'Free' : item.plan === 'pro' ? 'Pro' : 'Free + Pro';
  const PlanIcon = item.plan === 'free' ? ShieldCheck : Crown;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        glassCardClass,
        'group relative w-full text-left app-card-compact app-card overflow-hidden',
        'hover:-translate-y-0.5 hover:shadow-xl transition-all duration-200',
      )}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-gd/30 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <div className="flex items-start gap-4">
        <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border', item.accent)}>
          <item.Icon className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <h3 className="text-[15px] font-black text-dk dark:text-white leading-tight">{item.label}</h3>
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.12em]',
                item.plan === 'free'
                  ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300'
                  : 'border-gd/25 bg-gd/10 text-gd',
              )}
            >
              <PlanIcon size={10} />
              {planLabel}
            </span>
          </div>
          <p className="text-[12px] leading-relaxed text-gr dark:text-white/55">{item.desc}</p>
        </div>
        <IcoArrow className="w-4 h-4 shrink-0 text-gr dark:text-white/30 mt-0.5 group-hover:text-gd group-hover:translate-x-0.5 transition-all" />
      </div>

      {/* Chips */}
      <div className="flex flex-wrap gap-1.5 mt-3 pl-[60px]">
        {item.chips.map(chip => (
          <span key={chip} className={cn('rounded-full px-2 py-0.5 text-[10px] font-bold border', item.accent)}>
            {chip}
          </span>
        ))}
      </div>
    </motion.button>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function Sobre({ setActiveTab }: { setActiveTab: (id: string) => void }) {
  const { state } = useAppContext();

  const daysCompleted = useMemo(
    () => (Object.values(state.days || {}) as DayData[]).filter(d => d?.completed).length,
    [state.days],
  );
  const streak = useMemo(() => {
    const today = new Date();
    const start = new Date(`${state.startDate}T00:00:00`);
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const curr = Math.min(daysInMonth, Math.floor(Math.abs(today.getTime() - start.getTime()) / 86400000) + 1);
    let s = 0;
    for (let d = curr; d >= 1; d--) {
      if (state.days?.[String(d)]?.completed) s++;
      else break;
    }
    return s;
  }, [state.days, state.startDate]);

  const diaryEntries = useMemo(() => Object.keys(state.diary || {}).length, [state.diary]);
  const workoutSessions = useMemo(() => state.workoutHistory?.length || 0, [state.workoutHistory]);
  const unlockedBadges = useMemo(() => BADGES.filter(b => {
    const prog = getMissionProgress(state, b.missionId);
    const target = MISSIONS.find(m => m.id === b.missionId)?.target ?? b.unlockAt;
    return prog >= Math.min(b.unlockAt, target);
  }).length, [state]);

  const totalFeatures = useMemo(() => SECTIONS.reduce((acc, s) => acc + s.items.length, 0), []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={pageTransition}
      className="app-page-spacing app-page-stack"
    >
      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden app-card-xl">
        {/* Gradient background */}
        <div className="absolute inset-0 bg-linear-to-br from-[#0d1b3e] via-[#0d2a3a] to-[#081a1a]" />
        <div className="absolute inset-0 bg-linear-to-br from-gd/22 via-transparent to-gm/18" />
        {/* Grid overlay */}
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

        <div className="relative z-10 px-6 py-8 sm:px-8 sm:py-10 flex flex-col gap-5 items-center text-center">

          {/* Title */}
          <div className="max-w-2xl">
            <h1 className="font-serif text-[2.1rem] sm:text-[2.6rem] font-black leading-[0.93] tracking-[-0.03em] text-white">
              Um app para{' '}
              <span className="text-transparent bg-clip-text bg-linear-to-r from-[#2EC4B6] to-[#3A86FF]">
                corpo e mente
              </span>
              {' '}em sincronia.
            </h1>
            <p className="mt-3 text-[13px] sm:text-sm leading-relaxed text-white/60 max-w-xl mx-auto">
              FlexoraMind reúne {totalFeatures} módulos — treinos, nutrição, sono, mente, hábitos e gamificação —
              em um único app que aprende com você todos os dias.
            </p>
          </div>

          {/* Live stats */}
          <div className="flex flex-wrap gap-2 justify-center mt-2 max-w-[340px] sm:max-w-none">
            <StatPill label="Dias completos" value={daysCompleted} Icon={CheckSquare} />
            <StatPill label="Sequência atual" value={streak} Icon={Zap} />
            <StatPill label="Entradas diário" value={diaryEntries} Icon={Book} />
            <StatPill label="Treinos logados" value={workoutSessions} Icon={Dumbbell} />
            <StatPill label={`Badges (${BADGES.length} total)`} value={unlockedBadges} Icon={Star} />
          </div>

          {/* CTAs */}
          <div className="flex flex-wrap gap-2.5 justify-center mt-2">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="inline-flex items-center gap-2 rounded-[18px] bg-linear-to-r from-gm to-gd px-5 py-3 text-[11px] font-black uppercase tracking-[0.18em] text-white shadow-lg shadow-gd/25 hover:opacity-95 transition-all active:scale-95"
            >
              Abrir início <IcoArrow className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('checklist')}
              className="inline-flex items-center gap-2 rounded-[18px] border border-white/15 bg-white/8 px-5 py-3 text-[11px] font-black uppercase tracking-[0.18em] text-white hover:bg-white/12 transition-all active:scale-95"
            >
              Ir para rotina <IcoChecklist className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('xp')}
              className="inline-flex items-center gap-2 rounded-[18px] border border-white/15 bg-white/8 px-5 py-3 text-[11px] font-black uppercase tracking-[0.18em] text-white hover:bg-white/12 transition-all active:scale-95"
            >
              Ver progresso <IcoTrophy className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* ── FREE / PRO ───────────────────────────────────────────────────── */}
      <section className="space-y-4">
        <div className="px-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-gd/25 bg-gd/10 px-3 py-1 text-[9px] font-black uppercase tracking-[0.22em] text-gd">
            <Crown size={12} />
            Planos
          </div>
          <h2 className="mt-2 font-serif text-[1.45rem] font-black tracking-tight text-dk dark:text-white leading-tight">
            O essencial fica no Free. O Pro aprofunda sua evolução.
          </h2>
          <p className="mt-1 max-w-2xl text-[12px] leading-relaxed text-gr dark:text-white/55">
            FlexoraMind foi pensado para ser útil sem assinatura: segurança emocional, rotina, registros e progresso continuam acessíveis. O Pro libera escala, personalização, histórico expandido e relatórios.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div className={cn(glassCardClass, 'app-card-lg app-card-compact')}>
            <div className="mb-4 flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500">
                <ShieldCheck size={20} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-300">FlexoraMind Free</p>
                <h3 className="mt-1 text-lg font-black text-dk dark:text-white">Comece sem barreira</h3>
              </div>
            </div>
            <div className="space-y-2">
              {FREE_HIGHLIGHTS.map((item) => (
                <div key={item} className="flex items-start gap-2 rounded-2xl border border-emerald-500/15 bg-emerald-500/[0.06] px-3 py-2.5 text-xs font-bold leading-relaxed text-gr dark:text-white/58">
                  <ShieldCheck size={15} className="mt-0.5 shrink-0 text-emerald-500" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className={cn(glassCardClass, 'app-card-lg app-card-compact')}>
            <div className="mb-4 flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gd text-white shadow-lg shadow-gd/20">
                <Crown size={20} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gd">FlexoraMind Pro</p>
                <h3 className="mt-1 text-lg font-black text-dk dark:text-white">Evolua com profundidade</h3>
              </div>
            </div>
            <div className="space-y-2">
              {PRO_HIGHLIGHTS.map((item) => (
                <div key={item} className="flex items-start gap-2 rounded-2xl border border-gd/20 bg-gd/[0.07] px-3 py-2.5 text-xs font-bold leading-relaxed text-gr dark:text-white/58">
                  <Crown size={15} className="mt-0.5 shrink-0 text-gd" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="app-card-lg">
          <PlanComparison showCta={false} />
        </div>
      </section>

      {/* ── COMO USAR — FLOW ─────────────────────────────────────────────── */}
      <section className={cn(glassCardClass, 'app-card-lg app-card-default overflow-hidden')}>
        <div className="flex items-center gap-2 mb-5">
          <IcoZap className="w-3.5 h-3.5 text-gd" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gd">Fluxo recomendado</span>
        </div>
        <h2 className="font-serif text-xl sm:text-2xl font-black tracking-tight text-dk dark:text-white mb-1">
          5 passos para um dia perfeito
        </h2>
        <p className="text-[12px] text-gr dark:text-white/55 mb-5">
          Planejar → Executar → Registrar → Refletir → Revisar.
        </p>

        <div className="relative">
          {/* Connector line */}
          <div className="absolute left-5 top-5 bottom-5 w-[2px] bg-linear-to-b from-[#3A86FF] via-[#2EC4B6] to-[#ec4899] opacity-20 hidden sm:block" />

          <div className="flex flex-col gap-3">
            {FLOW.map((step, i) => (
              <motion.button
                key={step.num}
                type="button"
                onClick={() => setActiveTab(step.tab)}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ delay: i * 0.06, duration: 0.2 }}
                className="group flex items-center gap-4 p-3.5 rounded-[18px] border border-black/5 dark:border-white/6 bg-black/2 dark:bg-white/2 hover:border-[#3A86FF]/25 hover:bg-[#3A86FF]/4 transition-all text-left"
              >
                {/* Number badge */}
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] text-white text-[11px] font-black"
                  style={{ background: step.color }}
                >
                  {step.num}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-black text-dk dark:text-white">{step.label}</div>
                  <div className="text-[11px] text-gr dark:text-white/50 leading-relaxed mt-0.5">{step.desc}</div>
                </div>
                <IcoArrow className="w-4 h-4 text-gr dark:text-white/30 group-hover:text-gd group-hover:translate-x-0.5 transition-all shrink-0" />
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURE SECTIONS ─────────────────────────────────────────────── */}
      {SECTIONS.map((section) => (
        <section key={section.id} className="flex flex-col gap-4">
          {/* Section header */}
          <div className="px-1">
            <div
              className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[9px] font-black uppercase tracking-[0.22em] mb-2 border"
              style={{
                background: `linear-gradient(135deg, ${section.gradientFrom}18, ${section.gradientTo}10)`,
                borderColor: `${section.gradientFrom}30`,
                color: section.gradientFrom,
              }}
            >
              {section.eyebrow}
            </div>
            <h2 className="font-serif text-[1.45rem] font-black tracking-tight text-dk dark:text-white leading-tight">
              {section.title}
            </h2>
            <p className="text-[12px] text-gr dark:text-white/55 mt-1 leading-relaxed">{section.subtitle}</p>
          </div>

          {/* Grid of cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {section.items.map(item => (
              <FeatureCard
                key={item.id}
                item={item}
                onClick={() => setActiveTab(item.tab)}
              />
            ))}
          </div>
        </section>
      ))}

      {/* ── BADGES SHOWCASE ──────────────────────────────────────────────── */}
      <section className={cn(glassCardClass, 'rounded-[28px] p-5 sm:p-6')}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-amber-500 mb-1">
              <IcoStar className="w-3 h-3" />
              Conquistas
            </div>
            <h2 className="font-serif text-xl font-black tracking-tight text-dk dark:text-white">
              {BADGES.length} badges para desbloquear
            </h2>
            <p className="text-[11px] text-gr dark:text-white/50 mt-0.5">
              Você desbloqueou <strong className="text-amber-500">{unlockedBadges}</strong> de {BADGES.length} — continue evoluindo.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('perfil')}
            className="shrink-0 rounded-[14px] bg-amber-500/10 border border-amber-500/20 px-3 py-2 text-[10px] font-black uppercase tracking-[0.15em] text-amber-500 hover:bg-amber-500/20 transition-all"
          >
            Ver perfil
          </button>
        </div>

        {/* Progress bar */}
        <div className="mb-5">
          <div className="flex justify-between text-[10px] font-bold text-gr dark:text-white/40 mb-1.5">
            <span>Progresso de badges</span>
            <span>{Math.round((unlockedBadges / BADGES.length) * 100)}%</span>
          </div>
          <div className="h-2 bg-black/5 dark:bg-white/8 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: `${(unlockedBadges / BADGES.length) * 100}%` }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, ease: 'easeOut', delay: 0.2 }}
              className="h-full rounded-full bg-linear-to-r from-amber-400 to-amber-500"
            />
          </div>
        </div>

        {/* Badge icons grid */}
        <div className="grid grid-cols-6 sm:grid-cols-11 gap-2">
          {BADGES.map((badge, i) => {
            const prog = getMissionProgress(state, badge.missionId);
            const target = MISSIONS.find(m => m.id === badge.missionId)?.target ?? badge.unlockAt;
            const unlocked = prog >= Math.min(badge.unlockAt, target);
            return (
              <motion.div
                key={badge.id}
                initial={{ opacity: 0, scale: 0.6 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ delay: i * 0.04, duration: 0.2 }}
                title={badge.name}
                className={cn(
                  'aspect-square rounded-[12px] flex items-center justify-center border p-2 transition-all',
                  unlocked
                    ? 'border-amber-500/30 bg-amber-500/10'
                    : 'border-black/5 dark:border-white/6 bg-black/3 dark:bg-white/3 opacity-35 grayscale',
                )}
              >
                <div className={cn('w-full h-full', unlocked ? 'text-amber-500' : 'text-gr')}>
                  {badge.icon(unlocked ? '#f59e0b' : '#9ca3af')}
                </div>
              </motion.div>
            );
          })}
        </div>
        <p className="text-[10px] text-gr dark:text-white/30 text-center mt-3">
          Passe o dedo sobre cada badge para ver o nome
        </p>
      </section>

      {/* ── ACCESS SHORTCUTS ─────────────────────────────────────────────── */}
      <section className={cn(glassCardClass, 'rounded-[28px] p-5 sm:p-6')}>
        <div className="mb-4">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gm">Atalhos diretos</span>
          <h2 className="font-serif text-xl font-black tracking-tight text-dk dark:text-white mt-1">
            Acesse qualquer módulo agora
          </h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2.5">
          {[
            { tab: 'treinos' as TabId, label: 'Treinos', Icon: Dumbbell, color: '#2EC4B6' },
            { tab: 'refeicoes' as TabId, label: 'Nutrição', Icon: Utensils, color: '#f59e0b' },
            { tab: 'sono' as TabId, label: 'Sono', Icon: Moon, color: '#818cf8' },
            { tab: 'mental' as TabId, label: 'Mental', Icon: Brain, color: '#7C63E8' },
            { tab: 'diario' as TabId, label: 'Diário', Icon: Book, color: '#6366f1' },
            { tab: 'meditacao' as TabId, label: 'Meditação', Icon: Wind, color: '#38bdf8' },
            { tab: 'compartilhar' as TabId, label: 'Compartilhar', Icon: Share2, color: '#ec4899' },
            { tab: 'customizacao' as TabId, label: 'Temas', Icon: Palette, color: '#a855f7' },
          ].map(({ tab, label, Icon, color }) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className="group flex items-center gap-2.5 rounded-[16px] border border-black/6 dark:border-white/8 bg-black/3 dark:bg-white/3 px-3.5 py-3 text-left hover:border-[#3A86FF]/25 hover:bg-[#3A86FF]/5 transition-all"
            >
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px]"
                style={{ background: `${color}18`, border: `1px solid ${color}30`, color }}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-[12px] font-bold text-dk dark:text-white">{label}</span>
              <IcoArrow className="w-3 h-3 text-gr dark:text-white/25 ml-auto group-hover:translate-x-0.5 transition-transform" />
            </button>
          ))}
        </div>
      </section>

      {/* ── FOOTER CTA ───────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden app-card-lg">
        <div className="absolute inset-0 bg-linear-to-br from-[#0d1b3e] to-[#0d2a3a]" />
        <div className="absolute inset-0 bg-linear-to-br from-gd/12 via-transparent to-gm/10" />
        <div className="relative z-10 px-6 py-7 sm:px-8 text-center flex flex-col items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-[16px] bg-linear-to-br from-[#2EC4B6] to-[#3A86FF]">
            <IcoZap className="w-6 h-6 text-white" />
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-black text-white tracking-tight">
            Pronto para evoluir?
          </h2>
          <p className="text-[13px] text-white/55 max-w-sm leading-relaxed">
            Comece no Início, execute a Rotina e feche o dia revisando seu Progresso.
          </p>
          <div className="flex flex-wrap gap-2.5 justify-center">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="inline-flex items-center gap-2 rounded-[16px] bg-linear-to-r from-[#2EC4B6] to-[#3A86FF] px-6 py-3 text-[11px] font-black uppercase tracking-[0.18em] text-white shadow-[0_12px_28px_rgba(46,196,182,0.2)] hover:opacity-95 transition-all active:scale-95"
            >
              Ir para início <IcoArrow className="w-3.5 h-3.5" />
            </button>
            <PwaInstallButton tone="dark" label="Instalar app" />
            <button
              type="button"
              onClick={() => setActiveTab('changelog')}
              className="inline-flex items-center gap-2 rounded-[16px] border border-white/15 bg-white/8 px-5 py-3 text-[11px] font-black uppercase tracking-[0.18em] text-white hover:bg-white/12 transition-all active:scale-95"
            >
              Ver novidades
            </button>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
