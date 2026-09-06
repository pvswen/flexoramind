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
  { id: 'customizacao', icon: 'Palette', label: 'Aparência' },
  { id: 'ajuda', icon: 'HelpCircle', label: 'Ajuda' },
  { id: 'perfil', icon: 'User', label: 'Perfil' },
  { id: 'config', icon: 'Settings', label: 'Configurações' },
  { id: 'sobre', icon: 'HelpCircle', label: 'Sobre' },
  { id: 'changelog', icon: 'Book', label: 'Novidades' },
];

export const NAV_TITLES: Record<string, string> = Object.fromEntries(NAV_ITEMS.map(item => [item.id, item.label]));
export const NAV_GROUPS = [
  { title: 'Seu dia', ids: ['dashboard', 'checklist', 'calendario'] },
  { title: 'Corpo', ids: ['treinos', 'refeicoes', 'saude', 'passos', 'sono'] },
  { title: 'Mente', ids: ['mental', 'diario', 'meditacao'] },
  { title: 'Progresso', ids: ['xp', 'metas', 'desafios'] },
  { title: 'Conta e preferências', ids: ['perfil', 'config', 'customizacao'] },
  { title: 'Suporte', ids: ['ajuda', 'sobre', 'changelog', 'compartilhar'] },
];
