import React from 'react';

// ─────────────────────────────────────────────────────────────
// Design System: Bold Duotone
// strokeWidth 2.5 | round caps/joins | currentColor
// Duotone fills: fill="currentColor" fillOpacity="0.15"
// Badges: stroke={color} fill={color} for theming
// ─────────────────────────────────────────────────────────────

// ── XP & GENERAL ICONS ───────────────────────────────────────

/** StrengthXPIcon — Haltere (Força) */
export const StrengthXPIcon = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="2" y="8.5" width="4" height="7" rx="1.5" fill="currentColor" fillOpacity="0.15" />
    <rect x="2" y="8.5" width="4" height="7" rx="1.5" />
    <rect x="18" y="8.5" width="4" height="7" rx="1.5" fill="currentColor" fillOpacity="0.15" />
    <rect x="18" y="8.5" width="4" height="7" rx="1.5" />
    <line x1="6" y1="12" x2="18" y2="12" />
  </svg>
);

/** SerenityXPIcon — Lótus (Serenidade/Mental) */
export const SerenityXPIcon = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 19c0-5 3-8 3-12a3 3 0 0 0-6 0c0 4 3 7 3 12z" fill="currentColor" fillOpacity="0.15" />
    <path d="M12 19c0-5 3-8 3-12a3 3 0 0 0-6 0c0 4 3 7 3 12z" />
    <path d="M4.5 18.5c0-5 2-7 7.5-9-2 4-3 6-7.5 9z" fill="currentColor" fillOpacity="0.1" />
    <path d="M4.5 18.5c0-5 2-7 7.5-9-2 4-3 6-7.5 9z" />
    <path d="M19.5 18.5c0-5-2-7-7.5-9 2 4 3 6 7.5 9z" fill="currentColor" fillOpacity="0.1" />
    <path d="M19.5 18.5c0-5-2-7-7.5-9 2 4 3 6 7.5 9z" />
    <path d="M4 21c2-1.5 4 1 8 1s6-2.5 8-1" />
  </svg>
);

/** TotalXPIcon — Troféu (XP Total) */
export const TotalXPIcon = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M7 4h10v7c0 3.87-2.24 6.5-5 7-2.76-.5-5-3.13-5-7V4z" fill="currentColor" fillOpacity="0.15" />
    <path d="M7 4h10v7c0 3.87-2.24 6.5-5 7-2.76-.5-5-3.13-5-7V4z" />
    <path d="M7 6H5a1 1 0 0 0-1 1v1c0 2.2 1.3 3.8 3 5" />
    <path d="M17 6h2a1 1 0 0 1 1 1v1c0 2.2-1.3 3.8-3 5" />
    <line x1="12" y1="18" x2="12" y2="21" />
    <path d="M8 21h8" />
  </svg>
);

/** LevelIcon — Barras crescentes (Evolução) */
export const LevelIcon = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="3" y="15" width="4" height="6" rx="1" fill="currentColor" fillOpacity="0.15" />
    <rect x="3" y="15" width="4" height="6" rx="1" />
    <rect x="10" y="10" width="4" height="11" rx="1" fill="currentColor" fillOpacity="0.15" />
    <rect x="10" y="10" width="4" height="11" rx="1" />
    <rect x="17" y="4" width="4" height="17" rx="1" fill="currentColor" fillOpacity="0.15" />
    <rect x="17" y="4" width="4" height="17" rx="1" />
  </svg>
);

// ── LEVEL TIER ICONS ─────────────────────────────────────────

/** LevelBeginnerIcon — Sementinha brotando */
export const LevelBeginnerIcon = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="12" y1="22" x2="12" y2="14" />
    <path d="M12 17c-2-4-6-5-6-5s.5 5 6 5z" fill="currentColor" fillOpacity="0.15" />
    <path d="M12 17c-2-4-6-5-6-5s.5 5 6 5z" />
    <path d="M12 14c2-4 6-5 6-5s-.5 5-6 5z" fill="currentColor" fillOpacity="0.15" />
    <path d="M12 14c2-4 6-5 6-5s-.5 5-6 5z" />
    <path d="M8 22h8" />
  </svg>
);

/** LevelApprenticeIcon — Livro aberto com estrela */
export const LevelApprenticeIcon = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" fill="currentColor" fillOpacity="0.12" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    <path d="M12 7l.9 2.6H16l-2.5 1.8.9 2.8L12 12.6l-2.4 1.6.9-2.8L8 9.6h3.1z" fill="currentColor" fillOpacity="0.25" />
    <path d="M12 7l.9 2.6H16l-2.5 1.8.9 2.8L12 12.6l-2.4 1.6.9-2.8L8 9.6h3.1z" />
  </svg>
);

