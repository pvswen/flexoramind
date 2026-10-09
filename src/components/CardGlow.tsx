import React from 'react';

interface CardGlowProps {
  className?: string;
}

/**
 * Redesign "Duas metades": brilhos decorativos saíram da interface.
 * O componente continua exportado para não exigir mudanças nas 69 telas que o usam;
 * remova os usos conforme cada tela migrar para os componentes base.
 */
export const CardGlow: React.FC<CardGlowProps> = React.memo(() => null);
