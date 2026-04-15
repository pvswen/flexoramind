import { useState, useEffect } from 'react';

/**
 * Hook para detectar preferência do usuário por movimento reduzido
 * Respeita a configuração de acessibilidade do sistema operacional
 */
export function useReducedMotion(): boolean {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  return prefersReducedMotion;
}

/**
 * Hook para detectar se o dispositivo é de baixa performance
 * Útil para adaptar animações em dispositivos mais fracos
 */
export function useLowPowerDevice(): boolean {
  const [isLowPower, setIsLowPower] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !('hardwareConcurrency' in navigator)) {
      setIsLowPower(false);
      return;
    }

    // Detecta dispositivos com menos de 4 cores como dispositivos de entrada
    const cores = navigator.hardwareConcurrency || 4;
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    );

    setIsLowPower(cores < 4 && isMobile);
  }, []);

  return isLowPower;
}

/**
 * Retorna configurações de animação otimizadas baseadas nas preferências do usuário
 */
export function useOptimizedAnimation() {
  const prefersReducedMotion = useReducedMotion();
  const isLowPower = useLowPowerDevice();

  const shouldReduceMotion = prefersReducedMotion || isLowPower;

  return {
    // Se deve reduzir movimento
    shouldReduceMotion,
    
    // Transição otimizada
    transition: {
      duration: shouldReduceMotion ? 0 : 0.15,
      ease: shouldReduceMotion ? 'linear' : [0.25, 0.1, 0.25, 1],
    },
    
    // Configurações de layout
    layout: shouldReduceMotion ? false : true,
    
    // AnimatePresence otimizado
    animatePresence: {
      mode: 'wait' as const,
      initial: false,
    },
  };
}
