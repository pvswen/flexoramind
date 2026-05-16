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

type BillingProviderName = 'stripe';
type NormalizedBillingStatus =
  | 'none'
  | 'trialing'
  | 'active'
  | 'past_due'
  | 'canceled'
  | 'incomplete'
  | 'incomplete_expired'
  | 'paused'
  | 'unpaid';

type CheckoutPayload = {
  priceId?: unknown;
  successUrl?: unknown;
  cancelUrl?: unknown;
};

type PortalPayload = {
  returnUrl?: unknown;
};

type AuthIdentity = {
  uid: string;
  email?: string;
  name?: string;
};

type PaymentProviderAdapter<TEvent = unknown> = {
  name: BillingProviderName;
  createCheckoutSession(identity: AuthIdentity, payload: CheckoutPayload): Promise<{ url: string | null }>;
  createBillingPortalSession(uid: string, payload: PortalPayload): Promise<{ url: string | null }>;
  refreshBillingStatus(uid: string): Promise<{ synced: boolean; reason?: string }>;
  constructWebhookEvent(rawBody: Buffer, signature: string): TEvent;
  getWebhookEventId(event: TEvent): string;
  getWebhookEventType(event: TEvent): string;
  handleWebhookEvent(event: TEvent): Promise<void>;
};

function billingRef(uid: string) {
  return db.doc(`users/${uid}/billing/current`);
}

function billingEventRef(provider: BillingProviderName, eventId: string) {
  return db.doc(`billingEvents/${provider}_${eventId}`);
}

function normalizeUrl(value: unknown, fallback: string) {
  const candidate = typeof value === 'string' && value.trim() ? value.trim() : fallback;
  try {
    return new URL(candidate).toString();
  } catch {
    throw new HttpsError('invalid-argument', 'URL inválida para o fluxo de cobrança.');
  }
}

function getAllowedPrices() {
  return [proMonthlyPrice.value(), proYearlyPrice.value()].filter(Boolean);
}

function normalizeStripeStatus(status: Stripe.Subscription.Status): NormalizedBillingStatus {
  if (
    status === 'trialing' ||
    status === 'active' ||
    status === 'past_due' ||
    status === 'canceled' ||
    status === 'incomplete' ||
    status === 'incomplete_expired' ||
    status === 'paused' ||
    status === 'unpaid'
  ) {
    return status;
  }
  return 'none';
}

function planForProviderStatus(status: NormalizedBillingStatus) {
  return status === 'active' || status === 'trialing' || status === 'past_due' || status === 'incomplete'
    ? 'pro'
    : 'free';
}

async function claimBillingEvent(provider: BillingProviderName, eventId: string, type: string) {
  const ref = billingEventRef(provider, eventId);
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const status = snap.exists ? snap.get('status') : null;
    if (status === 'processed' || status === 'processing') return false;

    tx.set(ref, {
      provider,
      providerEventId: eventId,
      type,
      status: 'processing',
      attempts: (Number(snap.get('attempts')) || 0) + 1,
      processingStartedAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    }, { merge: true });

    return true;
  });
}

async function markBillingEventProcessed(provider: BillingProviderName, eventId: string) {
  await billingEventRef(provider, eventId).set({
    status: 'processed',
    processedAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
    lastError: FieldValue.delete(),
  }, { merge: true });
}

async function markBillingEventFailed(provider: BillingProviderName, eventId: string, error: unknown) {
  await billingEventRef(provider, eventId).set({
    status: 'failed',
    lastError: error instanceof Error ? error.message : String(error),
    failedAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  }, { merge: true });
}

class StripePaymentProvider implements PaymentProviderAdapter<Stripe.Event> {
  readonly name = 'stripe' as const;

  private getStripe() {
    return new Stripe(stripeSecretKey.value());
  }

  private async getExistingCustomerId(uid: string) {
    const snap = await billingRef(uid).get();
    const customerId = snap.get('customerId') || snap.get('stripeCustomerId');
    return typeof customerId === 'string' && customerId ? customerId : null;
  }

