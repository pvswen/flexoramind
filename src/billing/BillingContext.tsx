import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { App as NativeApp } from '@capacitor/app';
import { getIdTokenResult } from 'firebase/auth';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { app, db, doc, onSnapshot } from '../firebase';
import { useAppContext } from '../context/AppContext';
import {
  DEFAULT_BILLING_SNAPSHOT,
  type BillingSnapshot,
  getEntitlementsForBilling,
  hasActiveProAccess,
  normalizeBillingSnapshot,
  PRO_ENTITLEMENTS,
} from './entitlements';
import type { Entitlements } from './entitlements';
import type { FeatureId } from '../features/registry';

/**
 * Acesso total para testes, sem travas nem cobrança. Antes era uma constante `true` publicada em produção:
 * ninguém conseguia assinar e quem pagava não via o botão de cancelar (B3).
 * Agora só liga com `VITE_TEMPORARY_FULL_ACCESS=true` no .env do build de testes.
 */
export const TEMPORARY_TEST_FULL_ACCESS = import.meta.env.VITE_TEMPORARY_FULL_ACCESS === 'true';

/**
 * Nos apps da Apple e do Google, assinatura digital comprada fora da loja leva à recusa (Apple 3.1.1).
 * Até haver compra dentro do app, a venda acontece só pela web.
 */
export const IN_APP_PURCHASE_AVAILABLE = !Capacitor.isNativePlatform();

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
  isPaymentConfigured: boolean;
  /** Há uma assinatura no Stripe para gerenciar (mesmo com acesso de testes ou de desenvolvedor ligado). */
  canManageSubscription: boolean;
  openCheckout: (priceId?: string) => Promise<void>;
  openBillingPortal: () => Promise<void>;
  openUpgrade: (feature: FeatureId, source?: string) => void;
  closeUpgrade: () => void;
};

const BillingContext = createContext<BillingContextValue | null>(null);

type BillingFunctionResponse = {
  url?: string;
};

