import { useEffect, useState } from 'react';

type MotionMode = 'full' | 'lite' | 'off';

export type UseMotionSafeResult = {
  disabled: boolean;
  lite: boolean;
  full: boolean;
  mode: MotionMode;
  initial: false | object;
  transition: (duration?: number) => object;
};

function readMotionMode(): MotionMode {
  if (typeof document === 'undefined') return 'full';
  return (document.documentElement.getAttribute('data-motion-mode') as MotionMode) || 'full';
}

/**
 * Reads the global animation mode set by AppContent on `<html data-motion-mode="...">`.
 * Reacts live to changes (e.g., user toggles animation settings).
 *
 * Usage:
 *   const { disabled, lite } = useMotionSafe();
 *   <motion.div initial={disabled ? false : { opacity: 0 }} ... />
 */
export function useMotionSafe(): UseMotionSafeResult {
  const [mode, setMode] = useState<MotionMode>(readMotionMode);

  useEffect(() => {
    const observer = new MutationObserver(() => setMode(readMotionMode()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-motion-mode'],
    });
    return () => observer.disconnect();
  }, []);

  const disabled = mode === 'off';
  const lite = mode === 'lite';
  const full = mode === 'full';

  return {
    disabled,
    lite,
    full,
    mode,
    initial: disabled ? false : { opacity: 0 },
    transition: (duration = 0.2) => disabled ? { duration: 0 } : { duration: lite ? duration * 0.5 : duration },
  };
}
