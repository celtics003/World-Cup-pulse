import Stripe from "stripe";

let stripeInstance: Stripe | null = null;

export function getStripe(): Stripe {
  if (!stripeInstance) {
    stripeInstance = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
      apiVersion: "2025-02-24.acacia",
      typescript: true,
    });
  }
  return stripeInstance;
}

export async function createCheckoutSession(
  customerId: string | null,
  priceId: string,
  userId: string,
  successUrl: string,
  cancelUrl: string
) {
  const stripe = getStripe();

  const sessionParams: Stripe.Checkout.SessionCreateParams = {
    mode: "subscription",
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: {
      user_id: userId,
    },
    subscription_data: {
      metadata: {
        user_id: userId,
      },
    },
  };

  if (customerId) {
    sessionParams.customer = customerId;
  }

  return stripe.checkout.sessions.create(sessionParams);
}

export async function createPortalSession(
  customerId: string,
  returnUrl: string
) {
  const stripe = getStripe();
  return stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  });
}

export async function getCustomerByEmail(email: string) {
  const stripe = getStripe();
  const customers = await stripe.customers.list({
    email,
    limit: 1,
  });
  return customers.data[0] || null;
}

export async function createCustomer(email: string, userId: string, name?: string) {
  const stripe = getStripe();
  return stripe.customers.create({
    email,
    name: name || "",
    metadata: {
      user_id: userId,
    },
  });
}

export async function cancelSubscription(subscriptionId: string) {
  const stripe = getStripe();
  return stripe.subscriptions.cancel(subscriptionId);
}

export async function getSubscription(subscriptionId: string) {
  const stripe = getStripe();
  return stripe.subscriptions.retrieve(subscriptionId);
}

export async function getProductPrices() {
  const stripe = getStripe();
  const prices = await stripe.prices.list({
    active: true,
    expand: ["data.product"],
    type: "recurring",
  });

  return prices.data.map((price) => {
    const product = price.product;
    const isExpandedProduct = typeof product !== "string" && "name" in product;
    return {
      id: price.id,
      productId: typeof product === "string" ? product : product.id,
      productName: isExpandedProduct ? product.name : "",
      productDescription: isExpandedProduct ? product.description : null,
      unitAmount: price.unit_amount!,
      currency: price.currency,
      interval: price.recurring?.interval || "month",
    };
  });
}

export function constructWebhookEvent(
  payload: string | Buffer,
  signature: string
) {
  const stripe = getStripe();
  return stripe.webhooks.constructEvent(
    payload,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET!
  );
}

export function getPlanFromPriceId(priceId: string): "premium" | "pro" | null {
  if (priceId === process.env.STRIPE_PREMIUM_PRICE_ID) return "premium";
  if (priceId === process.env.STRIPE_PRO_PRICE_ID) return "pro";
  return null;
}