function getReturnUrls() {
  if (typeof window === 'undefined') {
    return {
      successUrl: '',
      cancelUrl: '',
      returnUrl: '',
    };
  }

  const base = import.meta.env.VITE_APP_BASE_URL || (Capacitor.isNativePlatform() ? '' : `${window.location.origin}${window.location.pathname}`);
  if (!base || !/^https?:\/\//.test(base)) throw new Error('Configure VITE_APP_BASE_URL com o endereço público do aplicativo.');
  return {
    successUrl: `${base}?billing=success`,
    cancelUrl: `${base}?billing=cancelled`,
    returnUrl: base,
  };
}

async function openPaymentUrl(url: string) {
  if (Capacitor.isNativePlatform()) await Browser.open({ url });
  else window.location.assign(url);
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
  const { user, isDeveloper } = useAppContext();
  const [snapshot, setSnapshot] = useState<BillingSnapshot>(DEFAULT_BILLING_SNAPSHOT);
  const [claimSnapshot, setClaimSnapshot] = useState<BillingSnapshot | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [upgradeRequest, setUpgradeRequest] = useState<UpgradeRequest>(null);

  // Só quem tem cliente no Stripe precisa consultar a assinatura ao voltar para o app.
  const hasBillingCustomerRef = React.useRef(false);
  hasBillingCustomerRef.current = !!(snapshot.stripeCustomerId || snapshot.customerId || snapshot.provider === 'stripe');
  const portalOpenedRef = React.useRef(false);

  useEffect(() => {
    if (!user || !Capacitor.isNativePlatform()) return;
    let disposed = false;
    let lastRefresh = 0;
    const refresh = () => {
      if (!hasBillingCustomerRef.current && !portalOpenedRef.current) return;
      portalOpenedRef.current = false;
      if (disposed || Date.now() - lastRefresh < 10_000) return;
      lastRefresh = Date.now();
      void callBillingActionFunction('refreshBillingStatus').catch(() => {
        if (!disposed) setError('Não foi possível atualizar a assinatura. Tente novamente quando estiver conectado.');
      });
    };
    const appListener = NativeApp.addListener('appStateChange', ({ isActive }) => { if (isActive) refresh(); });
    const browserListener = Browser.addListener('browserFinished', refresh);
    return () => { disposed = true; void appListener.then(listener => listener.remove()); void browserListener.then(listener => listener.remove()); };
  }, [user?.uid]);

  useEffect(() => {
    if (!user?.uid) {
      setSnapshot(DEFAULT_BILLING_SNAPSHOT);
      setClaimSnapshot(null);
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
    if (!user?.uid) {
      setClaimSnapshot(null);
      return undefined;
    }

    let cancelled = false;
    // Força um token novo para que um Pro concedido manualmente apareça sem esperar até 1 hora.
    getIdTokenResult(user, true)
      .then((token) => {
        if (cancelled) return;
        const claims = token.claims as Record<string, unknown>;
        const hasManualPro =
          claims.flexoramindPro === true ||
          claims.isPro === true ||
          claims.billingPlan === 'pro' ||
          claims.plan === 'pro';

        setClaimSnapshot(hasManualPro ? {
          plan: 'pro',
          status: 'lifetime',
          provider: 'manual',
          source: 'custom_claim',
          updatedAt: token.issuedAtTime,
        } : null);
      })
      .catch(() => {
        if (!cancelled) setClaimSnapshot(null);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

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

  // Developer bypass & Test Mode bypass: if TEMPORARY_TEST_FULL_ACCESS is true or the user document has isDeveloper: true,
  // the account receives lifetime PRO entitlements without paywalls.
  const effectiveSnapshot = useMemo<BillingSnapshot>(() => {
    if (TEMPORARY_TEST_FULL_ACCESS || isDeveloper) {
      return {
        plan: 'pro',
        status: 'lifetime',
        provider: 'manual',
        source: 'manual',
        updatedAt: new Date().toISOString(),
      };
    }
    if (claimSnapshot && hasActiveProAccess(claimSnapshot)) return claimSnapshot;
    return snapshot;
  }, [claimSnapshot, isDeveloper, snapshot]);

  const entitlements = useMemo(
    () => ((TEMPORARY_TEST_FULL_ACCESS || isDeveloper) ? PRO_ENTITLEMENTS : getEntitlementsForBilling(effectiveSnapshot)),
    [effectiveSnapshot, isDeveloper],
  );
  const isPro = useMemo(() => (TEMPORARY_TEST_FULL_ACCESS || hasActiveProAccess(effectiveSnapshot)), [effectiveSnapshot]);

  const isPaymentConfigured = useMemo(
    () => IN_APP_PURCHASE_AVAILABLE && Boolean(import.meta.env.VITE_STRIPE_PRICE_PRO_MONTHLY),
    [],
  );
  const canManageSubscription = !!(snapshot.stripeCustomerId || snapshot.customerId || snapshot.stripeSubscriptionId || snapshot.subscriptionId);

  const openCheckout = useCallback(async (priceId?: string) => {
    if (!IN_APP_PURCHASE_AVAILABLE) {
      setError('A assinatura ainda não está disponível no app.');
      return;
    }
    if (effectiveSnapshot.status === 'lifetime') {
      setError('Premium vitalício já está ativo para este perfil.');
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

    setLoading(true);
    setError(null);
    try {
      const urls = getReturnUrls();
      const url = await callBillingUrlFunction('createCheckoutSession', {
        priceId: selectedPriceId,
        successUrl: urls.successUrl,
        cancelUrl: urls.cancelUrl,
      });
      await openPaymentUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível iniciar o checkout.');
    } finally {
      setLoading(false);
    }
  }, [effectiveSnapshot.status, user?.uid]);

  const openBillingPortal = useCallback(async () => {
    if (!user?.uid) {
      setError('Faça login para gerenciar a assinatura.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const urls = getReturnUrls();
      const url = await callBillingUrlFunction('createBillingPortalSession', {
        returnUrl: urls.returnUrl,
      });
      portalOpenedRef.current = true;
      await openPaymentUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível abrir o portal de cobrança.');
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  const openUpgrade = useCallback((feature: FeatureId, source?: string) => {
    if (TEMPORARY_TEST_FULL_ACCESS || hasActiveProAccess(effectiveSnapshot)) return;
    setError(null);
    setUpgradeRequest({ feature, source });
  }, [effectiveSnapshot]);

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
    isPaymentConfigured,
    canManageSubscription,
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
    isPaymentConfigured,
    canManageSubscription,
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
