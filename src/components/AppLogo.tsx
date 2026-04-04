import React from 'react';

/**
 * AppLogo — Logo SVG do ZenFit
 * Centraliza o logo com gradiente para evitar duplicação em App.tsx e Sidebar.tsx.
 * @param gradientId - ID único para o linearGradient. Use valores distintos se renderizar múltiplas instâncias no mesmo DOM.
 */
export const AppLogo = ({
  size = 40,
  className = '',
  gradientId = 'logo-grad',
}: {
  size?: number;
  className?: string;
  gradientId?: string;
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <defs>
      <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#2EC4B6', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: '#3A86FF', stopOpacity: 1 }} />
      </linearGradient>
    </defs>
    <path
      d="M20 2C10.06 2 2 10.06 2 20C2 29.94 10.06 38 20 38C29.94 38 38 29.94 38 20C38 10.06 29.94 2 20 2ZM20 34C12.28 34 6 27.72 6 20C6 12.28 12.28 6 20 6C27.72 6 34 12.28 34 20C34 27.72 27.72 34 20 34Z"
      fill={`url(#${gradientId})`}
    />
    <path
      d="M20 10C15 10 10 15 10 20C10 25 15 30 20 30C25 30 30 25 30 20C30 15 25 10 20 10ZM20 26C17.24 26 15 23.76 15 21C15 18.24 17.24 16 20 16C22.76 16 25 18.24 25 21C25 23.76 22.76 26 20 26Z"
      fill={`url(#${gradientId})`}
    />
    <path
      d="M20 10V30"
      stroke={`url(#${gradientId})`}
      strokeWidth="2"
    />
  </svg>
);
