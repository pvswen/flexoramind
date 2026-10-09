export type ThemeModeColors = {
  primary: string;
  secondary: string;
  accent: string;
  bg: string;
  card: string;
  text: string;
};

export type ThemeEntry = {
  id: string;
  name: string;
  light: ThemeModeColors;
  dark: ThemeModeColors;
  bgImage?: string;
  bgImageLight?: string;
  bgImageDark?: string;
};

export const THEMES: Record<string, ThemeEntry> = {
  default: {
    id: 'default',
    name: 'Padrão',
    light: { primary: '#4C4BD0', secondary: '#A85B06', accent: '#E0821C', bg: '#F1F3F2', card: '#FFFFFF', text: '#1A2230' },
    dark: { primary: '#8483F5', secondary: '#F2A03D', accent: '#F2A03D', bg: '#0F1420', card: '#182031', text: '#E9EDF2' },
    bgImage: ''
  },
  zen: {
    id: 'zen',
    name: 'Sereno',
    light: { primary: '#3A6B5F', secondary: '#7EA391', accent: '#C59A62', bg: '#F4F1EA', card: 'rgba(255,255,255,0.90)', text: '#1B2724' },
    dark: { primary: '#9BCABD', secondary: '#5D887C', accent: '#D5AE79', bg: '#101815', card: 'rgba(22,33,29,0.88)', text: '#ECF5F1' },
    bgImage: '',
    bgImageLight: '/themes/zen_bg.webp'
  },
  vidro: {
    id: 'vidro',
    name: 'Brisa de Vidro',
    light: { primary: '#2E6BDF', secondary: '#76B9E8', accent: '#B7DBF6', bg: '#EEF5FD', card: 'rgba(255,255,255,0.74)', text: '#12324D' },
    dark: { primary: '#8BC3FF', secondary: '#79D6EA', accent: '#D8EAFB', bg: '#0C1521', card: 'rgba(15,28,45,0.74)', text: '#E7F4FF' },
    bgImage: ''
  },
  'frutiger-aero': {
    id: 'frutiger-aero',
    name: 'Aero Suave',
    light: { primary: '#1974C8', secondary: '#41B7D7', accent: '#69B86C', bg: '#E8F5FB', card: 'rgba(255,255,255,0.82)', text: '#0E2A40' },
    dark: { primary: '#82BCFF', secondary: '#6CD7E4', accent: '#8ED38A', bg: '#0B1524', card: 'rgba(17,35,54,0.80)', text: '#E3F3FF' },
    bgImage: '',
    bgImageLight: '/themes/aero_bg.webp',
    bgImageDark: '/themes/aero_dark_bg.webp'
  },
  y2k: {
    id: 'y2k',
    name: 'Orbit',
    light: { primary: '#6657F5', secondary: '#E35FA4', accent: '#21A7D8', bg: '#F4F1FF', card: 'rgba(255,255,255,0.88)', text: '#20194A' },
    dark: { primary: '#A496FF', secondary: '#FF9DCD', accent: '#72D8FF', bg: '#121021', card: 'rgba(27,24,44,0.88)', text: '#F2EEFF' },
    bgImage: '',
    bgImageLight: '/themes/y2k_light_bg.webp',
    bgImageDark: '/themes/y2k_bg.webp'
  },
  moderno: {
    id: 'moderno',
    name: 'Editorial',
    light: { primary: '#556B3F', secondary: '#B07A3F', accent: '#20262A', bg: '#F3EEE7', card: 'rgba(255,255,255,0.88)', text: '#1A1E20' },
    dark: { primary: '#C6D98A', secondary: '#D5A56C', accent: '#F0E7D3', bg: '#151410', card: 'rgba(31,30,24,0.88)', text: '#F3F0E8' },
    bgImage: '',
    bgImageLight: '/themes/moderno_bg.webp',
    bgImageDark: '/themes/moderno_dark_bg.webp'
  },
  minimalist: {
    id: 'minimalist',
    name: 'Monolito',
    light: { primary: '#18181B', secondary: '#6B7280', accent: '#D34B4B', bg: '#F5F2EC', card: 'rgba(255,255,255,0.90)', text: '#111315' },
    dark: { primary: '#F3F4F6', secondary: '#A3A3A3', accent: '#FF7A7A', bg: '#121214', card: 'rgba(26,26,29,0.90)', text: '#F5F5F5' },
    bgImage: '',
    bgImageLight: '/themes/minimalist_bg.webp',
    bgImageDark: '/themes/minimalist_dark_bg.webp'
  },
  forest: {
    id: 'forest',
    name: 'Bosque',
    light: { primary: '#2F6B3B', secondary: '#7DA55B', accent: '#C49757', bg: '#EDF3E7', card: 'rgba(255,255,255,0.88)', text: '#1A2A1D' },
    dark: { primary: '#8DCB91', secondary: '#5F8764', accent: '#D2A05D', bg: '#101712', card: 'rgba(22,31,24,0.88)', text: '#EDF7EE' },
    bgImage: '',
    bgImageLight: '/themes/floresta_light_bg.webp',
    bgImageDark: '/themes/floresta_bg.webp'
  },
  dreamcore: {
    id: 'dreamcore',
    name: 'Neblina',
    light: { primary: '#7C63E8', secondary: '#D572B4', accent: '#74C7E8', bg: '#F6F0FF', card: 'rgba(255,255,255,0.86)', text: '#2C2452' },
    dark: { primary: '#B7A5FF', secondary: '#F0A8CF', accent: '#8EDFFF', bg: '#161128', card: 'rgba(31,24,50,0.88)', text: '#F4EFFF' },
    bgImage: '',
    bgImageLight: '/themes/dreamcore_light_bg.webp',
    bgImageDark: '/themes/dreamcore_bg.webp'
  },
  gotico: {
    id: 'gotico',
    name: 'Noir',
    light: { primary: '#4E3A5C', secondary: '#8C5A6A', accent: '#B48B5E', bg: '#F2EDF3', card: 'rgba(255,255,255,0.90)', text: '#241C2D' },
    dark: { primary: '#B79BC8', secondary: '#D19AA6', accent: '#D9B178', bg: '#141018', card: 'rgba(29,22,34,0.90)', text: '#F4EFF8' },
    bgImage: '',
    bgImageLight: '/themes/gotico_light_bg.webp',
    bgImageDark: '/themes/gotico_bg.webp'
  },
  cartoon: {
    id: 'cartoon',
    name: 'Studio Pop',
    light: { primary: '#FF6B6B', secondary: '#4DA7FF', accent: '#FFD166', bg: '#FFF7ED', card: 'rgba(255,255,255,0.92)', text: '#1C2230' },
    dark: { primary: '#FF9A9A', secondary: '#82C4FF', accent: '#FFD98A', bg: '#1E2130', card: 'rgba(35,39,58,0.92)', text: '#F8FAFF' },
    bgImage: '',
    bgImageLight: '/themes/cartoon_light_bg.webp',
    bgImageDark: '/themes/cartoon_bg.webp'
  },
  retro: {
    id: 'retro',
    name: 'Cassete',
    light: { primary: '#9D4EDD', secondary: '#F76E6E', accent: '#FFB84D', bg: '#FFF4F8', card: 'rgba(255,255,255,0.90)', text: '#2D183E' },
    dark: { primary: '#D4A5FF', secondary: '#FF9C8C', accent: '#FFD16A', bg: '#1A1227', card: 'rgba(34,23,50,0.90)', text: '#F7EEFF' },
    bgImage: '',
    bgImageLight: '/themes/retro_light_bg.webp',
    bgImageDark: '/themes/retro_bg.webp'
  },
  'cyber-samurai': {
    id: 'cyber-samurai',
    name: 'Katana',
    light: { primary: '#B64040', secondary: '#456F9E', accent: '#C49355', bg: '#F4F0EB', card: 'rgba(255,255,255,0.90)', text: '#1E2228' },
    dark: { primary: '#FF8080', secondary: '#7FB2E6', accent: '#D9B074', bg: '#141316', card: 'rgba(27,27,31,0.90)', text: '#F6F2EE' },
    bgImage: '',
    bgImageLight: '/themes/cybersamurai_light_bg.webp',
    bgImageDark: '/themes/cybersamurai_bg.webp'
  },
  solarpunk: {
    id: 'solarpunk',
    name: 'Horizonte Solar',
    light: { primary: '#2F7A4D', secondary: '#E29E44', accent: '#89BC67', bg: '#EEF5E9', card: 'rgba(255,255,255,0.90)', text: '#1D2A20' },
    dark: { primary: '#8FD3A5', secondary: '#F6C170', accent: '#B8E38B', bg: '#101914', card: 'rgba(24,35,28,0.90)', text: '#EEF7EF' },
    bgImage: '',
    bgImageLight: '/themes/solarpunk_light_bg.webp',
    bgImageDark: '/themes/solarpunk_bg.webp'
  },
  'deep-sea': {
    id: 'deep-sea',
    name: 'Mar Profundo',
    light: { primary: '#156C80', secondary: '#4EA2B8', accent: '#74C8D4', bg: '#E9F4F7', card: 'rgba(255,255,255,0.88)', text: '#173041' },
    dark: { primary: '#6EC7D9', secondary: '#4C93C5', accent: '#8DE3F0', bg: '#0C1721', card: 'rgba(17,30,43,0.88)', text: '#E8F7FF' },
    bgImage: '',
    bgImageLight: '/themes/deepsea_light_bg.webp',
    bgImageDark: '/themes/deepsea_bg.webp'
  },
  ocean: {
    id: 'ocean',
    name: 'Oceano',
    light: { primary: '#0ea5e9', secondary: '#0891b2', accent: '#22d3ee', bg: '#E8F7FD', card: 'rgba(255,255,255,0.90)', text: '#0C2B38' },
    dark: { primary: '#38bdf8', secondary: '#22d3ee', accent: '#7de8f4', bg: '#081520', card: 'rgba(13,30,44,0.88)', text: '#E0F7FF' },
    bgImage: ''
  },
  sunset: {
    id: 'sunset',
    name: 'Pôr do Sol',
    light: { primary: '#f97316', secondary: '#ef4444', accent: '#fbbf24', bg: '#FFF5EE', card: 'rgba(255,255,255,0.90)', text: '#2D1407' },
    dark: { primary: '#fb923c', secondary: '#f87171', accent: '#fcd34d', bg: '#1A0F07', card: 'rgba(33,20,14,0.90)', text: '#FFF0E8' },
    bgImage: ''
  },
  berry: {
    id: 'berry',
    name: 'Baga',
    light: { primary: '#a855f7', secondary: '#ec4899', accent: '#f472b6', bg: '#FDF0FF', card: 'rgba(255,255,255,0.88)', text: '#2D1043' },
    dark: { primary: '#c084fc', secondary: '#f472b6', accent: '#f9a8d4', bg: '#160C24', card: 'rgba(30,22,44,0.88)', text: '#FCE8FF' },
    bgImage: ''
  },
  gold: {
    id: 'gold',
    name: 'Ouro',
    light: { primary: '#f59e0b', secondary: '#ea580c', accent: '#d97706', bg: '#FFFAEC', card: 'rgba(255,255,255,0.90)', text: '#2A1A00' },
    dark: { primary: '#fbbf24', secondary: '#fb923c', accent: '#fcd34d', bg: '#1A1000', card: 'rgba(35,24,5,0.90)', text: '#FFF8E8' },
    bgImage: ''
  },
  ice: {
    id: 'ice',
    name: 'Gelo',
    light: { primary: '#38bdf8', secondary: '#818cf8', accent: '#a5b4fc', bg: '#EEF6FF', card: 'rgba(255,255,255,0.90)', text: '#0F1D38' },
    dark: { primary: '#7dd3fc', secondary: '#a5b4fc', accent: '#c7d2fe', bg: '#09111F', card: 'rgba(15,24,42,0.90)', text: '#E0EEFF' },
    bgImage: ''
  },
  neon: {
    id: 'neon',
    name: 'Neon',
    light: { primary: '#16a34a', secondary: '#22d3ee', accent: '#86efac', bg: '#F0FFF4', card: 'rgba(255,255,255,0.88)', text: '#0A1F15' },
    dark: { primary: '#4ade80', secondary: '#22d3ee', accent: '#a7f3d0', bg: '#071510', card: 'rgba(12,26,18,0.90)', text: '#D1FAE5' },
    bgImage: ''
  },
  cyber: {
    id: 'cyber',
    name: 'Ciberpunk',
    light: { primary: '#c026d3', secondary: '#7c3aed', accent: '#e879f9', bg: '#FDF3FF', card: 'rgba(255,255,255,0.88)', text: '#2D0838' },
    dark: { primary: '#e879f9', secondary: '#c084fc', accent: '#f0abfc', bg: '#140820', card: 'rgba(28,14,40,0.88)', text: '#FCE4FF' },
    bgImage: ''
  },
  sakura: {
    id: 'sakura',
    name: 'Sakura',
    light: { primary: '#ec4899', secondary: '#fb7185', accent: '#fda4af', bg: '#FFF0F5', card: 'rgba(255,255,255,0.90)', text: '#2D0C1A' },
    dark: { primary: '#f9a8d4', secondary: '#fda4af', accent: '#fbcfe8', bg: '#1A0810', card: 'rgba(34,14,26,0.90)', text: '#FFE8F0' },
    bgImage: ''
  },
  lava: {
    id: 'lava',
    name: 'Lava',
    light: { primary: '#ef4444', secondary: '#7c3aed', accent: '#dc2626', bg: '#FFF1F1', card: 'rgba(255,255,255,0.88)', text: '#2A0814' },
    dark: { primary: '#f87171', secondary: '#a78bfa', accent: '#ef4444', bg: '#180808', card: 'rgba(30,10,10,0.90)', text: '#FFE8E8' },
    bgImage: ''
  },
  matrix: {
    id: 'matrix',
    name: 'Matrix',
    light: { primary: '#16a34a', secondary: '#4ade80', accent: '#22c55e', bg: '#F0FFF4', card: 'rgba(255,255,255,0.88)', text: '#052E10' },
    dark: { primary: '#4ade80', secondary: '#86efac', accent: '#a7f3d0', bg: '#05140A', card: 'rgba(8,22,14,0.92)', text: '#D1FAE5' },
    bgImage: ''
  },
  void: {
    id: 'void',
    name: 'Vazio',
    light: { primary: '#6366f1', secondary: '#4f46e5', accent: '#818cf8', bg: '#F4F4FF', card: 'rgba(255,255,255,0.88)', text: '#1A1840' },
    dark: { primary: '#818cf8', secondary: '#a5b4fc', accent: '#c7d2fe', bg: '#090918', card: 'rgba(14,14,32,0.92)', text: '#E8E8FF' },
    bgImage: ''
  },
  carbon: {
    id: 'carbon',
    name: 'Carbono',
    light: { primary: '#374151', secondary: '#6b7280', accent: '#4b5563', bg: '#F5F4F2', card: 'rgba(255,255,255,0.90)', text: '#111317' },
    dark: { primary: '#9ca3af', secondary: '#d1d5db', accent: '#6b7280', bg: '#101214', card: 'rgba(22,24,28,0.92)', text: '#F3F4F6' },
    bgImage: ''
  },
};