  private async getOrCreateCustomer(identity: AuthIdentity) {
    const existingCustomerId = await this.getExistingCustomerId(identity.uid);
    if (existingCustomerId) return existingCustomerId;

    const customer = await this.getStripe().customers.create({
      email: identity.email,
      name: identity.name,
      metadata: { firebaseUid: identity.uid },
    });

    await billingRef(identity.uid).set({
      provider: this.name,
      plan: 'free',
      status: 'none',
      source: 'provider',
      customerId: customer.id,
      updatedAt: FieldValue.serverTimestamp(),
    }, { merge: true });

    return customer.id;
  }

  private async findUidByCustomer(customerId: string) {
    const byNeutralId = await db
      .collectionGroup('billing')
      .where('customerId', '==', customerId)
      .limit(1)
      .get();

    const neutralDoc = byNeutralId.docs[0];
    if (neutralDoc?.ref.parent.parent?.id) return neutralDoc.ref.parent.parent.id;

    const byLegacyId = await db
      .collectionGroup('billing')
      .where('stripeCustomerId', '==', customerId)
      .limit(1)
      .get();

    const legacyDoc = byLegacyId.docs[0];
    return legacyDoc?.ref.parent.parent?.id || null;
  }

  private async updateBillingFromSubscription(subscriptionId: string, fallbackUid?: string | null) {
    const stripe = this.getStripe();
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    const customerId = typeof subscription.customer === 'string'
      ? subscription.customer
      : subscription.customer.id;
    const uid = fallbackUid || subscription.metadata.firebaseUid || await this.findUidByCustomer(customerId);

    if (!uid) return false;

    const status = normalizeStripeStatus(subscription.status);
    const currentPeriodEnd = typeof (subscription as unknown as { current_period_end?: number }).current_period_end === 'number'
      ? new Date((subscription as unknown as { current_period_end: number }).current_period_end * 1000).toISOString()
      : null;

    await billingRef(uid).set({
      provider: this.name,
      plan: planForProviderStatus(status),
      status,
      providerSubscriptionStatus: subscription.status,
      source: 'provider',
      customerId,
      subscriptionId: subscription.id,
      stripeCustomerId: FieldValue.delete(),
      stripeSubscriptionId: FieldValue.delete(),
      currentPeriodEnd,
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
      updatedAt: FieldValue.serverTimestamp(),
    }, { merge: true });

    return true;
  }

  private async syncBillingFromCustomer(uid: string, customerId: string) {
    const subscriptions = await this.getStripe().subscriptions.list({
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
      await this.updateBillingFromSubscription(subscription.id, uid);
      return;
    }

    await billingRef(uid).set({
      provider: this.name,
      plan: 'free',
      status: 'none',
      source: 'provider',
      customerId,
      subscriptionId: FieldValue.delete(),
      currentPeriodEnd: FieldValue.delete(),
      cancelAtPeriodEnd: false,
      updatedAt: FieldValue.serverTimestamp(),
    }, { merge: true });
  }

  async createCheckoutSession(identity: AuthIdentity, payload: CheckoutPayload) {
    const allowedPrices = getAllowedPrices();
    const priceId = typeof payload.priceId === 'string' ? payload.priceId : proMonthlyPrice.value();
    if (!priceId || !allowedPrices.includes(priceId)) {
      throw new HttpsError('failed-precondition', 'Preço Stripe não configurado ou não permitido.');
    }

    const baseUrl = appBaseUrl.value() || 'http://localhost:3000';
    const successUrl = normalizeUrl(payload.successUrl, `${baseUrl}?billing=success`);
    const cancelUrl = normalizeUrl(payload.cancelUrl, `${baseUrl}?billing=cancelled`);
    const customerId = await this.getOrCreateCustomer(identity);

    const session = await this.getStripe().checkout.sessions.create({
      mode: 'subscription',
      customer: customerId,
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: successUrl,
      cancel_url: cancelUrl,
      allow_promotion_codes: true,
      metadata: { firebaseUid: identity.uid, provider: this.name },
      subscription_data: {
        metadata: { firebaseUid: identity.uid, provider: this.name },
      },
    });

    return { url: session.url };
  }

  async createBillingPortalSession(uid: string, payload: PortalPayload) {
    const customerId = await this.getExistingCustomerId(uid);
    if (!customerId) {
      throw new HttpsError('failed-precondition', 'Cliente Stripe ainda não foi criado.');
    }

    const baseUrl = appBaseUrl.value() || 'http://localhost:3000';
    const returnUrl = normalizeUrl(payload.returnUrl, baseUrl);
    const session = await this.getStripe().billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    });

