import { getApps, initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { HttpsError, onCall, onRequest } from 'firebase-functions/v2/https';
import { defineSecret, defineString } from 'firebase-functions/params';
import Stripe from 'stripe';

if (!getApps().length) {
  initializeApp();
}

const db = getFirestore();

const stripeSecretKey = defineSecret('STRIPE_SECRET_KEY');
const stripeWebhookSecret = defineSecret('STRIPE_WEBHOOK_SECRET');
const appBaseUrl = defineString('APP_BASE_URL');
const proMonthlyPrice = defineString('STRIPE_PRICE_PRO_MONTHLY');
const proYearlyPrice = defineString('STRIPE_PRICE_PRO_YEARLY');

function getStripe() {
  return new Stripe(stripeSecretKey.value());
}

function billingRef(uid: string) {
  return db.doc(`users/${uid}/billing/current`);
}

function normalizeUrl(value: unknown, fallback: string) {
  const candidate = typeof value === 'string' && value.trim() ? value.trim() : fallback;
  try {
    return new URL(candidate).toString();
  } catch {
    throw new HttpsError('invalid-argument', 'URL invalida para o fluxo de cobranca.');
  }
}

function getAllowedPrices() {
  return [proMonthlyPrice.value(), proYearlyPrice.value()].filter(Boolean);
}

async function getOrCreateCustomer(stripe: Stripe, uid: string, email?: string, name?: string) {
  const ref = billingRef(uid);
  const snap = await ref.get();
  const existingCustomerId = snap.get('stripeCustomerId');
  if (typeof existingCustomerId === 'string' && existingCustomerId) {
    return existingCustomerId;
  }

  const customer = await stripe.customers.create({
    email,
    name,
    metadata: { firebaseUid: uid },
  });

  await ref.set({
    plan: 'free',
    status: 'none',
    stripeCustomerId: customer.id,
    updatedAt: FieldValue.serverTimestamp(),
  }, { merge: true });

  return customer.id;
}

async function findUidByStripeCustomer(customerId: string) {
  const snapshot = await db
    .collectionGroup('billing')
    .where('stripeCustomerId', '==', customerId)
    .limit(1)
    .get();

  const doc = snapshot.docs[0];
  return doc?.ref.parent.parent?.id || null;
}

async function updateBillingFromSubscription(stripe: Stripe, subscriptionId: string, fallbackUid?: string | null) {
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  const customerId = typeof subscription.customer === 'string'
    ? subscription.customer
    : subscription.customer.id;
  const uid = fallbackUid || subscription.metadata.firebaseUid || await findUidByStripeCustomer(customerId);

  if (!uid) return false;

  const status = subscription.status;
  const plan = status === 'active' || status === 'trialing' || status === 'past_due' || status === 'incomplete'
    ? 'pro'
    : 'free';
  const currentPeriodEnd = typeof (subscription as unknown as { current_period_end?: number }).current_period_end === 'number'
    ? new Date((subscription as unknown as { current_period_end: number }).current_period_end * 1000).toISOString()
    : null;

  await billingRef(uid).set({
    plan,
    status,
    stripeCustomerId: customerId,
    stripeSubscriptionId: subscription.id,
    currentPeriodEnd,
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
    updatedAt: FieldValue.serverTimestamp(),
  }, { merge: true });

  return true;
}

async function syncBillingFromCustomer(stripe: Stripe, uid: string, customerId: string) {
  const subscriptions = await stripe.subscriptions.list({
    customer: customerId,
    status: 'all',
    limit: 10,
    expand: ['data.default_payment_method'],
  });

  const subscription =
    subscriptions.data.find((item) => item.status === 'active' || item.status === 'trialing') ||
    subscriptions.data.find((item) => item.status === 'past_due' || item.status === 'incomplete') ||
    subscriptions.data[0];

  if (subscription) {
    await updateBillingFromSubscription(stripe, subscription.id, uid);
    return;
  }

  await billingRef(uid).set({
    plan: 'free',
    status: 'none',
    stripeCustomerId: customerId,
    stripeSubscriptionId: FieldValue.delete(),
    currentPeriodEnd: FieldValue.delete(),
    cancelAtPeriodEnd: false,
    updatedAt: FieldValue.serverTimestamp(),
  }, { merge: true });
}

export const createCheckoutSession = onCall({ secrets: [stripeSecretKey] }, async (request) => {
  const auth = request.auth;
  if (!auth?.uid) {
    throw new HttpsError('unauthenticated', 'Usuario autenticado e obrigatorio.');
  }
  const uid = auth.uid;

  const allowedPrices = getAllowedPrices();
  const priceId = typeof request.data?.priceId === 'string' ? request.data.priceId : proMonthlyPrice.value();
  if (!priceId || !allowedPrices.includes(priceId)) {
    throw new HttpsError('failed-precondition', 'Preco Stripe nao configurado ou nao permitido.');
  }

  const stripe = getStripe();
  const baseUrl = appBaseUrl.value() || 'http://localhost:3000';
  const successUrl = normalizeUrl(request.data?.successUrl, `${baseUrl}?billing=success`);
  const cancelUrl = normalizeUrl(request.data?.cancelUrl, `${baseUrl}?billing=cancelled`);
  const customerId = await getOrCreateCustomer(
    stripe,
    uid,
    auth.token.email as string | undefined,
    auth.token.name as string | undefined,
  );

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: successUrl,
    cancel_url: cancelUrl,
    allow_promotion_codes: true,
    metadata: { firebaseUid: uid },
    subscription_data: {
      metadata: { firebaseUid: uid },
    },
  });

  return { url: session.url };
});

