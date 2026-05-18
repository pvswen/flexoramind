export type BillingPlan = 'free' | 'pro';

export type BillingStatus =
  | 'none'
  | 'trialing'
  | 'active'
  | 'lifetime'
  | 'past_due'
  | 'canceled'
  | 'incomplete'
  | 'incomplete_expired'
  | 'paused'
  | 'unpaid';

export type BillingProvider = 'manual' | 'stripe' | 'asaas' | 'mercado_pago' | 'unknown';

export interface BillingSnapshot {
  plan: BillingPlan;
  status: BillingStatus;
  provider?: BillingProvider;
  customerId?: string;
  subscriptionId?: string;
  providerSubscriptionStatus?: string;
  source?: 'provider' | 'custom_claim' | 'manual' | 'fallback';
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  currentPeriodEnd?: string;
  cancelAtPeriodEnd?: boolean;
  updatedAt?: string;
}

export type Entitlements = {
  plan: BillingPlan;
  maxCustomThemes: number;
  maxCustomWorkouts: number;
  maxCustomMealsPerDay: number;
  maxAdvancedReminders: number;
  maxSupplementProtocols: number;
  maxGoals: number;
  historyDays: number;
  premiumThemes: boolean;
  premiumShareTemplates: boolean;
  removeShareWatermark: boolean;
  advancedAnalytics: boolean;
  exportReports: boolean;
};

export const DEFAULT_BILLING_SNAPSHOT: BillingSnapshot = {
  plan: 'free',
  status: 'none',
};

export const FREE_ENTITLEMENTS: Entitlements = {
  plan: 'free',
  maxCustomThemes: 1,
  maxCustomWorkouts: 2,
  maxCustomMealsPerDay: 2,
  maxAdvancedReminders: 2,
  maxSupplementProtocols: 1,
  maxGoals: 3,
  historyDays: 30,
  premiumThemes: false,
  premiumShareTemplates: false,
  removeShareWatermark: false,
  advancedAnalytics: false,
  exportReports: false,
};

export const PRO_ENTITLEMENTS: Entitlements = {
  plan: 'pro',
  maxCustomThemes: Number.POSITIVE_INFINITY,
  maxCustomWorkouts: Number.POSITIVE_INFINITY,
  maxCustomMealsPerDay: Number.POSITIVE_INFINITY,
  maxAdvancedReminders: Number.POSITIVE_INFINITY,
  maxSupplementProtocols: Number.POSITIVE_INFINITY,
  maxGoals: Number.POSITIVE_INFINITY,
  historyDays: Number.POSITIVE_INFINITY,
  premiumThemes: true,
  premiumShareTemplates: true,
  removeShareWatermark: true,
  advancedAnalytics: true,
  exportReports: true,
};

export function hasActiveProAccess(snapshot: BillingSnapshot) {
  if (snapshot.plan !== 'pro') return false;
  if (
    snapshot.status === 'active' ||
    snapshot.status === 'trialing' ||
    snapshot.status === 'lifetime'
  ) {
    return true;
  }

  if (snapshot.status === 'canceled' && snapshot.currentPeriodEnd) {
    const periodEnd = new Date(snapshot.currentPeriodEnd).getTime();
    return Number.isFinite(periodEnd) && periodEnd > Date.now();
  }

  return false;
}

export function getEntitlementsForBilling(snapshot: BillingSnapshot): Entitlements {
  return hasActiveProAccess(snapshot) ? PRO_ENTITLEMENTS : FREE_ENTITLEMENTS;
}

function isBillingPlan(value: unknown): value is BillingPlan {
  return value === 'free' || value === 'pro';
}

function isBillingStatus(value: unknown): value is BillingStatus {
  return (
    value === 'none' ||
    value === 'trialing' ||
    value === 'active' ||
    value === 'lifetime' ||
    value === 'past_due' ||
    value === 'canceled' ||
    value === 'incomplete' ||
    value === 'incomplete_expired' ||
    value === 'paused' ||
    value === 'unpaid'
  );
}

function optionalString(value: unknown) {
  return typeof value === 'string' && value.trim() ? value : undefined;
}

function normalizeProvider(value: unknown): BillingProvider | undefined {
  if (
    value === 'manual' ||
    value === 'stripe' ||
    value === 'asaas' ||
    value === 'mercado_pago' ||
    value === 'unknown'
  ) {
    return value;
  }
  return undefined;
}

function normalizeSource(value: unknown): BillingSnapshot['source'] {
  if (value === 'provider' || value === 'custom_claim' || value === 'manual' || value === 'fallback') {
    return value;
  }
  return undefined;
}

export function normalizeBillingSnapshot(data: unknown): BillingSnapshot {
  if (!data || typeof data !== 'object') return DEFAULT_BILLING_SNAPSHOT;

  const source = data as Record<string, unknown>;
  const plan = isBillingPlan(source.plan) ? source.plan : 'free';
  const status = isBillingStatus(source.status) ? source.status : 'none';
  const customerId = optionalString(source.customerId) || optionalString(source.stripeCustomerId);
  const subscriptionId = optionalString(source.subscriptionId) || optionalString(source.stripeSubscriptionId);

  return {
    plan,
    status,
    provider: normalizeProvider(source.provider),
    customerId,
    subscriptionId,
    providerSubscriptionStatus: optionalString(source.providerSubscriptionStatus),
    source: normalizeSource(source.source),
    stripeCustomerId: optionalString(source.stripeCustomerId),
    stripeSubscriptionId: optionalString(source.stripeSubscriptionId),
    currentPeriodEnd: optionalString(source.currentPeriodEnd),
    cancelAtPeriodEnd: source.cancelAtPeriodEnd === true,
    updatedAt: optionalString(source.updatedAt),
  };
}

export function formatEntitlementLimit(limit: number) {
  return Number.isFinite(limit) ? String(limit) : 'ilimitado';
}
