export function providerPlan(status: string): 'free' | 'pro' {
  // Cancellation at period end remains active at Stripe until that date.
  // No implicit grace period for unpaid or incomplete subscriptions.
  return status === 'active' || status === 'trialing' ? 'pro' : 'free';
}

export function billingEventDisposition(status: unknown, leaseUntil: number, now: number): 'processed' | 'busy' | 'claim' {
  if (status === 'processed') return 'processed';
  if (status === 'processing' && leaseUntil > now) return 'busy';
  return 'claim';
}

export function billingReturnUrl(value: unknown, fallback: string): string {
  const base = new URL(fallback);
  const url = new URL(typeof value === 'string' && value.trim() ? value : fallback);
  if (!['https:', 'http:'].includes(url.protocol) || url.origin !== base.origin || url.username || url.password) throw new Error('Invalid billing return origin');
  return url.toString();
}
