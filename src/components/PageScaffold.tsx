import React from 'react';
import { motion } from 'motion/react';
import { pageTransition } from '../lib/motion';
import { appAccentLineClass, appHeroEyebrowClass, appSectionLabelClass, cn, glassCardClass } from '../lib/utils';

export function PageMetaPill({
  children,
  tone = 'muted',
  className,
}: {
  children: React.ReactNode;
  tone?: 'muted' | 'accent' | 'success';
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-black ',
        tone === 'accent' && 'border-gd/18 bg-gd/10 text-gd',
        tone === 'success' && 'border-emerald-500/18 bg-emerald-500/10 text-emerald-500',
        tone === 'muted' && 'border-black/8 bg-black/[0.03] text-dk dark:border-white/10 dark:bg-white/[0.04] dark:text-white/70',
        className,
      )}
    >
      {children}
    </span>
  );
}

export function PageSectionLabel({
  label,
  colorClassName,
  className,
}: {
  label: string;
  colorClassName?: string;
  className?: string;
}) {
  return (
    <p
      className={cn(
        appSectionLabelClass,
        'mb-3',
        colorClassName,
        className,
      )}
    >
      {label}
    </p>
  );
}

export function PagePanel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn(glassCardClass, 'relative overflow-hidden', className)}>{children}</div>;
}
