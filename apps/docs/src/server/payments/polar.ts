import "server-only";
// Polar (https://polar.sh), merchant of record. REST API v1:
//   POST /v1/checkouts/            create a checkout session → { id, url }
//   POST /v1/customer-sessions/    customer portal link → { customer_portal_url }
// Webhooks are Standard Webhooks; payloads are { type, timestamp, api_version, data }.
// Field names follow Polar's Order and Dispute schemas (API version 2026-10).
import { z } from "zod";
import { isPaidTier, type PaidTierId } from "@/lib/pricing";
import { verifyWebhook } from "./standard-webhooks";
import type {
  Checkout,
  CheckoutRequest,
  PaidOrder,
  PaymentEvent,
  PaymentProvider,
  WebhookHeaders,
} from "./types";

export const POLAR_API = {
  sandbox: "https://sandbox-api.polar.sh/v1",
  production: "https://api.polar.sh/v1",
} as const;

const orderSchema = z.object({
  id: z.string(),
  status: z.enum(["draft", "pending", "paid", "refunded", "partially_refunded", "void"]),
  total_amount: z.number().int(),
  refunded_amount: z.number().int().default(0),
  currency: z.string(),
  product_id: z.string().nullable(),
  customer_id: z.string(),
  customer: z.object({ id: z.string(), email: z.email().nullish() }),
});

const disputeSchema = z.object({
  id: z.string(),
  status: z.enum(["prevented", "early_warning", "needs_response", "under_review", "lost", "won"]),
  order_id: z.string(),
});

const envelopeSchema = z.object({ type: z.string(), data: z.unknown() });

export type PolarConfig = {
  server: keyof typeof POLAR_API;
  accessToken: string;
  webhookSecret: string;
  productIds: Record<PaidTierId, string>;
  /** Defaults to fetch; tests pass a stub. */
  fetch?: typeof fetch;
};

/** Maps a Polar webhook body (already verified) to a PaymentEvent. */
export function parsePolarEvent(
  rawBody: string,
  eventId: string,
  tierOfProduct: (productId: string) => PaidTierId | null,
): PaymentEvent {
  const envelope = envelopeSchema.parse(JSON.parse(rawBody));
  switch (envelope.type) {
    case "order.paid": {
      const order = orderSchema.parse(envelope.data);
      const tier = order.product_id ? tierOfProduct(order.product_id) : null;
      if (!tier) throw new Error(`order ${order.id} is for an unknown product`);
      if (!order.customer.email) throw new Error(`order ${order.id} has no customer email`);
      const paid: PaidOrder = {
        providerOrderId: order.id,
        providerCustomerId: order.customer_id,
        email: order.customer.email.toLowerCase(),
        tier,
        amount: order.total_amount,
        currency: order.currency,
      };
      return { kind: "order.paid", eventId, order: paid };
    }
    case "order.refunded": {
      const order = orderSchema.parse(envelope.data);
      // A partial refund (a goodwill discount, say) keeps the license; a full refund revokes it.
      if (order.status !== "refunded") {
        return { kind: "ignored", eventId, type: `order.refunded:${order.status}` };
      }
      return { kind: "order.refunded", eventId, providerOrderId: order.id };
    }
    case "dispute.created":
    case "dispute.updated": {
      const dispute = disputeSchema.parse(envelope.data);
      // Any open or lost dispute revokes; a dispute won by the merchant changes nothing (the
      // license stays revoked until reinstated by hand).
      if (dispute.status === "won") {
        return { kind: "ignored", eventId, type: `${envelope.type}:won` };
      }
      return { kind: "order.disputed", eventId, providerOrderId: dispute.order_id };
    }
    default:
      return { kind: "ignored", eventId, type: envelope.type };
  }
}

export function polarProvider(config: PolarConfig): PaymentProvider {
  const base = POLAR_API[config.server];
  const call = async <T>(path: string, body: unknown, schema: z.ZodType<T>): Promise<T> => {
    const res = await (config.fetch ?? fetch)(`${base}${path}`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${config.accessToken}`,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`Polar ${path} answered ${res.status}`);
    return schema.parse(await res.json());
  };
  const tierOfProduct = (productId: string): PaidTierId | null => {
    const match = Object.entries(config.productIds).find(([, id]) => id === productId)?.[0];
    return match && isPaidTier(match) ? match : null;
  };

  return {
    name: "polar",
    async createCheckout(request: CheckoutRequest): Promise<Checkout> {
      return call(
        "/checkouts/",
        {
          products: [config.productIds[request.tier]],
          success_url: request.successUrl,
          return_url: request.returnUrl,
          allow_discount_codes: true,
          metadata: { tier: request.tier },
          ...(request.email ? { customer_email: request.email } : {}),
        },
        z.object({ id: z.string(), url: z.url() }),
      );
    },
    verifyWebhook(rawBody: string, headers: WebhookHeaders) {
      verifyWebhook(config.webhookSecret, rawBody, headers);
    },
    parseEvent(rawBody: string, headers: WebhookHeaders) {
      return parsePolarEvent(rawBody, `polar:${headers["webhook-id"] ?? ""}`, tierOfProduct);
    },
    async customerPortalUrl(providerCustomerId: string) {
      const session = await call(
        "/customer-sessions/",
        { customer_id: providerCustomerId },
        z.object({ customer_portal_url: z.url() }),
      );
      return session.customer_portal_url;
    },
  };
}
