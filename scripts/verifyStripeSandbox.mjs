import { createRequire } from 'node:module';
import { config } from 'dotenv';

config({ quiet: true });
const require = createRequire(new URL('../functions/package.json', import.meta.url));
const Stripe = require('stripe');
const key = process.env.STRIPE_SECRET_KEY;
if (!/^(sk|rk)_test_/.test(key || '')) throw new Error('Set a Stripe Sandbox/test key in STRIPE_SECRET_KEY. Live keys are refused.');
const endpointUrl = process.env.STRIPE_WEBHOOK_URL;
if (!endpointUrl || new URL(endpointUrl).protocol !== 'https:') throw new Error('Set STRIPE_WEBHOOK_URL to the deployed HTTPS Sandbox webhook.');
const stripe = new Stripe(key, { timeout: 20000, maxNetworkRetries: 1 });
const requiredEvents = ['checkout.session.completed', 'customer.subscription.created', 'customer.subscription.updated', 'customer.subscription.deleted', 'invoice.paid', 'invoice.payment_failed'];
const issues = [];
try {
  const prices = [];
  for (const [suffix, interval] of [['MONTHLY', 'month'], ['YEARLY', 'year']]) {
    const id = process.env[`STRIPE_PRICE_PRO_${suffix}`] || process.env[`VITE_STRIPE_PRICE_PRO_${suffix}`];
    if (!/^price_[a-zA-Z0-9]+$/.test(id || '')) { issues.push(`Missing/invalid ${suffix} price ID.`); continue; }
    const price = await stripe.prices.retrieve(id);
    prices.push(price);
    if (price.livemode || !price.active || price.type !== 'recurring' || price.recurring?.interval !== interval || price.recurring?.interval_count !== 1 || !(price.unit_amount > 0)) issues.push(`${suffix} price must be active, test-only, paid and recurring every ${interval}.`);
  }
  if (prices.length === 2 && prices[0].currency !== prices[1].currency) issues.push('Monthly and yearly currencies differ.');
  let portalReady = false;
  for await (const portal of stripe.billingPortal.configurations.list({ active: true, limit: 100 })) {
    if (portal.is_default && !portal.livemode && portal.features.subscription_cancel.enabled) portalReady = true;
  }
  if (!portalReady) issues.push('Enable cancellation in the default active Sandbox customer portal.');
  let endpointReady = false;
  for await (const endpoint of stripe.webhookEndpoints.list({ limit: 100 })) {
    if (endpoint.url !== endpointUrl || endpoint.livemode || endpoint.status !== 'enabled') continue;
    endpointReady = requiredEvents.every(event => endpoint.enabled_events.includes('*') || endpoint.enabled_events.includes(event));
  }
  if (!endpointReady) issues.push('No enabled Sandbox webhook at STRIPE_WEBHOOK_URL with all required events.');
  console.log(JSON.stringify({ sandboxConfigurationReady: issues.length === 0, issues, scope: 'Read-only Stripe API checks. Does not test Checkout UI, payment, webhook delivery/signature or Firestore updates.' }, null, 2));
  if (issues.length) process.exitCode = 1;
} catch (error) {
  console.error(JSON.stringify({ error: 'Stripe verification failed', type: error.type || error.name, code: error.code || null, statusCode: error.statusCode || null }));
  process.exitCode = 1;
}
