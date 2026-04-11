import React from 'react';
import { motion } from 'motion/react';
import { cn, glassCardClass } from '../lib/utils';

export function PageHero({
  eyebrow,
  title,
  description,
  icon: Icon,
  actions,
  meta,
  children,
  className,
}: {
  eyebrow: string;
  title?: string;
  description?: string;
  icon?: React.ElementType;
  actions?: React.ReactNode;
  meta?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        glassCardClass,
        'theme-frosted-surface relative overflow-hidden rounded-[32px] px-5 py-6 sm:px-6 sm:py-7',
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.18),transparent_34%),radial-gradient(circle_at_bottom_left,rgba(46,196,182,0.14),transparent_30%)]" />
      <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gd/10 blur-3xl" />
      <div className="pointer-events-none absolute -left-8 bottom-0 h-24 w-24 rounded-full bg-[color:var(--color-phys)]/10 blur-3xl" />

      <div className="relative z-10 flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-gd/18 bg-gd/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-gd">
              {Icon ? <Icon size={12} /> : null}
              {eyebrow}
            </div>
            {title || description ? (
              <div>
                {title ? (
                  <h1 className="text-2xl font-black tracking-tight text-dk dark:text-white sm:text-[2rem]">
                    {title}
                  </h1>
                ) : null}
                {description ? (
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gr dark:text-white/55">
                    {description}
                  </p>
                ) : null}
              </div>
            ) : null}
            {children}
          </div>

          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>

        {meta ? <div className="flex flex-wrap gap-2">{meta}</div> : null}
      </div>
    </motion.section>
  );
}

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
        'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em]',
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
        'px-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-gr/55 dark:text-white/28',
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
  return <div className={cn(glassCardClass, 'overflow-hidden rounded-[30px]', className)}>{children}</div>;
}