/** LevelCommittedIcon — Alvo com flecha */
export const LevelCommittedIcon = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.06" />
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" fill="currentColor" fillOpacity="0.1" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" fillOpacity="0.3" />
    <circle cx="12" cy="12" r="1.5" />
    <line x1="20" y1="4" x2="13.5" y2="10.5" />
    <path d="M16 4h4v4" />
  </svg>
);

/** LevelDedicatedIcon — Chama de fogo */
export const LevelDedicatedIcon = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 22c5 0 8-3.5 8-8 0-3.5-2.5-6-4-8.5-.5 2.5-1.5 3.5-3.5 4.5C14 7 13 4 10 2 9 6.5 6 8 5 11.5A8 8 0 0 0 12 22z" fill="currentColor" fillOpacity="0.15" />
    <path d="M12 22c5 0 8-3.5 8-8 0-3.5-2.5-6-4-8.5-.5 2.5-1.5 3.5-3.5 4.5C14 7 13 4 10 2 9 6.5 6 8 5 11.5A8 8 0 0 0 12 22z" />
    <path d="M12 18.5c2 0 3.5-1.5 3.5-3.5 0-1.5-1-2.5-1.5-3.5-.5 1-.5 2-2 2.5.5-1.5 0-3-1.5-4-.5 2-2 3-2 4.5a3 3 0 0 0 3.5 4z" fill="currentColor" fillOpacity="0.25" />
  </svg>
);

/** LevelMasterIcon — Coroa */
export const LevelMasterIcon = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M3 17h18l-2.5-9L14 12l-2-8-2 8-4.5-4L3 17z" fill="currentColor" fillOpacity="0.15" />
    <path d="M3 17h18l-2.5-9L14 12l-2-8-2 8-4.5-4L3 17z" />
    <rect x="3" y="17" width="18" height="3" rx="1" fill="currentColor" fillOpacity="0.2" />
    <rect x="3" y="17" width="18" height="3" rx="1" />
  </svg>
);

/** LevelLegendaryIcon — Estrela de 8 pontas radiante */
export const LevelLegendaryIcon = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.1L12 17.3l-6.2 3.7 2.4-7.1L2 9.4h7.6z" fill="currentColor" fillOpacity="0.15" />
    <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.1L12 17.3l-6.2 3.7 2.4-7.1L2 9.4h7.6z" />
    <circle cx="12" cy="12" r="2" fill="currentColor" fillOpacity="0.35" />
    <circle cx="12" cy="12" r="2" />
  </svg>
);

// ── ACTIVITY ICON ─────────────────────────────────────────────

/** RunIcon — Figura humana correndo (clean 24×24) */
export const RunIcon = ({ size = 24, className }: { size?: number | string; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    {/* Cabeça */}
    <circle cx="16" cy="4" r="2" fill="currentColor" fillOpacity="0.2" />
    <circle cx="16" cy="4" r="2" />
    {/* Torso inclinado para frente */}
    <line x1="16" y1="6" x2="12" y2="12" />
    {/* Braço para trás */}
    <path d="M14 8l-4 2" />
    {/* Braço para frente */}
    <path d="M14 8l3 3" />
    {/* Perna da frente — dobrada */}
    <path d="M12 12l3 4-3 4" />
    {/* Perna de trás — empurrando */}
    <path d="M12 12l-3 3 2 3" />
  </svg>
);

// ── BADGE ICONS ───────────────────────────────────────────────
// Badges: `stroke={color}` + `fill={color}` para suporte a temas

type BadgeIconProps = { color?: string; size?: number; className?: string };

/** BadgeEarlyBirdIcon — Sol nascendo sobre montanhas */
export const BadgeEarlyBirdIcon = ({ color = 'currentColor', size = 24, className = '' }: BadgeIconProps) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" className={`w-full h-full ${className}`} stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="10" r="4" fill={color} fillOpacity="0.15" />
    <circle cx="12" cy="10" r="4" />
    <line x1="12" y1="2" x2="12" y2="4" />
    <line x1="5.5" y1="4.9" x2="7" y2="6.4" />
    <line x1="18.5" y1="4.9" x2="17" y2="6.4" />
    <line x1="2" y1="10" x2="4" y2="10" />
    <line x1="22" y1="10" x2="20" y2="10" />
    <path d="M2 20l5-6 5 6 5-6 5 6" />
  </svg>
);

