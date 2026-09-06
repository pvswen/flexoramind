import React from 'react';
import { cn } from '../lib/utils';

export type PageHeroMetric = { icon?: React.ElementType; label: string; value: React.ReactNode; helper?: React.ReactNode; toneClassName?: string };
type PageHeroProps = {
  eyebrow: string; title?: string; description?: React.ReactNode; icon?: React.ElementType;
  metrics?: PageHeroMetric[]; actions?: React.ReactNode; meta?: React.ReactNode;
  children?: React.ReactNode; className?: string; accentClassName?: string;
};
export function PageHero({ eyebrow, title, description, metrics = [], actions, meta, children, className }: PageHeroProps) {
  return <header className={cn('ui-page-header', className)}>
    <div className="ui-page-heading">
      <div><p className="ui-eyebrow">{eyebrow}</p>{title && <h1>{title}</h1>}{description && <p className="ui-page-description">{description}</p>}{children}</div>
      {actions && <div className="ui-actions">{actions}</div>}
    </div>
    {meta && <div className="ui-section-meta">{meta}</div>}
    {metrics.length > 0 && <dl className="ui-metrics">{metrics.map(metric => <div key={metric.label}><dt>{metric.label}</dt><dd>{metric.value}</dd>{metric.helper && <p>{metric.helper}</p>}</div>)}</dl>}
  </header>;
}
