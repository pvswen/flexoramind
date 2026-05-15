import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { app, db, doc, onSnapshot } from '../firebase';
import { useAppContext } from '../context/AppContext';
import {
  DEFAULT_BILLING_SNAPSHOT,
  type BillingSnapshot,
  getEntitlementsForBilling,
  hasActiveProAccess,
  normalizeBillingSnapshot,
} from './entitlements';
import type { Entitlements } from './entitlements';
import type { FeatureId } from '../features/registry';

type UpgradeRequest = {
  feature: FeatureId;
  source?: string;
} | null;

type BillingContextValue = {
  snapshot: BillingSnapshot;
  entitlements: Entitlements;
  isPro: boolean;
  loading: boolean;
  error: string | null;
  upgradeRequest: UpgradeRequest;
  openCheckout: (priceId?: string) => Promise<void>;
  openBillingPortal: () => Promise<void>;
  openUpgrade: (feature: FeatureId, source?: string) => void;
  closeUpgrade: () => void;
};

const BillingContext = createContext<BillingContextValue | null>(null);

type BillingFunctionResponse = {
  url?: string;
};

const LIFETIME_PREMIUM_NAMES = ['pedro vinicius'];

function normalizePremiumName(value?: string) {
  return (value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function getReturnUrls() {
  if (typeof window === 'undefined') {
    return {
      successUrl: '',
      cancelUrl: '',
      returnUrl: '',
    };
  }

  const base = `${window.location.origin}${window.location.pathname}`;
  return {
    successUrl: `${base}?billing=success`,
    cancelUrl: `${base}?billing=cancelled`,
    returnUrl: base,
  };
}

async function callBillingUrlFunction(name: string, payload: Record<string, unknown>) {
  const functions = getFunctions(app);
  const callable = httpsCallable<Record<string, unknown>, BillingFunctionResponse>(functions, name);
  const result = await callable(payload);
  const url = result.data?.url;
  if (!url || typeof url !== 'string') {
    throw new Error('A sessão de cobrança não retornou um link válido.');
  }
  return url;
}

async function callBillingActionFunction(name: string, payload: Record<string, unknown> = {}) {
  const functions = getFunctions(app);
  const callable = httpsCallable<Record<string, unknown>, unknown>(functions, name);
  await callable(payload);
}

export function BillingProvider({ children }: { children: React.ReactNode }) {
  const { user, state } = useAppContext();
  const [snapshot, setSnapshot] = useState<BillingSnapshot>(DEFAULT_BILLING_SNAPSHOT);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [upgradeRequest, setUpgradeRequest] = useState<UpgradeRequest>(null);

  useEffect(() => {
    if (!user?.uid) {
      setSnapshot(DEFAULT_BILLING_SNAPSHOT);
      setLoading(false);
      setError(null);
      return undefined;
    }

    setLoading(true);
    const billingRef = doc(db, 'users', user.uid, 'billing', 'current');
    return onSnapshot(
      billingRef,
      (billingDoc) => {
        setSnapshot(normalizeBillingSnapshot(billingDoc.data()));
        setLoading(false);
        setError(null);
      },
      () => {
        setSnapshot(DEFAULT_BILLING_SNAPSHOT);
        setLoading(false);
        setError('Não foi possível carregar o estado da assinatura agora.');
      },
    );
  }, [user?.uid]);

  useEffect(() => {
    if (!user?.uid || typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);
    if (params.get('billing') !== 'success') return;

    let cancelled = false;
    callBillingActionFunction('refreshBillingStatus')
      .catch(() => {
        if (!cancelled) {
          setError('Pagamento recebido, mas a assinatura ainda esta sincronizando. Tente atualizar em instantes.');
        }
      })
      .finally(() => {
        params.delete('billing');
        const nextQuery = params.toString();
        const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}${window.location.hash}`;
        window.history.replaceState(window.history.state, '', nextUrl);
      });

    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  const hasLifetimePremium = useMemo(
    () => LIFETIME_PREMIUM_NAMES.includes(normalizePremiumName(state.name)),
    [state.name],
  );

  const effectiveSnapshot = useMemo<BillingSnapshot>(() => {
    if (!hasLifetimePremium) return snapshot;
    return {
      ...snapshot,
      plan: 'pro',
      status: 'lifetime',
      currentPeriodEnd: undefined,
      cancelAtPeriodEnd: false,
    };
  }, [hasLifetimePremium, snapshot]);

  const entitlements = useMemo(() => getEntitlementsForBilling(effectiveSnapshot), [effectiveSnapshot]);
  const isPro = useMemo(() => hasActiveProAccess(effectiveSnapshot), [effectiveSnapshot]);

  const openCheckout = useCallback(async (priceId?: string) => {
    if (hasLifetimePremium) {
      setError('Premium vitalicio ja esta ativo para este perfil.');
      return;
    }

    if (!user?.uid) {
      setError('Faça login para assinar o Pro.');
      return;
    }

    const selectedPriceId = priceId || import.meta.env.VITE_STRIPE_PRICE_PRO_MONTHLY;
    if (!selectedPriceId) {
      setError('Checkout ainda não configurado. Defina VITE_STRIPE_PRICE_PRO_MONTHLY.');
      return;
    }

    setError(null);
    const { successUrl, cancelUrl } = getReturnUrls();
    try {
      const url = await callBillingUrlFunction('createCheckoutSession', {
        priceId: selectedPriceId,
        successUrl,
        cancelUrl,
      });
      window.location.assign(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível abrir o checkout.');
    }
  }, [hasLifetimePremium, user?.uid]);

  const openBillingPortal = useCallback(async () => {
    if (hasLifetimePremium) {
      setError('Premium vitalicio ativo. Nao ha cobranca para gerenciar neste perfil.');
      return;
    }

    if (!user?.uid) {
      setError('Faça login para gerenciar sua assinatura.');
      return;
    }

    setError(null);
    const { returnUrl } = getReturnUrls();
    try {
      const url = await callBillingUrlFunction('createBillingPortalSession', { returnUrl });
      window.location.assign(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível abrir o portal de cobrança.');
    }
  }, [hasLifetimePremium, user?.uid]);

  const openUpgrade = useCallback((feature: FeatureId, source?: string) => {
    setError(null);
    setUpgradeRequest({ feature, source });
  }, []);

  const closeUpgrade = useCallback(() => {
    setUpgradeRequest(null);
  }, []);

  const value = useMemo<BillingContextValue>(() => ({
    snapshot: effectiveSnapshot,
    entitlements,
    isPro,
    loading,
    error,
    upgradeRequest,
    openCheckout,
    openBillingPortal,
    openUpgrade,
    closeUpgrade,
  }), [
    effectiveSnapshot,
    entitlements,
    isPro,
    loading,
    error,
    upgradeRequest,
    openCheckout,
    openBillingPortal,
    openUpgrade,
    closeUpgrade,
  ]);

  return <BillingContext.Provider value={value}>{children}</BillingContext.Provider>;
}

export function useBilling() {
  const context = useContext(BillingContext);
  if (!context) throw new Error('useBilling must be used within BillingProvider');
  return context;
}
