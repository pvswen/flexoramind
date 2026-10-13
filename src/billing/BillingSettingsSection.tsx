import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, CreditCard, Crown, ExternalLink, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { formatEntitlementLimit } from './entitlements';
import { useBilling, TEMPORARY_TEST_FULL_ACCESS } from './BillingContext';

function formatBillingDate(value?: string) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function BillingSettingsSection() {
  const {
    snapshot,
    entitlements,
    isPro,
    loading,
    error,
    openCheckout,
    openBillingPortal,
    canManageSubscription,
    isPaymentConfigured,
  } = useBilling();
  const [action, setAction] = useState<'checkout' | 'portal' | null>(null);
  const periodEnd = formatBillingDate(snapshot.currentPeriodEnd);

  const statusLabel = TEMPORARY_TEST_FULL_ACCESS
    ? 'Modo de Testes Completo'
    : snapshot.status === 'active' ? 'Ativo' :
    snapshot.status === 'trialing' ? 'Teste ativo' :
    snapshot.status === 'lifetime' ? 'Vitalício' :
    snapshot.status === 'past_due' ? 'Pagamento pendente' :
    snapshot.status === 'canceled' ? 'Cancelado' :
    snapshot.status === 'incomplete' ? 'Incompleto' :
    snapshot.status === 'incomplete_expired' ? 'Expirado' :
    snapshot.status === 'paused' ? 'Pausado' :
    snapshot.status === 'unpaid' ? 'Pagamento em aberto' :
    'Gratuito';

  return (
    <div className="p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl', isPro ? 'bg-gd text-white' : 'bg-gd/10 text-gd')}>
            {isPro ? <Crown size={19} /> : <CreditCard size={18} />}
          </div>
          <div>
            <p className="text-xs font-black text-gr/60 dark:text-white/35">Plano atual</p>
            <h3 className="mt-0.5 text-base font-black text-dk dark:text-white">
              {TEMPORARY_TEST_FULL_ACCESS ? 'FlexoraMind Pro (Ambiente de Testes)' : isPro ? 'FlexoraMind Pro' : 'FlexoraMind Free'}
            </h3>
            <p className="mt-1 text-xs font-semibold text-gr dark:text-white/50">
              {TEMPORARY_TEST_FULL_ACCESS
                ? 'Todos os recursos e limites Pro desbloqueados temporariamente para testes'
                : loading ? 'Sincronizando assinatura...' : statusLabel}
              {!TEMPORARY_TEST_FULL_ACCESS && periodEnd ? ` • período até ${periodEnd}` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:min-w-[190px]">
          {/* Quem tem assinatura no Stripe sempre vê "Gerenciar", mesmo com o acesso de testes ligado (B3, M12). */}
          {canManageSubscription && (TEMPORARY_TEST_FULL_ACCESS || !isPro || snapshot.status === 'lifetime') && (
            <button
              type="button"
              disabled={action === 'portal'}
              onClick={async () => {
                setAction('portal');
                await openBillingPortal();
                setAction(null);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-gd/30 px-4 py-2.5 text-sm font-black text-gd transition-all hover:bg-gd/10 disabled:opacity-60"
            >
              {action === 'portal' ? <Loader2 size={16} className="animate-spin" /> : <ExternalLink size={16} />}
              Gerenciar assinatura
            </button>
          )}
          {TEMPORARY_TEST_FULL_ACCESS ? (
            <div className="inline-flex items-center justify-center gap-2 rounded-2xl border border-gd/30 bg-gd/10 px-4 py-2.5 text-xs font-black text-gd shadow-sm">
              <Crown size={15} />
              Acesso Total Liberado
            </div>
          ) : isPro && snapshot.status === 'lifetime' ? (
            <button
              type="button"
              disabled
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gd px-4 py-2.5 text-sm font-black text-white shadow-lg shadow-gd/20 opacity-90"
            >
              <Crown size={16} />
              Premium vitalício
            </button>
          ) : isPro ? (
            <button
              type="button"
              disabled={action === 'portal'}
              onClick={async () => {
                setAction('portal');
                await openBillingPortal();
                setAction(null);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gd px-4 py-2.5 text-sm font-black text-white shadow-lg shadow-gd/20 transition-all hover:bg-gm disabled:opacity-60"
            >
              {action === 'portal' ? <Loader2 size={16} className="animate-spin" /> : <ExternalLink size={16} />}
              Gerenciar
            </button>
          ) : !isPaymentConfigured ? null : (
            <button
              type="button"
              disabled={action === 'checkout'}
              onClick={async () => {
                setAction('checkout');
                await openCheckout();
                setAction(null);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gd px-4 py-2.5 text-sm font-black text-white shadow-lg shadow-gd/20 transition-all hover:bg-gm disabled:opacity-60"
            >
              {action === 'checkout' ? <Loader2 size={16} className="animate-spin" /> : <Crown size={16} />}
              Assinar Pro
            </button>
          )}
        </div>
      </div>

      {snapshot.cancelAtPeriodEnd && (
        <div className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-500/20 bg-amber-500/10 px-3 py-2.5 text-xs font-bold text-amber-600 dark:text-amber-300">
          <AlertTriangle size={15} className="mt-0.5 shrink-0" />
          Sua assinatura está marcada para cancelamento no fim do período.
        </div>
      )}

      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-2xl border border-red-500/20 bg-red-500/10 px-3 py-2.5 text-xs font-bold text-red-500">
          <AlertTriangle size={15} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {[
          `Temas: ${formatEntitlementLimit(entitlements.maxCustomThemes)} personalizados`,
          `Treinos: ${formatEntitlementLimit(entitlements.maxCustomWorkouts)} personalizados`,
          `Refeições: ${formatEntitlementLimit(entitlements.maxCustomMealsPerDay)} por dia`,
          `Lembretes: ${formatEntitlementLimit(entitlements.maxAdvancedReminders)} personalizados`,
          `Suplementos: ${formatEntitlementLimit(entitlements.maxSupplementProtocols)} protocolos`,
        ].map((item) => (
          <div key={item} className="flex items-center gap-2 rounded-2xl border border-black/6 bg-black/[0.025] px-3 py-2 text-[12.5px] font-bold text-gr dark:border-white/8 dark:bg-white/[0.03] dark:text-white/55">
            <CheckCircle2 size={14} className="shrink-0 text-emerald-500" />
            <span>{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