    return { url: session.url };
  }

  async refreshBillingStatus(uid: string) {
    const customerId = await this.getExistingCustomerId(uid);
    if (!customerId) return { synced: false, reason: 'missing_customer' };

    await this.syncBillingFromCustomer(uid, customerId);
    return { synced: true };
  }

  constructWebhookEvent(rawBody: Buffer, signature: string) {
    return this.getStripe().webhooks.constructEvent(rawBody, signature, stripeWebhookSecret.value());
  }

  getWebhookEventId(event: Stripe.Event) {
    return event.id;
  }

  getWebhookEventType(event: Stripe.Event) {
    return event.type;
  }

  async handleWebhookEvent(event: Stripe.Event) {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const uid = session.metadata?.firebaseUid || null;
      const subscriptionId = typeof session.subscription === 'string'
        ? session.subscription
        : session.subscription?.id;

      if (subscriptionId) {
        await this.updateBillingFromSubscription(subscriptionId, uid);
      }
    }

    if (
      event.type === 'customer.subscription.created' ||
      event.type === 'customer.subscription.updated' ||
      event.type === 'customer.subscription.deleted'
    ) {
      const subscription = event.data.object as Stripe.Subscription;
      await this.updateBillingFromSubscription(subscription.id, subscription.metadata.firebaseUid);
    }

    if (event.type === 'invoice.paid' || event.type === 'invoice.payment_failed') {
      const invoice = event.data.object as Stripe.Invoice;
      const subscriptionId = typeof (invoice as unknown as { subscription?: string }).subscription === 'string'
        ? (invoice as unknown as { subscription: string }).subscription
        : null;

      if (subscriptionId) {
        await this.updateBillingFromSubscription(subscriptionId);
      }
    }
  }
}

const stripeProvider = new StripePaymentProvider();

export const createCheckoutSession = onCall({ secrets: [stripeSecretKey] }, async (request) => {
  const auth = request.auth;
  if (!auth?.uid) {
    throw new HttpsError('unauthenticated', 'Usuário autenticado é obrigatório.');
  }

  return stripeProvider.createCheckoutSession({
    uid: auth.uid,
    email: auth.token.email as string | undefined,
    name: auth.token.name as string | undefined,
  }, request.data || {});
});

export const createBillingPortalSession = onCall({ secrets: [stripeSecretKey] }, async (request) => {
  const uid = request.auth?.uid;
  if (!uid) {
    throw new HttpsError('unauthenticated', 'Usuário autenticado é obrigatório.');
  }

  return stripeProvider.createBillingPortalSession(uid, request.data || {});
});

export const refreshBillingStatus = onCall({ secrets: [stripeSecretKey] }, async (request) => {
  const uid = request.auth?.uid;
  if (!uid) {
    throw new HttpsError('unauthenticated', 'Usuário autenticado é obrigatório.');
  }

  return stripeProvider.refreshBillingStatus(uid);
});

export const stripeWebhook = onRequest({ secrets: [stripeSecretKey, stripeWebhookSecret] }, async (request, response) => {
  const signature = request.header('stripe-signature');
  if (!signature) {
    response.status(400).send('Missing stripe-signature header');
    return;
  }

  let event: Stripe.Event;
  try {
    event = stripeProvider.constructWebhookEvent(
      (request as typeof request & { rawBody: Buffer }).rawBody,
      signature,
    );
  } catch (error) {
    response.status(400).send(error instanceof Error ? error.message : 'Invalid webhook payload');
    return;
  }

  const eventId = stripeProvider.getWebhookEventId(event);
  const eventType = stripeProvider.getWebhookEventType(event);

  try {
    const shouldProcess = await claimBillingEvent(stripeProvider.name, eventId, eventType);
    if (!shouldProcess) {
      response.status(200).send('duplicate');
      return;
    }

    await stripeProvider.handleWebhookEvent(event);
    await markBillingEventProcessed(stripeProvider.name, eventId);
    response.status(200).send('ok');
  } catch (error) {
    await markBillingEventFailed(stripeProvider.name, eventId, error);
    console.error('[stripeWebhook] failed to process event', eventType, error);
    response.status(500).send('Webhook processing failed');
  }
});
