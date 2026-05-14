type CubicBezier = [number, number, number, number];

export const softEase: CubicBezier = [0.25, 0.1, 0.25, 1];
export const softOut: CubicBezier = [0.22, 1, 0.36, 1];

export const pageTransition = {
  duration: 0.26,
  ease: softOut,
};

export const panelTransition = {
  duration: 0.3,
  ease: softEase,
};

export const softSpring = {
  type: 'spring',
  stiffness: 260,
  damping: 34,
  mass: 0.9,
} as const;
