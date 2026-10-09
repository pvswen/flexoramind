import React from 'react';
import { Lock, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';
import { canUseFeature, getFeatureDefinition, type FeatureId } from '../features/registry';
import { useBilling } from './BillingContext';

export function PremiumGate({
  feature,
  mode = 'block',
  current = 0,
  children,
  fallback,
  className,
}: {
  feature: FeatureId;
  mode?: 'soft' | 'block' | 'limit';
  current?: number;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  className?: string;
}) {
  const { entitlements, openUpgrade } = useBilling();
  const definition = getFeatureDefinition(feature);
  const allowed = mode === 'soft' || canUseFeature(feature, entitlements, current);

  if (allowed) return <>{children}</>;
  if (fallback) return <>{fallback}</>;

  return (
    <button
      type="button"
      onClick={() => openUpgrade(feature, 'premium-gate')}
      className={cn(
        'flex w-full items-center justify-between gap-3 rounded-2xl border border-gd/20 bg-gd/8 px-4 py-3 text-left transition-all hover:bg-gd/12',
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gd/12 text-gd">
          <Lock size={16} />
        </span>
        <div>
          <p className="text-sm font-black text-dk dark:text-white">{definition.label}</p>
          <p className="mt-0.5 text-[12.5px] leading-snug text-gr dark:text-white/50">{definition.description}</p>
        </div>
      </div>
      <Sparkles size={16} className="shrink-0 text-gd" />
    </button>
  );
}

export function usePremiumAction(feature: FeatureId, current = 0) {
  const { entitlements, openUpgrade } = useBilling();

  return React.useCallback(() => {
    if (canUseFeature(feature, entitlements, current)) return true;
    openUpgrade(feature, 'premium-action');
    return false;
  }, [current, entitlements, feature, openUpgrade]);
}
