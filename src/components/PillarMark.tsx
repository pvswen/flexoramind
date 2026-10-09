import { getNavPillar } from '../data/core/nav-items';

/** Círculo dividido do logo: metade Corpo (esquerda), metade Mente (direita). */
export function PillarMark({ tab, size = 14, className }: { tab: string; size?: number; className?: string }) {
  const pillar = getNavPillar(tab);
  const corpo = pillar === 'mente' ? 'var(--color-grl)' : 'var(--color-corpo)';
  const mente = pillar === 'corpo' ? 'var(--color-grl)' : 'var(--color-mente)';
  const label = pillar === 'corpo' ? 'Corpo' : pillar === 'mente' ? 'Mente' : 'Corpo e Mente';
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" role="img" aria-label={label} className={className}>
      <path d="M7 0.5A6.5 6.5 0 0 0 7 13.5Z" fill={corpo} fillOpacity={pillar === 'mente' ? 0.35 : 1} />
      <path d="M7 0.5A6.5 6.5 0 0 1 7 13.5Z" fill={mente} fillOpacity={pillar === 'corpo' ? 0.35 : 1} />
    </svg>
  );
}
