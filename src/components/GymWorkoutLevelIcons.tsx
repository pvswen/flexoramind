import React from 'react';

type GymLevelIconProps = {
  size?: number;
  className?: string;
  strokeWidth?: number;
};

const baseStrokeProps = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

export const HomeBeginnerLevelIcon = ({
  size = 24,
  className = '',
  strokeWidth = 1.9,
}: GymLevelIconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    className={className}
    strokeWidth={strokeWidth}
    {...baseStrokeProps}
  >
    <path d="M4.7 11.3 12 5.5l7.3 5.8" />
    <path d="M6.9 10.9V18a1 1 0 0 0 1 1h8.2a1 1 0 0 0 1-1v-7.1" />
    <path d="M12 17v-3.1" />
    <path d="M12 13.9c-1.4 0-2.2-.9-2.2-2.2 1.4 0 2.2.9 2.2 2.2Z" />
    <path d="M12 13.9c1.4 0 2.2-.9 2.2-2.2-1.4 0-2.2.9-2.2 2.2Z" />
  </svg>
);

export const HomeIntermediateLevelIcon = ({
  size = 24,
  className = '',
  strokeWidth = 1.9,
}: GymLevelIconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    className={className}
    strokeWidth={strokeWidth}
    {...baseStrokeProps}
  >
    <path d="M4.7 11.3 12 5.5l7.3 5.8" />
    <path d="M6.9 10.9V18a1 1 0 0 0 1 1h8.2a1 1 0 0 0 1-1v-7.1" />
    <path d="M12 17v-4.7" />
    <path d="m9.8 14.5 2.2-2.2 2.2 2.2" />
    <path d="M9.8 17h4.4" />
  </svg>
);

export const HomeAdvancedLevelIcon = ({
  size = 24,
  className = '',
  strokeWidth = 1.9,
}: GymLevelIconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    className={className}
    strokeWidth={strokeWidth}
    {...baseStrokeProps}
  >
    <path d="M4.7 11.3 12 5.5l7.3 5.8" />
    <path d="M6.9 10.9V18a1 1 0 0 0 1 1h8.2a1 1 0 0 0 1-1v-7.1" />
    <path d="m13.3 11.4-2.6 3h1.8l-1.1 2.4 2.6-3.1h-1.8z" />
  </svg>
);

export const GymBeginnerLevelIcon = ({
  size = 24,
  className = '',
  strokeWidth = 1.9,
}: GymLevelIconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    className={className}
    strokeWidth={strokeWidth}
    {...baseStrokeProps}
  >
    <path d="M8 12h8" />
    <rect x="5.2" y="9.3" width="1.8" height="5.4" rx="0.7" />
    <rect x="17" y="9.3" width="1.8" height="5.4" rx="0.7" />
    <path d="M12 5.8v2.1" />
    <path d="M10.95 6.85h2.1" />
  </svg>
);

export const GymIntermediateLevelIcon = ({
  size = 24,
  className = '',
  strokeWidth = 1.9,
}: GymLevelIconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    className={className}
    strokeWidth={strokeWidth}
    {...baseStrokeProps}
  >
    <path d="M8 13h8" />
    <rect x="3.4" y="9.3" width="1.6" height="7.4" rx="0.6" />
    <rect x="5.8" y="10.2" width="1.5" height="5.6" rx="0.6" />
    <rect x="16.7" y="10.2" width="1.5" height="5.6" rx="0.6" />
    <rect x="19" y="9.3" width="1.6" height="7.4" rx="0.6" />
    <path d="M12 6.6v4.2" />
    <path d="m10.3 8.2 1.7-1.7 1.7 1.7" />
  </svg>
);

export const GymAdvancedLevelIcon = ({
  size = 24,
  className = '',
  strokeWidth = 1.9,
}: GymLevelIconProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    className={className}
    strokeWidth={strokeWidth}
    {...baseStrokeProps}
  >
    <path d="M8.3 14h7.4" />
    <rect x="2.6" y="9.5" width="1.4" height="8.5" rx="0.5" />
    <rect x="4.8" y="10.1" width="1.3" height="7.2" rx="0.5" />
    <rect x="6.8" y="10.8" width="1.2" height="5.8" rx="0.5" />
    <rect x="16" y="10.8" width="1.2" height="5.8" rx="0.5" />
    <rect x="17.9" y="10.1" width="1.3" height="7.2" rx="0.5" />
    <rect x="20" y="9.5" width="1.4" height="8.5" rx="0.5" />
    <path d="m12 4.2 1.1 2.1 2.3.3-1.7 1.6.5 2.2-2.2-1.2-2.2 1.2.5-2.2-1.7-1.6 2.3-.3z" />
  </svg>
);
