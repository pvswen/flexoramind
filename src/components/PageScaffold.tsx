import React from 'react';
import { cn } from '../lib/utils';
export { PageHero } from './PageHero';
export function PageMetaPill({ children, className }: { children: React.ReactNode; tone?: 'muted' | 'accent' | 'success'; className?: string }) {
  return <span className={cn('ui-section-meta', className)}>{children}</span>;
}
export function PageSectionLabel({ label, className }: { label: string; colorClassName?: string; className?: string }) {
  return <h2 className={cn('ui-section-heading', className)}>{label}</h2>;
}
export function PagePanel({ children, className }: { children: React.ReactNode; className?: string }) { return <div className={cn('ui-surface', className)}>{children}</div>; }