/** BadgeWaterKingIcon — Gota d'água com onda interna */
export const BadgeWaterKingIcon = ({ color = 'currentColor', size = 24, className = '' }: BadgeIconProps) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" className={`w-full h-full ${className}`} stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3C12 3 5 10 5 15a7 7 0 0 0 14 0c0-5-7-12-7-12z" fill={color} fillOpacity="0.15" />
    <path d="M12 3C12 3 5 10 5 15a7 7 0 0 0 14 0c0-5-7-12-7-12z" />
    <path d="M8.5 15.5c1-1.5 2.5 1 3.5 1s2.5-2.5 3.5-1" strokeWidth="2" />
  </svg>
);

/** BadgeZenMasterIcon — Flor de lótus */
export const BadgeZenMasterIcon = ({ color = 'currentColor', size = 24, className = '' }: BadgeIconProps) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" className={`w-full h-full ${className}`} stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20c0-5 3-8 3-12a3 3 0 0 0-6 0c0 4 3 7 3 12z" fill={color} fillOpacity="0.15" />
    <path d="M12 20c0-5 3-8 3-12a3 3 0 0 0-6 0c0 4 3 7 3 12z" />
    <path d="M4 19c0-5 2.5-7 8-9-2 4-3 6-8 9z" fill={color} fillOpacity="0.1" />
    <path d="M4 19c0-5 2.5-7 8-9-2 4-3 6-8 9z" />
    <path d="M20 19c0-5-2.5-7-8-9 2 4 3 6 8 9z" fill={color} fillOpacity="0.1" />
    <path d="M20 19c0-5-2.5-7-8-9 2 4 3 6 8 9z" />
    <path d="M5 21c2-1.5 4 0 7 0s5-1.5 7 0" />
  </svg>
);

/** BadgeIronWillIcon — Corrente com elos encadeados */
export const BadgeIronWillIcon = ({ color = 'currentColor', size = 24, className = '' }: BadgeIconProps) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" className={`w-full h-full ${className}`} stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="9" width="8" height="6" rx="3" fill={color} fillOpacity="0.15" />
    <rect x="2" y="9" width="8" height="6" rx="3" />
    <rect x="14" y="9" width="8" height="6" rx="3" fill={color} fillOpacity="0.15" />
    <rect x="14" y="9" width="8" height="6" rx="3" />
    <line x1="10" y1="12" x2="14" y2="12" />
  </svg>
);

/** BadgePowerLifterIcon — Braço musculoso em pose bíceps */
export const BadgePowerLifterIcon = ({ color = 'currentColor', size = 24, className = '' }: BadgeIconProps) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" className={`w-full h-full ${className}`} stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 18c0-3 2-5 5-6l2-3c2-1 4 0 4 2 0 1-.5 2-1.5 2.5L16 15c1.5 1 2 2.5 1 4-1 1.5-3 2-5 1l-4 1-4-3z" fill={color} fillOpacity="0.15" />
    <path d="M4 18c0-3 2-5 5-6l2-3c2-1 4 0 4 2 0 1-.5 2-1.5 2.5L16 15c1.5 1 2 2.5 1 4-1 1.5-3 2-5 1l-4 1-4-3z" />
  </svg>
);

/** BadgeYogaFlowIcon — Figura em pose yoga (tree pose) */
export const BadgeYogaFlowIcon = ({ color = 'currentColor', size = 24, className = '' }: BadgeIconProps) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" className={`w-full h-full ${className}`} stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="3.5" r="1.5" fill={color} fillOpacity="0.2" />
    <circle cx="12" cy="3.5" r="1.5" />
    <line x1="12" y1="5" x2="12" y2="14" />
    <path d="M12 7c-3-1-5 1-5 3" />
    <path d="M12 7c3-1 5 1 5 3" />
    <line x1="12" y1="14" x2="12" y2="22" />
    <path d="M12 17l-4 2" />
    <line x1="8" y1="22" x2="16" y2="22" />
  </svg>
);

