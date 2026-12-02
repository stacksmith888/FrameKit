// The payment provider boundary. A provider is a merchant of record (it charges, handles sales
// tax/VAT, invoices and refunds); FrameKit only creates checkouts and reacts to its webhooks.
// Implementations: polar.ts (default) and mock.ts (tests). Lemon Squeezy or another provider
// would implement the same interface.
import type { PaidTierId } from "@/lib/pricing";

export type CheckoutRequest = {
  tier: PaidTierId;
  /** Where the provider sends the buyer after paying; may contain {CHECKOUT_ID}. */
  successUrl: string;
  /** Where "back" goes from the hosted checkout. */
  returnUrl: string;
  /** Prefilled email (optional). */
  email?: string;
};

export type Checkout = { id: string; url: string };

/** Headers the provider signs webhooks with, lowercased names. */
export type WebhookHeaders = Record<string, string | undefined>;

export type PaidOrder = {
  providerOrderId: string;
  providerCustomerId: string | null;
  email: string;
  tier: PaidTierId;
  /** Smallest currency unit. */
  amount: number;
  currency: string;
};

/** Provider events FrameKit acts on, in provider-independent terms. */
export type PaymentEvent =
  | { kind: "order.paid"; eventId: string; order: PaidOrder }
  | { kind: "order.refunded"; eventId: string; providerOrderId: string }
  | { kind: "order.disputed"; eventId: string; providerOrderId: string }
  /** Signed and valid, but not one FrameKit handles. */
  | { kind: "ignored"; eventId: string; type: string };

export class WebhookVerificationError extends Error {
  constructor(reason: string) {
    super(`webhook verification failed: ${reason}`);
    this.name = "WebhookVerificationError";
  }
}

export interface PaymentProvider {
  readonly name: string;
  createCheckout(request: CheckoutRequest): Promise<Checkout>;
  /** Throws WebhookVerificationError unless the body is authentic and recent. */
  verifyWebhook(rawBody: string, headers: WebhookHeaders): void;
  /** Maps a verified webhook body to a PaymentEvent. */
  parseEvent(rawBody: string, headers: WebhookHeaders): PaymentEvent;
  /** A link where the customer sees their orders and receipts, if the provider has one. */
  customerPortalUrl?(providerCustomerId: string): Promise<string | null>;
}
