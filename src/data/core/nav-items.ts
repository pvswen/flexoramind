export type NavItem = {
  id: string;
  icon: string;
  label: string;
};

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', icon: 'Home', label: 'Inicio' },
  { id: 'checklist', icon: 'CheckSquare', label: 'Rotina' },
  { id: 'xp', icon: 'Trophy', label: 'Saude Geral' },
  { id: 'saude', icon: 'Calendar', label: 'Agenda' },
  { id: 'passos', icon: 'Activity', label: 'Rastreio de Passos' },
  { id: 'mental', icon: 'Book', label: 'Mental' },
  { id: 'treinos', icon: 'Dumbbell', label: 'Treinos' },
  { id: 'desafios', icon: 'Target', label: 'Desafios' },
  { id: 'refeicoes', icon: 'Utensils', label: 'Refeicoes' },
  { id: 'compartilhar', icon: 'Share2', label: 'Compartilhar' },
  { id: 'perfil', icon: 'User', label: 'Meu Perfil' },
  { id: 'config', icon: 'Settings', label: 'Configuracoes' },
];
