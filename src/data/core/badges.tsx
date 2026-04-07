import type { ReactNode } from 'react';

export type BadgeDefinition = {
  id: string;
  name: string;
  desc: string;
  icon: (color: string) => ReactNode;
};

export const BADGES: BadgeDefinition[] = [
  {
    id: 'early_bird',
    name: 'Atleta do Amanhecer',
    desc: 'Sua marca de quem acorda antes do sol para treinar. (Antes das 7h)',
    icon: (color: string) => (
      <svg viewBox="0 0 24 24" fill="none" className="w-full h-full" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
        <circle cx="12" cy="12" r="4" />
      </svg>
    ),
  },
  {
    id: 'water_king',
    name: 'Mestre da Hidratacao',
    desc: 'Exibe seu compromisso em bater a meta diaria de agua e vitalidade.',
    icon: (color: string) => (
      <svg viewBox="0 0 24 24" fill="none" className="w-full h-full" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" />
      </svg>
    ),
  },
  {
    id: 'zen_master',
    name: 'Mente Blindada',
    desc: 'Simboliza sua paz interior e foco em meditacoes e calma continua.',
    icon: (color: string) => (
      <svg viewBox="0 0 24 24" fill="none" className="w-full h-full" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2a10 10 0 0 1 0 20M12 2a10 10 0 0 0 0 20M12 7v10M7 12h10" />
      </svg>
    ),
  },
  {
    id: 'iron_will',
    name: 'Disciplina de Ferro',
    desc: 'Mostra para todos a sua sequencia inabalavel de dias seguidos de treino.',
    icon: (color: string) => (
      <svg viewBox="0 0 24 24" fill="none" className="w-full h-full" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 7h12M6 17h12M2 12h4M18 12h4M10 7v10" />
        <rect x="2" y="7" width="4" height="10" rx="1" />
        <rect x="18" y="7" width="4" height="10" rx="1" />
      </svg>
    ),
  },
  {
    id: 'power_lifter',
    name: 'Forca Bruta',
    desc: 'Representa sua evolucao constante e superacao de cargas maximas.',
    icon: (color: string) => (
      <svg viewBox="0 0 24 24" fill="none" className="w-full h-full" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 2 7 14h5l-1 8 6-12h-5l1-8Z" />
      </svg>
    ),
  },
  {
    id: 'yoga_flow',
    name: 'Fluidez & Paz',
    desc: 'Selo de maestria em flexibilidade, equilibrio e controle corporal total.',
    icon: (color: string) => (
      <svg viewBox="0 0 24 24" fill="none" className="w-full h-full" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22c5.52 0 10-4.48 10-10S17.52 2 12 2 2 6.48 2 12s4.48 10 10 10Z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
  {
    id: 'tita_forca',
    name: 'Tita da Forca',
    desc: 'Sua marca de levantador de peso. Mostra sua incrivel dedicacao com pesos pesados.',
    icon: (color: string) => (
      <svg viewBox="0 0 24 24" fill="none" className="w-full h-full" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6.5 10A3.5 3.5 0 1 0 10 6.5h4a3.5 3.5 0 1 0 3.5 3.5v7A3.5 3.5 0 1 0 14 20.5h-4a3.5 3.5 0 1 0-3.5-3.5v-7z" />
        <line x1="10" y1="10" x2="14" y2="10" />
        <line x1="12" y1="10" x2="12" y2="17" />
      </svg>
    ),
  },
  {
    id: 'nomade_deserto',
    name: 'Nomade do Deserto',
    desc: 'Marcador de sua persistencia caminhando passos diarios ininterruptos no aplicativo.',
    icon: (color: string) => (
      <svg viewBox="0 0 24 24" fill="none" className="w-full h-full" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 16v-2.5C4 11 6 9 8.5 9t4.5 2t4.5-2T20 13.5V16" />
        <path d="M8.5 17c-2.5 0-4.5-2-4.5-4.5" />
        <path d="M15.5 17c2.5 0 4.5-2 4.5-4.5" />
        <circle cx="12" cy="5" r="2" />
      </svg>
    ),
  },
  {
    id: 'fenix_treino',
    name: 'Fenix de Treino',
    desc: 'Simboliza seu renascimento. Voce voltou a treinar com tudo depois de uma longa pausa!',
    icon: (color: string) => (
      <svg viewBox="0 0 24 24" fill="none" className="w-full h-full" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
        <path d="M12 8v4" />
        <path d="M12 16h.01" />
        <path d="M10 11l4-4" />
        <path d="M14 11l-4-4" />
      </svg>
    ),
  },
  {
    id: 'cerebro_ativo',
    name: 'Cerebro Ativo',
    desc: 'Recompensa por focar em saude mental, meditacoes e rotinas de alivio do estresse.',
    icon: (color: string) => (
      <svg viewBox="0 0 24 24" fill="none" className="w-full h-full" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9.5 2A2.5 2.5 0 0 0 7 4.5v.17C4.66 5.3 3 7.45 3 10c0 3.87 3.13 7 7 7h4c3.87 0 7-3.13 7-7 0-2.55-1.66-4.7-4-5.33V4.5A2.5 2.5 0 0 0 14.5 2h-5z" />
        <path d="M12 17v4" />
        <path d="M8 21h8" />
      </svg>
    ),
  },
  {
    id: 'chef_fit',
    name: 'Chef Fit',
    desc: 'Para quem atingiu consistencia maxima em seguir uma nutricao perfeitamente balanceada.',
    icon: (color: string) => (
      <svg viewBox="0 0 24 24" fill="none" className="w-full h-full" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z" />
        <line x1="6" y1="17" x2="18" y2="17" />
      </svg>
    ),
  },
];
