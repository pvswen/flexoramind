export type NavItem = {
  id: string;
  icon: string;
  label: string;
};

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', icon: 'Home', label: 'Hoje' },
  { id: 'checklist', icon: 'CheckSquare', label: 'Minha rotina' },
  { id: 'biblioteca', icon: 'Book', label: 'Biblioteca' },
  { id: 'evolucao', icon: 'TrendingUp', label: 'Evolução' },
  { id: 'semana', icon: 'Calendar', label: 'Semana' },
  { id: 'metas', icon: 'Target', label: 'Metas' },
  { id: 'saude', icon: 'Heart', label: 'Ferramentas avançadas' },
  { id: 'calendario', icon: 'Calendar', label: 'Calendário' },
  { id: 'passos', icon: 'Activity', label: 'Passos' },
  { id: 'mental', icon: 'Brain', label: 'Check-in de bem-estar' },
  { id: 'diario', icon: 'Book', label: 'Diário' },
  { id: 'meditacao', icon: 'Wind', label: 'Pausas' },
  { id: 'sono', icon: 'Moon', label: 'Sono' },
  { id: 'crise', icon: 'AlertCircle', label: 'Emergência' },
  { id: 'treinos', icon: 'Dumbbell', label: 'Treinos' },
  { id: 'refeicoes', icon: 'Utensils', label: 'Refeições' },
  { id: 'customizacao', icon: 'Palette', label: 'Aparência' },
  { id: 'ajuda', icon: 'HelpCircle', label: 'Ajuda e informações' },
  { id: 'perfil', icon: 'User', label: 'Perfil' },
  { id: 'config', icon: 'Settings', label: 'Configurações' },
  { id: 'sobre', icon: 'HelpCircle', label: 'Sobre' },
  { id: 'changelog', icon: 'Book', label: 'Novidades' },
];

export const NAV_TITLES: Record<string, string> = { ...Object.fromEntries(NAV_ITEMS.map(item => [item.id, item.label])), compartilhar: 'Compartilhar resumo' };
export const PRIMARY_NAV_IDS = ['dashboard', 'checklist', 'biblioteca', 'evolucao'] as const;
export const ACCOUNT_NAV_IDS = ['perfil', 'config', 'customizacao', 'ajuda'] as const;
export const ROUTINE_NAV_IDS = ['checklist', 'semana', 'calendario', 'metas'] as const;
export const HELP_NAV_IDS = ['ajuda', 'sobre', 'changelog'] as const;
const LEGACY_ALIASES: Record<string, string> = { xp: 'evolucao', desafios: 'evolucao', rotina: 'checklist', hoje: 'dashboard', emergencia: 'crise' };
/** Resolve old saved shortcuts without rewriting user preferences or records. */
export function resolveNavigationId(id: string): string {
  const normalized = Object.hasOwn(LEGACY_ALIASES, id) ? LEGACY_ALIASES[id] : id;
  return NAV_ITEMS.some(item => item.id === normalized) || normalized === 'compartilhar' ? normalized : 'dashboard';
}
export function navigationArea(id: string): string {
  const target = resolveNavigationId(id);
  if ((ROUTINE_NAV_IDS as readonly string[]).includes(target)) return 'checklist';
  if (['evolucao', 'compartilhar'].includes(target)) return 'evolucao';
  if (['biblioteca', 'treinos', 'refeicoes', 'meditacao', 'sono', 'saude'].includes(target)) return 'biblioteca';
  if (['dashboard', 'mental', 'diario', 'passos'].includes(target)) return 'dashboard';
  return 'conta';
}
export type NavigationTarget = { id: string; detail?: string | null; area: string };
export function resolveNavigationTarget(id: string, detail?: string | null): NavigationTarget {
  const destination = id === 'emergencia' ? 'crise' : resolveNavigationId(id);
  return { id: destination, area: navigationArea(destination), ...(detail ? { detail } : {}) };
}
export const NAV_GROUPS = [
  { title: 'Seu bem-estar', ids: [...PRIMARY_NAV_IDS] },
];
