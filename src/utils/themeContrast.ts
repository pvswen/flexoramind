/**
 * Utilitários de contraste WCAG e harmonias cromáticas para o Studio de Temas do FlexoraMind.
 */

export function normalizeHex(hex: string): string {
  let clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    clean = clean.split('').map((c) => c + c).join('');
  }
  return clean.padEnd(6, '0').slice(0, 6);
}

/**
 * Calcula a luminância relativa de uma cor HEX segundo a fórmula do WCAG 2.1.
 */
export function getLuminance(hex: string): number {
  const clean = normalizeHex(hex);
  const rgb = clean.match(/.{2}/g)?.map((x) => parseInt(x, 16) / 255) || [0, 0, 0];
  const a = rgb.map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return Number((a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722).toFixed(4));
}

/**
 * Retorna a razão de contraste entre duas cores (entre 1 e 21).
 */
export function getContrastRatio(fgHex: string, bgHex: string): number {
  try {
    const l1 = getLuminance(fgHex);
    const l2 = getLuminance(bgHex);
    const brightest = Math.max(l1, l2);
    const darkest = Math.min(l1, l2);
    const ratio = (brightest + 0.05) / (darkest + 0.05);
    return Number(ratio.toFixed(2));
  } catch {
    return 4.5;
  }
}

export type ContrastEvaluation = {
  ratio: number;
  label: string;
  badgeText: string;
  score: 'AAA' | 'AA' | 'fair' | 'poor';
  isAccessible: boolean;
  colorClass: string;
  bgClass: string;
};

/**
 * Avalia o contraste em conformidade com as diretrizes WCAG AA e AAA para texto padrão.
 */
export function evaluateContrast(fgHex: string, bgHex: string): ContrastEvaluation {
  const ratio = getContrastRatio(fgHex, bgHex);

  if (ratio >= 7) {
    return {
      ratio,
      label: 'Excelente',
      badgeText: `AAA (${ratio}:1)`,
      score: 'AAA',
      isAccessible: true,
      colorClass: 'text-emerald-500 dark:text-emerald-400',
      bgClass: 'bg-emerald-500/10 border-emerald-500/20',
    };
  }

  if (ratio >= 4.5) {
    return {
      ratio,
      label: 'Aprovado',
      badgeText: `AA (${ratio}:1)`,
      score: 'AA',
      isAccessible: true,
      colorClass: 'text-teal-500 dark:text-teal-400',
      bgClass: 'bg-teal-500/10 border-teal-500/20',
    };
  }

  if (ratio >= 3) {
    return {
      ratio,
      label: 'Regular',
      badgeText: `Atenção (${ratio}:1)`,
      score: 'fair',
      isAccessible: false,
      colorClass: 'text-amber-500 dark:text-amber-400',
      bgClass: 'bg-amber-500/10 border-amber-500/20',
    };
  }

  return {
    ratio,
    label: 'Baixo Contraste',
    badgeText: `Ilegível (${ratio}:1)`,
    score: 'poor',
    isAccessible: false,
    colorClass: 'text-red-500 dark:text-red-400',
    bgClass: 'bg-red-500/10 border-red-500/20',
  };
}

export interface HarmonicPreset {
  id: string;
  name: string;
  emoji: string;
  description: string;
  primaryLight: string;
  secondaryLight: string;
  accentLight: string;
  bgLight: string;
  cardLight: string;
  textLight: string;
  primaryDark: string;
  secondaryDark: string;
  accentDark: string;
  bgDark: string;
  cardDark: string;
  textDark: string;
}

export const HARMONIC_PRESETS: HarmonicPreset[] = [
  {
    id: 'zen-fresco',
    name: 'Zen Fresco',
    emoji: '🌿',
    description: 'Verde menta & esmeralda com leitura tranquila e serena.',
    primaryLight: '#0D9488',
    secondaryLight: '#059669',
    accentLight: '#10B981',
    bgLight: '#F0FDF4',
    cardLight: '#FFFFFF',
    textLight: '#064E3B',
    primaryDark: '#2DD4BF',
    secondaryDark: '#34D399',
    accentDark: '#6EE7B7',
    bgDark: '#05201A',
    cardDark: '#0B2D25',
    textDark: '#E6FFFA',
  },
  {
    id: 'cyber-neon',
    name: 'Cyber Neon',
    emoji: '⚡',
    description: 'Ciano elétrico com roxo profundo e alto impacto.',
    primaryLight: '#2563EB',
    secondaryLight: '#7C3AED',
    accentLight: '#06B6D4',
    bgLight: '#F8FAFC',
    cardLight: '#FFFFFF',
    textLight: '#0F172A',
    primaryDark: '#38BDF8',
    secondaryDark: '#A78BFA',
    accentDark: '#22D3EE',
    bgDark: '#090D16',
    cardDark: '#0F172A',
    textDark: '#F1F5F9',
  },
  {
    id: 'sunset-solar',
    name: 'Sunset Solar',
    emoji: '🌅',
    description: 'Tons quentes de pôr do sol e âmbar vibrante.',
    primaryLight: '#EA580C',
    secondaryLight: '#D97706',
    accentLight: '#F59E0B',
    bgLight: '#FFFBEB',
    cardLight: '#FFFFFF',
    textLight: '#451A03',
    primaryDark: '#FB923C',
    secondaryDark: '#FBBF24',
    accentDark: '#FDE047',
    bgDark: '#1A0E05',
    cardDark: '#29180A',
    textDark: '#FEF3C7',
  },
  {
    id: 'deep-space',
    name: 'Deep Space',
    emoji: '🌌',
    description: 'Azul e violeta cósmico com contraste refinado.',
    primaryLight: '#4F46E5',
    secondaryLight: '#6366F1',
    accentLight: '#8B5CF6',
    bgLight: '#F5F3FF',
    cardLight: '#FFFFFF',
    textLight: '#1E1B4B',
    primaryDark: '#818CF8',
    secondaryDark: '#A5B4FC',
    accentDark: '#C084FC',
    bgDark: '#0C0A1D',
    cardDark: '#14122E',
    textDark: '#EDE9FE',
  },
  {
    id: 'minimal-noir',
    name: 'Minimal Noir',
    emoji: '☕',
    description: 'Grafite e ardósia para máxima clareza e foco.',
    primaryLight: '#334155',
    secondaryLight: '#475569',
    accentLight: '#64748B',
    bgLight: '#F8FAFC',
    cardLight: '#FFFFFF',
    textLight: '#0F172A',
    primaryDark: '#CBD5E1',
    secondaryDark: '#94A3B8',
    accentDark: '#E2E8F0',
    bgDark: '#0F172A',
    cardDark: '#1E293B',
    textDark: '#F8FAFC',
  },
];
