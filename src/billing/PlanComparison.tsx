import React from 'react';
import { CheckCircle2, Crown, Lock, ShieldCheck } from 'lucide-react';
import { cn } from '../lib/utils';
import { FREE_ENTITLEMENTS, PRO_ENTITLEMENTS, formatEntitlementLimit } from './entitlements';
import { useBilling } from './BillingContext';

type PlanComparisonProps = {
  compact?: boolean;
  showCta?: boolean;
  className?: string;
};

const FREE_ITEMS = [
  'Modo Crise completo',
  'Diário, check-ins e sono básicos',
  `${FREE_ENTITLEMENTS.maxCustomThemes} tema personalizado`,
  `${FREE_ENTITLEMENTS.maxCustomWorkouts} treinos personalizados`,
  `${FREE_ENTITLEMENTS.maxCustomMealsPerDay} refeições personalizadas por dia`,
  `${FREE_ENTITLEMENTS.maxAdvancedReminders} lembretes personalizados`,
  `${FREE_ENTITLEMENTS.maxSupplementProtocols} protocolo de suplemento`,
];

const PRO_ITEMS = [
  'Temas premium e personalizados ilimitados',
  'Treinos e refeições sem limite definido',
  'Templates premium e cards sem marca do app',
  'Histórico expandido',
  'Relatórios avançados com correlações',
  'Exportação CSV/JSON de progresso',
  'Protocolos e lembretes avançados',
];

function PlanCard({
  title,
  badge,
  items,
  active,
  pro,
}: {
  title: string;
  badge: string;
  items: string[];
  active: boolean;
  pro?: boolean;
}) {
  return (
    <div
      className={cn(
        'rounded-3xl border p-4 transition-all',
        pro
          ? 'border-gd/25 bg-gd/[0.06] shadow-lg shadow-gd/10'
          : 'border-black/6 bg-black/[0.025] dark:border-white/8 dark:bg-white/[0.03]',
        active && 'ring-2 ring-gd/35',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gr/60 dark:text-white/35">{badge}</p>
          <h3 className="mt-1 text-lg font-black text-dk dark:text-white">{title}</h3>
        </div>
        <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl', pro ? 'bg-gd text-white' : 'bg-black/5 text-gr dark:bg-white/8')}>
          {pro ? <Crown size={18} /> : <ShieldCheck size={18} />}
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {items.map((item) => (
          <div key={item} className="flex items-start gap-2 text-xs font-semibold leading-relaxed text-gr dark:text-white/58">
            <CheckCircle2 size={15} className={cn('mt-0.5 shrink-0', pro ? 'text-gd' : 'text-emerald-500')} />
            <span>{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PlanComparison({ compact = false, showCta = true, className }: PlanComparisonProps) {
  const { isPro, entitlements, openCheckout, loading } = useBilling();

  return (
    <section className={cn('space-y-4', className)}>
      {!compact && (
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gd">Comparar planos</p>
          <h2 className="mt-1 text-xl font-black text-dk dark:text-white">Free forte, Pro mais profundo</h2>
          <p className="mt-1 text-sm leading-relaxed text-gr dark:text-white/55">
            O plano gratuito preserva o uso essencial. O Pro amplia personalização, histórico, relatórios e exportações.
          </p>
        </div>
      )}

      <div className={cn('grid gap-3', compact ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2')}>
        <PlanCard title="FlexoraMind Free" badge={isPro ? 'Incluído' : 'Seu plano atual'} items={FREE_ITEMS} active={!isPro} />
        <PlanCard title="FlexoraMind Pro" badge={isPro ? 'Ativo' : 'Upgrade'} items={PRO_ITEMS} active={isPro} pro />
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          `Temas: ${formatEntitlementLimit(entitlements.maxCustomThemes)}`,
          `Treinos: ${formatEntitlementLimit(entitlements.maxCustomWorkouts)}`,
          `Histórico: ${formatEntitlementLimit(entitlements.historyDays)} dias`,
          entitlements.exportReports ? 'Exportação ativa' : 'Exportação Pro',
        ].map((item) => (
          <div key={item} className="rounded-2xl border border-black/6 bg-black/[0.025] px-3 py-2 text-[11px] font-black text-gr dark:border-white/8 dark:bg-white/[0.03] dark:text-white/55">
            {item}
          </div>
        ))}
      </div>

      {showCta && !isPro && (
        <button
          type="button"
          disabled={loading}
          onClick={() => void openCheckout()}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gd px-5 py-3 text-sm font-black text-white shadow-lg shadow-gd/25 transition hover:bg-gm disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          <Crown size={17} />
          Assinar Pro
        </button>
      )}

      {showCta && isPro && (
        <div className="inline-flex items-center gap-2 rounded-2xl border border-gd/25 bg-gd/10 px-4 py-2 text-xs font-black text-gd">
          <Lock size={14} />
          Recursos Pro liberados
        </div>
      )}
    </section>
  );
}
