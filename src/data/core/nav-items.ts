export type NavItem = {
  id: string;
  icon: string;
  label: string;
};

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', icon: 'Home', label: 'Início' },
  { id: 'checklist', icon: 'CheckSquare', label: 'Rotina' },
  { id: 'xp', icon: 'Trophy', label: 'Progresso (XP)' },
  { id: 'desafios', icon: 'Target', label: 'Desafios' },
  { id: 'saude', icon: 'Heart', label: 'Saúde' },
  { id: 'calendario', icon: 'Calendar', label: 'Agenda Geral' },
  { id: 'passos', icon: 'Activity', label: 'Passos' },
  { id: 'mental', icon: 'Brain', label: 'Mente' },
  { id: 'diario', icon: 'Book', label: 'Diário' },
  { id: 'meditacao', icon: 'Wind', label: 'Meditação' },
  { id: 'sono', icon: 'Moon', label: 'Balanço de Sono' },
  { id: 'crise', icon: 'AlertCircle', label: 'Modo Crise' },
  { id: 'treinos', icon: 'Dumbbell', label: 'Treinos' },
  { id: 'refeicoes', icon: 'Utensils', label: 'Refeições' },
  { id: 'compartilhar', icon: 'Share2', label: 'Compartilhar' },
  { id: 'customizacao', icon: 'Palette', label: 'Temas' },
  { id: 'ajuda', icon: 'HelpCircle', label: 'Ajuda e Privacidade' },
  { id: 'perfil', icon: 'User', label: 'Meu Perfil' },
  { id: 'config', icon: 'Settings', label: 'Configurações' },
];
