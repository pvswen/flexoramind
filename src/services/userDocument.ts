// Only the backend can set account lifecycle, billing and privilege fields.
export const SERVER_OWNED_USER_FIELDS = new Set([
  'isDeveloper', 'isPro', 'plan', 'subscription', 'provider', 'customerId',
  'subscriptionId', 'providerSubscriptionStatus', 'stripeCustomerId',
  'stripeSubscriptionId', 'entitlements', 'deactivatedAt', 'deactivatedUntil',
  'scheduledDeletionDate', 'deletionStatus', 'dataSchemaVersion', 'dataMigrationLock',
]);

export function sanitizeForFirestore(value: unknown): unknown {
  if (value === undefined || typeof value === 'function' || typeof value === 'symbol') return undefined;
  if (typeof value === 'number') return Number.isFinite(value) ? value : undefined;
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(sanitizeForFirestore).filter(item => item !== undefined);
  if ('$$typeof' in value) return undefined;
  const next: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(value)) {
    if (key === 'icon') continue;
    const clean = sanitizeForFirestore(item);
    if (clean !== undefined) next[key] = clean;
  }
  return next;
}

export function writableUserDocument(value: object): Record<string, unknown> {
  const clean = sanitizeForFirestore(value) as Record<string, unknown>;
  for (const key of SERVER_OWNED_USER_FIELDS) delete clean[key];
  // Never send a legacy Base64 avatar back to Firestore.
  if (typeof clean.photoURL === 'string' && !isProfilePhotoUrl(clean.photoURL)) delete clean.photoURL;
  return clean;
}

export function isProfilePhotoUrl(value: string): boolean {
  return value === '' || (value.length <= 4096 && /^https:\/\//.test(value));
}

export function trustedDeveloper(document: unknown): boolean {
  return !!document && typeof document === 'object' && 'isDeveloper' in document && document.isDeveloper === true;
}