/** BadgeTitaForcaIcon — Barra olímpica completa */
export const BadgeTitaForcaIcon = ({ color = 'currentColor', size = 24, className = '' }: BadgeIconProps) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" className={`w-full h-full ${className}`} stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="7.5" width="3" height="9" rx="1" fill={color} fillOpacity="0.15" />
    <rect x="1" y="7.5" width="3" height="9" rx="1" />
    <rect x="4" y="9.5" width="3" height="5" rx="1" fill={color} fillOpacity="0.15" />
    <rect x="4" y="9.5" width="3" height="5" rx="1" />
    <line x1="7" y1="12" x2="17" y2="12" />
    <rect x="17" y="9.5" width="3" height="5" rx="1" fill={color} fillOpacity="0.15" />
    <rect x="17" y="9.5" width="3" height="5" rx="1" />
    <rect x="20" y="7.5" width="3" height="9" rx="1" fill={color} fillOpacity="0.15" />
    <rect x="20" y="7.5" width="3" height="9" rx="1" />
  </svg>
);

/** BadgeNomadeDeserto — Barraca de campismo */
export const BadgeNomadeDeserto = ({ color = 'currentColor', size = 24, className = '' }: BadgeIconProps) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" className={`w-full h-full ${className}`} stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 20L12 4l10 16H2z" fill={color} fillOpacity="0.15" />
    <path d="M2 20L12 4l10 16H2z" />
    <path d="M12 20v-7l-4 7" fill={color} fillOpacity="0.1" />
    <path d="M12 20v-7l-4 7" />
    <line x1="12" y1="13" x2="16" y2="20" />
    <line x1="1" y1="20" x2="23" y2="20" />
  </svg>
);

/** BadgeFenixTreinoIcon — Fênix ascendente */
export const BadgeFenixTreinoIcon = ({ color = 'currentColor', size = 24, className = '' }: BadgeIconProps) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" className={`w-full h-full ${className}`} stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    {/* Corpo */}
    <path d="M12 21v-6" />
    {/* Asa esquerda */}
    <path d="M12 15c-2-3-6-4-8-3 2 1 4 3 5 5z" fill={color} fillOpacity="0.15" />
    <path d="M12 15c-2-3-6-4-8-3 2 1 4 3 5 5z" />
    {/* Asa direita */}
    <path d="M12 15c2-3 6-4 8-3-2 1-4 3-5 5z" fill={color} fillOpacity="0.15" />
    <path d="M12 15c2-3 6-4 8-3-2 1-4 3-5 5z" />
    {/* Pescoço e cabeça */}
    <path d="M12 15l1-4 2-1" />
    <circle cx="15" cy="9" r="2" fill={color} fillOpacity="0.2" />
    <circle cx="15" cy="9" r="2" />
    {/* Calda em leque */}
    <path d="M10 21l-2 2M12 21l0 2M14 21l2 2" strokeWidth="2" />
  </svg>
);

/** BadgeCerebroAtivoIcon — Cérebro com raio elétrico */
export const BadgeCerebroAtivoIcon = ({ color = 'currentColor', size = 24, className = '' }: BadgeIconProps) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" className={`w-full h-full ${className}`} stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    {/* Hemisfério esquerdo */}
    <path d="M12 5C12 5 6 5 6 11c0 4 2.5 6 5 6" fill={color} fillOpacity="0.12" />
    <path d="M12 5C12 5 6 5 6 11c0 4 2.5 6 5 6" />
    {/* Hemisfério direito */}
    <path d="M12 5c0 0 6 0 6 6 0 4-2.5 6-5 6" fill={color} fillOpacity="0.12" />
    <path d="M12 5c0 0 6 0 6 6 0 4-2.5 6-5 6" />
    {/* Centro */}
    <line x1="12" y1="5" x2="12" y2="17" strokeWidth="1.5" />
    {/* Raio elétrico saindo do topo */}
    <path d="M12 2l-2 4h3.5l-2 4" strokeWidth="2.5" />
  </svg>
);

/** BadgeChefFitIcon — Chapéu de chef bold */
export const BadgeChefFitIcon = ({ color = 'currentColor', size = 24, className = '' }: BadgeIconProps) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" className={`w-full h-full ${className}`} stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 14V9a5 5 0 0 1 10 0v5" fill={color} fillOpacity="0.15" />
    <path d="M7 14V9a5 5 0 0 1 10 0v5" />
    <rect x="5" y="14" width="14" height="4" rx="1" fill={color} fillOpacity="0.2" />
    <rect x="5" y="14" width="14" height="4" rx="1" />
    <line x1="9" y1="18" x2="9" y2="21" />
    <line x1="15" y1="18" x2="15" y2="21" />
    <line x1="7" y1="21" x2="17" y2="21" />
  </svg>
);
