export type BillingPlan = 'free' | 'pro';

export type BillingStatus =
  | 'none'
  | 'trialing'
  | 'active'
  | 'lifetime'
  | 'past_due'
  | 'canceled'
  | 'incomplete';

export interface BillingSnapshot {
  plan: BillingPlan;
  status: BillingStatus;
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
  historyDays: Number.POSITIVE_INFINITY,
  premiumThemes: true,
  premiumShareTemplates: true,
  removeShareWatermark: true,
  advancedAnalytics: true,
  exportReports: true,
};

export function hasActiveProAccess(snapshot: BillingSnapshot) {
  return snapshot.plan === 'pro' && (
    snapshot.status === 'active' ||
    snapshot.status === 'trialing' ||
    snapshot.status === 'lifetime'
  );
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
    value === 'incomplete'
  );
}

function optionalString(value: unknown) {
  return typeof value === 'string' && value.trim() ? value : undefined;
}

export function normalizeBillingSnapshot(data: unknown): BillingSnapshot {
  if (!data || typeof data !== 'object') return DEFAULT_BILLING_SNAPSHOT;

  const source = data as Record<string, unknown>;
  const plan = isBillingPlan(source.plan) ? source.plan : 'free';
  const status = isBillingStatus(source.status) ? source.status : 'none';

  return {
    plan,
    status,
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