export const createBillingPortalSession = onCall({ secrets: [stripeSecretKey] }, async (request) => {
  const uid = request.auth?.uid;
  if (!uid) {
    throw new HttpsError('unauthenticated', 'Usuario autenticado e obrigatorio.');
  }

  const snap = await billingRef(uid).get();
  const customerId = snap.get('stripeCustomerId');
  if (typeof customerId !== 'string' || !customerId) {
    throw new HttpsError('failed-precondition', 'Cliente Stripe ainda nao foi criado.');
  }

  const baseUrl = appBaseUrl.value() || 'http://localhost:3000';
  const returnUrl = normalizeUrl(request.data?.returnUrl, baseUrl);
  const stripe = getStripe();
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  });

  return { url: session.url };
});

export const refreshBillingStatus = onCall({ secrets: [stripeSecretKey] }, async (request) => {
  const uid = request.auth?.uid;
  if (!uid) {
    throw new HttpsError('unauthenticated', 'Usuario autenticado e obrigatorio.');
  }

  const snap = await billingRef(uid).get();
  const customerId = snap.get('stripeCustomerId');
  if (typeof customerId !== 'string' || !customerId) {
    return { synced: false, reason: 'missing_customer' };
  }

  const stripe = getStripe();
  await syncBillingFromCustomer(stripe, uid, customerId);

  return { synced: true };
});

export const stripeWebhook = onRequest({ secrets: [stripeSecretKey, stripeWebhookSecret] }, async (request, response) => {
  const signature = request.header('stripe-signature');
  if (!signature) {
    response.status(400).send('Missing stripe-signature header');
    return;
  }

  const stripe = getStripe();
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      (request as typeof request & { rawBody: Buffer }).rawBody,
      signature,
      stripeWebhookSecret.value(),
    );
  } catch (error) {
    response.status(400).send(error instanceof Error ? error.message : 'Invalid webhook payload');
    return;
  }

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const uid = session.metadata?.firebaseUid || null;
      const subscriptionId = typeof session.subscription === 'string'
        ? session.subscription
        : session.subscription?.id;

      if (subscriptionId) {
        await updateBillingFromSubscription(stripe, subscriptionId, uid);
      }
    }

    if (
      event.type === 'customer.subscription.created' ||
      event.type === 'customer.subscription.updated' ||
      event.type === 'customer.subscription.deleted'
    ) {
      const subscription = event.data.object as Stripe.Subscription;
      await updateBillingFromSubscription(stripe, subscription.id, subscription.metadata.firebaseUid);
    }

    if (event.type === 'invoice.paid' || event.type === 'invoice.payment_failed') {
      const invoice = event.data.object as Stripe.Invoice;
      const subscriptionId = typeof (invoice as unknown as { subscription?: string }).subscription === 'string'
        ? (invoice as unknown as { subscription: string }).subscription
        : null;

      if (subscriptionId) {
        await updateBillingFromSubscription(stripe, subscriptionId);
      }
    }

    response.status(200).send('ok');
  } catch (error) {
    console.error('[stripeWebhook] failed to process event', event.type, error);
    response.status(500).send('Webhook processing failed');
  }
});
