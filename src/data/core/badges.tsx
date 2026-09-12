import React from 'react';

export type MissionBadgeId = 'w1' | 'w2' | 'w3' | 'w4' | 'w5';

export interface BadgeDefinition {
  id: string;
  name: string;
  desc: string;
  missionId: MissionBadgeId;
  unlockAt: number;
  tier: 1 | 2 | 3;
  unitLabel: string;
  icon: (color: string) => React.ReactNode;
}

const baseSvg = {
  viewBox: '0 0 24 24',
  fill: 'none',
  className: 'w-full h-full',
  strokeWidth: 1.9,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

const IconRitmoInicial = (color: string) => (
  <svg {...baseSvg} stroke={color}>
    <rect x="4" y="5" width="16" height="15" rx="3" />
    <path d="M8 3.5v3M16 3.5v3M4 9.5h16" />
    <path d="m8.4 14.3 2.2 2.2 5-5" />
  </svg>
);

const IconRitmoConstante = (color: string) => (
  <svg {...baseSvg} stroke={color}>
    <rect x="3.5" y="5" width="17" height="15" rx="3" />
    <path d="M7.5 3.5v3M16.5 3.5v3M3.5 9.5h17" />
    <path d="m7.7 13.8 1.6 1.7 2.8-2.8" />
    <path d="m13 15.7 1.2 1.2 2.1-2.1" />
    <path d="M11.8 11.2h.01M15.9 11.2h.01" />
  </svg>
);

const IconLendaRotina = (color: string) => (
  <svg {...baseSvg} stroke={color}>
    <rect x="3.5" y="5" width="17" height="15" rx="3" />
    <path d="M7.5 3.5v3M16.5 3.5v3M3.5 9.5h17" />
    <path d="M8.2 16.8h7.6" />
    <path d="M8.2 13.4 10 11.4l2 2.2 2-2.2 1.8 2" />
    <path d="M9.3 7.4 12 6l2.7 1.4-1 2.3h-3.4z" />
  </svg>
);

const IconRadarEmocional = (color: string) => (
  <svg {...baseSvg} stroke={color}>
    <circle cx="12" cy="12" r="7" />
    <path d="M12 5v2M19 12h-2M12 19v-2M5 12h2" />
    <path d="m9.2 12.8 1.4 1.5 3.8-3.8" />
  </svg>
);

const IconLeituraInterna = (color: string) => (
  <svg {...baseSvg} stroke={color}>
    <circle cx="12" cy="12" r="8" />
    <circle cx="12" cy="12" r="4.5" />
    <path d="M12 4v2M20 12h-2M12 20v-2M4 12h2" />
    <path d="M12 12.2h.01" />
  </svg>
);

const IconMestreAutoconhecimento = (color: string) => (
  <svg {...baseSvg} stroke={color}>
    <circle cx="12" cy="12" r="8" />
    <path d="M12 4.2v2M12 17.8v2M19.8 12h-2M6.2 12h-2" />
    <path d="m8.9 13 2.1 2.1 4.3-4.3" />
    <path d="M12 6.8 13 9l2.4.2-1.8 1.5.6 2.3L12 11.8 9.8 13l.6-2.3L8.6 9.2 11 9z" />
  </svg>
);

const IconPaginaAberta = (color: string) => (
  <svg {...baseSvg} stroke={color}>
    <path d="M4.5 6.5c2.5 0 4.1.4 5.5 1.5v10c-1.4-1-3-1.5-5.5-1.5z" />
    <path d="M19.5 6.5c-2.5 0-4.1.4-5.5 1.5v10c1.4-1 3-1.5 5.5-1.5z" />
    <path d="M10 9.2h4" />
    <path d="M12 8v10" />
  </svg>
);

const IconNarradorJornada = (color: string) => (
  <svg {...baseSvg} stroke={color}>
    <path d="M4 6.5h6.5c1.6 0 2.5.6 3.5 1.6V18c-1-1-1.9-1.6-3.5-1.6H4z" />
    <path d="M20 6.5h-6.5c-1.6 0-2.5.6-3.5 1.6V18c1-1 1.9-1.6 3.5-1.6H20z" />
    <path d="m15.2 8.5 1.9-1.6 1.2 1.3-1.8 1.8-.9.1z" />
    <path d="M14.8 10.2 16.6 12" />
  </svg>
);

const IconCronicasEvolucao = (color: string) => (
  <svg {...baseSvg} stroke={color}>
    <path d="M5 5.5h6.7c1.6 0 2.6.6 3.6 1.7V18c-1-1.1-2-1.7-3.6-1.7H5z" />
    <path d="M19 5.5h-3.5" />
    <path d="M15.5 8h3.5M15.5 10.5h3.5" />
    <path d="M8 9h4M8 12h4M8 15h2.8" />
    <path d="m15.8 15.2 1.3.7 1.3-.7-.3 1.4 1.1.9-1.4.2-.7 1.2-.7-1.2-1.4-.2 1.1-.9z" />
  </svg>
);

const IconGotaInicial = (color: string) => (
  <svg {...baseSvg} stroke={color}>
    <path d="M12 3.2c0 0-5.3 5.3-5.3 9.1a5.3 5.3 0 0 0 10.6 0C17.3 8.5 12 3.2 12 3.2Z" />
    <path d="M9.6 12.2a2.4 2.4 0 0 0 2.4 2.4" />
  </svg>
);

const IconFluxoVital = (color: string) => (
  <svg {...baseSvg} stroke={color}>
    <path d="M12 2.8c0 0-6 5.6-6 9.8a6 6 0 0 0 12 0c0-4.2-6-9.8-6-9.8Z" />
    <path d="M7.2 18.6h9.6" />
    <path d="M7.8 15.7h8.4" />
    <path d="M9 12.8h6" />
  </svg>
);

const IconOceanoInterno = (color: string) => (
  <svg {...baseSvg} stroke={color}>
    <path d="M12 2.8c0 0-6.2 5.9-6.2 10.2a6.2 6.2 0 0 0 12.4 0C18.2 8.7 12 2.8 12 2.8Z" />
    <path d="M5.8 17.4c1.3-1 2.4-1 3.7 0s2.4 1 3.7 0 2.4-1 3.7 0" />
    <path d="M6.8 14.5c1.1-.8 2-.8 3.1 0 1.1.8 2 .8 3.1 0 1.1-.8 2-.8 3.1 0" />
  </svg>
);

const IconPassoAtivo = (color: string) => (
  <svg {...baseSvg} stroke={color}>
    <path d="M8.5 15.8c1.8 0 3.2-1.2 3.2-2.9 0-1.8-1.4-3.2-3.2-3.2-1.7 0-3 1.2-3 2.8 0 1.9 1.3 3.3 3 3.3Z" />
    <path d="M15.7 14c1.7 0 2.8-1.1 2.8-2.6 0-1.6-1.2-2.8-2.8-2.8-1.4 0-2.5 1-2.5 2.4 0 1.8 1.1 3 2.5 3Z" />
    <path d="M6.2 19.3h4.4M13.6 18.3h4.2" />
  </svg>
);

const IconMarchaDeterminada = (color: string) => (
  <svg {...baseSvg} stroke={color}>
    <path d="M8.3 16.1c2 0 3.5-1.4 3.5-3.2 0-2-1.5-3.5-3.5-3.5-1.8 0-3.2 1.3-3.2 3.1 0 2 1.4 3.6 3.2 3.6Z" />
    <path d="M16.1 14.3c1.9 0 3-1.3 3-2.8 0-1.8-1.3-3.1-3.1-3.1-1.5 0-2.7 1.1-2.7 2.6 0 2 1.2 3.3 2.8 3.3Z" />
    <path d="M5.6 20h5.2M13.3 18.8h5.1" />
    <path d="M18.2 5.2 20 7m0-1.8L18.2 7" />
  </svg>
);

const IconTrajetoriaImparavel = (color: string) => (
  <svg {...baseSvg} stroke={color}>
    <path d="M8.2 16.2c2 0 3.6-1.4 3.6-3.3 0-2-1.6-3.6-3.6-3.6-1.9 0-3.3 1.4-3.3 3.2 0 2 1.4 3.7 3.3 3.7Z" />
    <path d="M16.2 14.4c1.9 0 3.1-1.3 3.1-2.9 0-1.8-1.3-3.2-3.2-3.2-1.6 0-2.8 1.2-2.8 2.7 0 2.1 1.3 3.4 2.9 3.4Z" />
    <path d="M5.5 20h5.5M13.1 18.7h5.4" />
    <path d="m13.4 5.8 2.1-2 2.1 2M15.5 3.8v3.8" />
  </svg>
);

export const BADGES: BadgeDefinition[] = [
  {
    id: 'ritmo_inicial',
    name: 'Arranque Firme',
    desc: 'Conclua 1 dia completo da missão 5 Dias Completos.',
    missionId: 'w1',
    unlockAt: 1,
    tier: 1,
    unitLabel: 'dias completos',
    icon: IconRitmoInicial,
  },
  {
    id: 'ritmo_constante',
    name: 'Ritmo Inabalável',
    desc: 'Conclua 3 dias completos da missão 5 Dias Completos.',
    missionId: 'w1',
    unlockAt: 3,
    tier: 2,
    unitLabel: 'dias completos',
    icon: IconRitmoConstante,
  },
  {
    id: 'lenda_da_rotina',
    name: 'Lenda da Rotina',
    desc: 'Conclua 5 dias completos da missão 5 Dias Completos.',
    missionId: 'w1',
    unlockAt: 5,
    tier: 3,
    unitLabel: 'dias completos',
    icon: IconLendaRotina,
  },
  {
    id: 'radar_emocional',
    name: 'Radar Emocional',
    desc: 'Registre humor e energia em 2 dias diferentes.',
    missionId: 'w2',
    unlockAt: 2,
    tier: 1,
    unitLabel: 'registros',
    icon: IconRadarEmocional,
  },
  {
    id: 'leitura_interna',
    name: 'Leitura Interna',
    desc: 'Registre humor e energia em 4 dias diferentes.',
    missionId: 'w2',
    unlockAt: 4,
    tier: 2,
    unitLabel: 'registros',
    icon: IconLeituraInterna,
  },
  {
    id: 'mestre_autoconhecimento',
    name: 'Mestre do Autoconhecimento',
    desc: 'Registre humor e energia em 7 dias diferentes.',
    missionId: 'w2',
    unlockAt: 7,
    tier: 3,
    unitLabel: 'registros',
    icon: IconMestreAutoconhecimento,
  },
  {
    id: 'pagina_aberta',
    name: 'Página Aberta',
    desc: 'Escreva 1 entrada no diário.',
    missionId: 'w3',
    unlockAt: 1,
    tier: 1,
    unitLabel: 'entradas',
    icon: IconPaginaAberta,
  },
  {
    id: 'narrador_jornada',
    name: 'Narrador da Jornada',
    desc: 'Escreva 2 entradas no diário.',
    missionId: 'w3',
    unlockAt: 2,
    tier: 2,
    unitLabel: 'entradas',
    icon: IconNarradorJornada,
  },
  {
    id: 'cronicas_evolucao',
    name: 'Crônicas de Evolução',
    desc: 'Escreva 3 entradas no diário.',
    missionId: 'w3',
    unlockAt: 3,
    tier: 3,
    unitLabel: 'entradas',
    icon: IconCronicasEvolucao,
  },
  {
    id: 'gota_inicial',
    name: 'Gota Inicial',
    desc: 'Complete 2 dias da missão Hidratação Consistente.',
    missionId: 'w4',
    unlockAt: 2,
    tier: 1,
    unitLabel: 'dias de hidratação',
    icon: IconGotaInicial,
  },
  {
    id: 'fluxo_vital',
    name: 'Fluxo Vital',
    desc: 'Complete 4 dias da missão Hidratação Consistente.',
    missionId: 'w4',
    unlockAt: 4,
    tier: 2,
    unitLabel: 'dias de hidratação',
    icon: IconFluxoVital,
  },
  {
    id: 'oceano_interno',
    name: 'Oceano Interno',
    desc: 'Complete 7 dias da missão Hidratação Consistente.',
    missionId: 'w4',
    unlockAt: 7,
    tier: 3,
    unitLabel: 'dias de hidratação',
    icon: IconOceanoInterno,
  },
  {
    id: 'passo_ativo',
    name: 'Passo Ativo',
    desc: 'Atinja 2.000 passos em um dia.',
    missionId: 'w5',
    unlockAt: 2000,
    tier: 1,
    unitLabel: 'passos',
    icon: IconPassoAtivo,
  },
  {
    id: 'marcha_determinada',
    name: 'Marcha Determinada',
    desc: 'Atinja 3.500 passos em um dia.',
    missionId: 'w5',
    unlockAt: 3500,
    tier: 2,
    unitLabel: 'passos',
    icon: IconMarchaDeterminada,
  },
  {
    id: 'trajetoria_imparavel',
    name: 'Trajetória Imparável',
    desc: 'Atinja 5.000 passos em um dia.',
    missionId: 'w5',
    unlockAt: 5000,
    tier: 3,
    unitLabel: 'passos',
    icon: IconTrajetoriaImparavel,
  },
];
