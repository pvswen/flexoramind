import React from 'react';
import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { pageTransition } from '../lib/motion';
import { appHeroEyebrowClass, cn, glassCardClass } from '../lib/utils';
import { CardGlow } from './CardGlow';

export type PageHeroMetric = {
  icon?: React.ElementType;
  label: string;
  value: React.ReactNode;
  helper?: React.ReactNode;
  toneClassName?: string;
};

type PageHeroProps = {
  eyebrow: string;
  title: string;
  description?: React.ReactNode;
  icon?: React.ElementType;
  /** Metric cards rendered in a 2-col grid on the right column (lg+). */
  metrics?: PageHeroMetric[];
  /** Action buttons rendered top-right (replaces metrics slot when present). */
  actions?: React.ReactNode;
  /** Pill/badge row rendered below title+description. */
  meta?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  accentClassName?: string;
};

export function PageHero({
  eyebrow,
  title,
  description,
  icon: Icon = Sparkles,
  metrics = [],
  actions,
  meta,
  children,
  className,
  accentClassName = 'from-gd to-gm',
}: PageHeroProps) {
  const hasRightCol = metrics.length > 0 && !actions;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={pageTransition}
      className={cn(glassCardClass, 'relative overflow-hidden p-5 sm:p-6', className)}
    >
      <div className={cn('absolute inset-x-0 top-0 h-1 bg-linear-to-r opacity-75', accentClassName)} />
      <CardGlow />
      <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-gd/10 via-transparent to-gm/8" />

      <div className={cn(
        'relative z-10 gap-5',
        hasRightCol
          ? 'grid lg:grid-cols-[1.05fr_0.95fr] lg:items-center'
          : 'flex flex-col',
      )}>
        <div className={cn('min-w-0', actions && 'flex flex-wrap items-start justify-between gap-4')}>
          <div className="max-w-3xl space-y-3">
            <div className={cn(appHeroEyebrowClass)}>
              <Icon size={12} />
              <span className="truncate">{eyebrow}</span>
            </div>
            <div>
              <h1 className="font-serif text-2xl font-black leading-tight text-dk dark:text-white sm:text-3xl">
                {title}
              </h1>
              {description ? (
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gr dark:text-white/60">
                  {description}
                </p>
              ) : null}
            </div>
            {children ? <div>{children}</div> : null}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>

        {meta ? <div className="flex flex-wrap gap-2">{meta}</div> : null}

        {hasRightCol ? (
          <div className="grid grid-cols-2 gap-2.5">
            {metrics.map((metric) => {
              const MetricIcon = metric.icon;
              return (
                <article
                  key={metric.label}
                  className={cn(
                    'rounded-2xl border border-black/5 bg-white/55 p-3.5 shadow-sm dark:border-white/8 dark:bg-white/[0.04]',
                    metric.toneClassName,
                  )}
                >
                  <div className="flex items-center gap-2">
                    {MetricIcon ? (
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border border-gd/20 bg-gd/10 text-gd">
                        <MetricIcon size={13} />
                      </div>
                    ) : null}
                    <p className="min-w-0 truncate text-[9px] font-black uppercase tracking-[0.16em] text-gr dark:text-white/50">
                      {metric.label}
                    </p>
                  </div>
                  <div className="mt-2 text-xl font-black leading-none text-dk dark:text-white">
                    {metric.value}
                  </div>
                  {metric.helper ? (
                    <p className="mt-1 line-clamp-2 text-[10px] font-semibold leading-snug text-gr dark:text-white/45">
                      {metric.helper}
                    </p>
                  ) : null}
                </article>
              );
            })}
          </div>
        ) : null}
      </div>
    </motion.section>
  );
}
