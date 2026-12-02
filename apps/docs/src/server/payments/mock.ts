import "server-only";
// Mock payment provider for automated tests and offline development. It never charges: its
// checkout is a local page (/dev/mock-checkout) whose "Pay" button sends a signed order.paid
// webhook to this site. Events have Polar's shape and are signed like Polar's, so the real
// parser and signature check run. Refused unless ALLOW_MOCK_PAYMENTS=1 (see payments/index.ts).
import { randomUUID } from "node:crypto";
import type { PaidTierId } from "@/lib/pricing";
import { parsePolarEvent } from "./polar";
import { signWebhook, verifyWebhook } from "./standard-webhooks";
import type { PaymentProvider, WebhookHeaders } from "./types";

/** Public on purpose: only accepted when mock payments are explicitly allowed. */
export const MOCK_WEBHOOK_SECRET = `whsec_${Buffer.from("framekit-mock-webhook-secret").toString("base64")}`;

export const mockProductId = (tier: PaidTierId) => `mock_product_${tier}`;
const tierOfProduct = (productId: string): PaidTierId | null => {
  const tier = productId.replace(/^mock_product_/, "");
  return tier === "personal" || tier === "pro" || tier === "team" ? tier : null;
};

const PRICES: Record<PaidTierId, number> = { personal: 7900, pro: 14900, team: 34900 };

function order(id: string, email: string, tier: PaidTierId, status: "paid" | "refunded") {
  const customerId = `mock_customer_${Buffer.from(email).toString("hex").slice(0, 16)}`;
  return {
    id,
    status,
    total_amount: PRICES[tier],
    refunded_amount: status === "refunded" ? PRICES[tier] : 0,
    currency: "usd",
    product_id: mockProductId(tier),
    customer_id: customerId,
    customer: { id: customerId, email },
  };
}

export type MockEvent =
  | { type: "order.paid"; orderId: string; email: string; tier: PaidTierId }
  | { type: "order.refunded"; orderId: string; email: string; tier: PaidTierId }
  | { type: "dispute.created"; orderId: string };

/** A signed webhook request (body and headers) for a mock event. */
export function mockWebhook(
  event: MockEvent,
  options: { id?: string; timestamp?: number; secret?: string } = {},
): { body: string; headers: Record<string, string> } {
  const data =
    event.type === "dispute.created"
      ? { id: `mock_dispute_${event.orderId}`, status: "needs_response", order_id: event.orderId }
      : order(
          event.orderId,
          event.email,
          event.tier,
          event.type === "order.paid" ? "paid" : "refunded",
        );
  const body = JSON.stringify({
    type: event.type,
    timestamp: new Date().toISOString(),
    api_version: "2026-10",
    data,
  });
  const id = options.id ?? `msg_${randomUUID()}`;
  const timestamp = options.timestamp ?? Math.floor(Date.now() / 1000);
  return {
    body,
    headers: {
      "content-type": "application/json",
      "webhook-id": id,
      "webhook-timestamp": String(timestamp),
      "webhook-signature": signWebhook(options.secret ?? MOCK_WEBHOOK_SECRET, id, timestamp, body),
    },
  };
}

export function mockProvider(): PaymentProvider {
  return {
    name: "mock",
    async createCheckout(request) {
      const id = `mock_checkout_${randomUUID()}`;
      const url = new URL("/dev/mock-checkout", request.successUrl);
      url.searchParams.set("checkout", id);
      url.searchParams.set("tier", request.tier);
      return { id, url: url.toString() };
    },
    verifyWebhook(rawBody: string, headers: WebhookHeaders) {
      verifyWebhook(MOCK_WEBHOOK_SECRET, rawBody, headers);
    },
    parseEvent(rawBody: string, headers: WebhookHeaders) {
      return parsePolarEvent(rawBody, `mock:${headers["webhook-id"] ?? ""}`, tierOfProduct);
    },
    async customerPortalUrl() {
      return null;
    },
  };
}
