export type NavItem = {
  id: string;
  icon: string;
  label: string;
};

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', icon: 'Home', label: 'Início' },
  { id: 'checklist', icon: 'CheckSquare', label: 'Rotina' },
  { id: 'metas', icon: 'Target', label: 'Metas' },
  { id: 'xp', icon: 'Trophy', label: 'Progresso' },
  { id: 'desafios', icon: 'Target', label: 'Desafios' },
  { id: 'saude', icon: 'Heart', label: 'Saúde' },
  { id: 'calendario', icon: 'Calendar', label: 'Agenda' },
  { id: 'passos', icon: 'Activity', label: 'Passos' },
  { id: 'mental', icon: 'Brain', label: 'Mente' },
  { id: 'diario', icon: 'Book', label: 'Diário' },
  { id: 'meditacao', icon: 'Wind', label: 'Meditação' },
  { id: 'sono', icon: 'Moon', label: 'Sono' },
  { id: 'crise', icon: 'AlertCircle', label: 'Emergência' },
  { id: 'treinos', icon: 'Dumbbell', label: 'Treinos' },
  { id: 'refeicoes', icon: 'Utensils', label: 'Refeições' },
  { id: 'compartilhar', icon: 'Share2', label: 'Compartilhar' },
  { id: 'customizacao', icon: 'Palette', label: 'Temas' },
  { id: 'ajuda', icon: 'HelpCircle', label: 'Ajuda' },
  { id: 'perfil', icon: 'User', label: 'Perfil' },
  { id: 'config', icon: 'Settings', label: 'Config' },
];

/** Pilar de cada tela no redesign "Duas metades": define a marca ao lado do título. */
export type NavPillar = 'corpo' | 'mente' | 'ambos';
const CORPO_TABS = new Set(['treinos', 'refeicoes', 'saude', 'passos']);
const MENTE_TABS = new Set(['mental', 'diario', 'meditacao', 'sono', 'crise']);
export function getNavPillar(tab: string): NavPillar {
  if (CORPO_TABS.has(tab)) return 'corpo';
  if (MENTE_TABS.has(tab)) return 'mente';
  return 'ambos';
}

/** Grupos da navegação: única fonte para barra lateral, gaveta Mais e atalhos de Config. */
export type NavGroup = { title: string; color: 'gd' | 'phys'; items: string[] };

export const NAV_DESKTOP_GROUPS: NavGroup[] = [
  { title: 'Visão Geral', color: 'gd', items: ['dashboard', 'calendario'] },
  { title: 'Físico', color: 'phys', items: ['treinos', 'refeicoes', 'checklist', 'saude', 'passos'] },
  { title: 'Mental', color: 'gd', items: ['mental', 'diario', 'meditacao', 'sono', 'crise'] },
  { title: 'Desempenho Geral', color: 'gd', items: ['metas', 'xp', 'desafios'] },
  { title: 'Ferramentas Gerais', color: 'gd', items: ['perfil', 'config', 'customizacao', 'compartilhar', 'ajuda'] },
];

/** Gaveta Mais do celular: o dock já mostra Início, Rotina, Treinos e Mente. */
export const NAV_DRAWER_GROUPS: NavGroup[] = [
  { title: 'Corpo & Saúde', color: 'phys', items: ['refeicoes', 'saude', 'passos'] },
  { title: 'Bem-Estar', color: 'gd', items: ['diario', 'meditacao', 'sono', 'crise', 'calendario'] },
  { title: 'Progresso', color: 'gd', items: ['metas', 'xp', 'desafios', 'compartilhar'] },
];
export const NAV_DRAWER_UTILITY: string[] = ['perfil', 'config', 'customizacao', 'ajuda'];

export function getNavLabel(id: string): string {
  return NAV_ITEMS.find((item) => item.id === id)?.label ?? id;
}

/** Título exibido no topo de cada tela (inclui telas fora do menu: Sobre e Novidades). */
export const PAGE_TITLES: Record<string, string> = {
  passos: 'Passos',
  dashboard: 'Início',
  checklist: 'Rotina',
  metas: 'Metas',
  xp: 'Progresso',
  desafios: 'Desafios',
  saude: 'Saúde',
  mental: 'Mente',
  diario: 'Diário de Humor',
  meditacao: 'Meditação',
  treinos: 'Treinos',
  refeicoes: 'Refeições',
  calendario: 'Agenda',
  compartilhar: 'Compartilhar',
  config: 'Config',
  perfil: 'Perfil',
  sobre: 'O que é o FlexoraMind?',
  ajuda: 'Ajuda',
  changelog: 'Notas de Atualização',
  customizacao: 'Temas',
  sono: 'Sono',
  crise: 'Emergência',
};
