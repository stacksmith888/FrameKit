import { describe, expect, it } from "vitest";
import { MOCK_WEBHOOK_SECRET, mockProvider, mockWebhook } from "./mock";
import { parsePolarEvent, polarProvider } from "./polar";
import { signWebhook, TOLERANCE_SECONDS, verifyWebhook } from "./standard-webhooks";
import { WebhookVerificationError } from "./types";

const SECRET = `whsec_${Buffer.from("a-test-signing-secret").toString("base64")}`;
const NOW = 1_800_000_000;
const BODY = JSON.stringify({ type: "order.paid", data: { id: "x" } });

function signed(body = BODY, timestamp = NOW, id = "msg_1", secret = SECRET) {
  return {
    "webhook-id": id,
    "webhook-timestamp": String(timestamp),
    "webhook-signature": signWebhook(secret, id, timestamp, body),
  };
}

describe("webhook signatures (Standard Webhooks)", () => {
  it("accept a valid signature", () => {
    expect(verifyWebhook(SECRET, BODY, signed(), NOW)).toEqual({ id: "msg_1", timestamp: NOW });
  });

  it("accept any one valid signature in a space-separated list (key rotation)", () => {
    const headers = signed();
    headers["webhook-signature"] = `v1,AAAA ${headers["webhook-signature"]}`;
    expect(() => verifyWebhook(SECRET, BODY, headers, NOW)).not.toThrow();
  });

  it("accept a secret used as raw bytes, as Polar's SDK does", () => {
    // Polar signs with the UTF-8 bytes of the whole secret when it is not whsec_ + base64.
    const raw = "polar_whs_plainsecret";
    expect(() => verifyWebhook(raw, BODY, signed(BODY, NOW, "m", raw), NOW)).not.toThrow();
  });

  it.each([
    ["a tampered body", (h: Record<string, string>) => ({ body: BODY.replace("x", "y"), h })],
    [
      "a tampered id",
      (h: Record<string, string>) => ({ body: BODY, h: { ...h, "webhook-id": "msg_2" } }),
    ],
    [
      "a tampered timestamp",
      (h: Record<string, string>) => ({
        body: BODY,
        h: { ...h, "webhook-timestamp": String(NOW - 1) },
      }),
    ],
    ["another secret", () => ({ body: BODY, h: signed(BODY, NOW, "msg_1", MOCK_WEBHOOK_SECRET) })],
    [
      "no signature",
      (h: Record<string, string>) => ({ body: BODY, h: { ...h, "webhook-signature": "" } }),
    ],
    [
      "an unknown version",
      (h: Record<string, string>) => ({
        body: BODY,
        h: { ...h, "webhook-signature": h["webhook-signature"]!.replace("v1,", "v2,") },
      }),
    ],
  ])("reject %s", (_, tamper) => {
    const { body, h } = tamper(signed());
    expect(() => verifyWebhook(SECRET, body, h, NOW)).toThrow(WebhookVerificationError);
  });

  it("reject a replay of an old message and a message from the future", () => {
    const old = signed(BODY, NOW - TOLERANCE_SECONDS - 1);
    expect(() => verifyWebhook(SECRET, BODY, old, NOW)).toThrow("timestamp too old");
    const future = signed(BODY, NOW + TOLERANCE_SECONDS + 1);
    expect(() => verifyWebhook(SECRET, BODY, future, NOW)).toThrow("timestamp too new");
    // Within the tolerance a replay verifies; the event id makes handling it a no-op.
    expect(() => verifyWebhook(SECRET, BODY, signed(BODY, NOW - 60), NOW)).not.toThrow();
  });

  it("reject missing headers and a missing secret", () => {
    expect(() => verifyWebhook(SECRET, BODY, {}, NOW)).toThrow("missing headers");
    expect(() => verifyWebhook("", BODY, signed(), NOW)).toThrow("no signing secret");
  });
});

const tierOf = (p: string) => (p === "prod_pro" ? "pro" : p === "prod_team" ? "team" : null);
const order = (over: Record<string, unknown> = {}) => ({
  id: "ord_1",
  status: "paid",
  total_amount: 14900,
  refunded_amount: 0,
  currency: "usd",
  product_id: "prod_pro",
  customer_id: "cus_1",
  customer: { id: "cus_1", email: "Buyer@Example.com" },
  ...over,
});
const event = (type: string, data: unknown) => JSON.stringify({ type, timestamp: "", data });

describe("Polar event mapping", () => {
  it("maps order.paid to a paid order, tier from the product", () => {
    expect(parsePolarEvent(event("order.paid", order()), "e1", tierOf)).toEqual({
      kind: "order.paid",
      eventId: "e1",
      order: {
        providerOrderId: "ord_1",
        providerCustomerId: "cus_1",
        email: "buyer@example.com",
        tier: "pro",
        amount: 14900,
        currency: "usd",
      },
    });
  });

  it("refuses a paid order for an unknown product", () => {
    expect(() =>
      parsePolarEvent(event("order.paid", order({ product_id: "prod_other" })), "e", tierOf),
    ).toThrow(/unknown product/);
  });

  it("revokes on a full refund only", () => {
    const full = order({ status: "refunded", refunded_amount: 14900 });
    expect(parsePolarEvent(event("order.refunded", full), "e", tierOf)).toEqual({
      kind: "order.refunded",
      eventId: "e",
      providerOrderId: "ord_1",
    });
    const partial = order({ status: "partially_refunded", refunded_amount: 2000 });
    expect(parsePolarEvent(event("order.refunded", partial), "e", tierOf).kind).toBe("ignored");
  });

  it("revokes on an open or lost dispute, not a won one", () => {
    for (const status of ["needs_response", "under_review", "lost"]) {
      const body = event("dispute.updated", { id: "d", status, order_id: "ord_1" });
      expect(parsePolarEvent(body, "e", tierOf)).toEqual({
        kind: "order.disputed",
        eventId: "e",
        providerOrderId: "ord_1",
      });
    }
    const won = event("dispute.updated", { id: "d", status: "won", order_id: "ord_1" });
    expect(parsePolarEvent(won, "e", tierOf).kind).toBe("ignored");
  });

  it("ignores events it does not act on", () => {
    expect(parsePolarEvent(event("checkout.created", {}), "e", tierOf)).toEqual({
      kind: "ignored",
      eventId: "e",
      type: "checkout.created",
    });
  });
});

describe("Polar provider", () => {
  it("creates a checkout with the tier's product and discount codes allowed", async () => {
    const calls: { url: string; init: RequestInit }[] = [];
    const provider = polarProvider({
      server: "sandbox",
      accessToken: "polar_oat_test",
      webhookSecret: SECRET,
      productIds: { personal: "prod_personal", pro: "prod_pro", team: "prod_team" },
      fetch: async (url, init) => {
        calls.push({ url: String(url), init: init! });
        return Response.json({ id: "chk_1", url: "https://sandbox.polar.sh/checkout/chk_1" });
      },
    });
    const checkout = await provider.createCheckout({
      tier: "team",
      successUrl: "https://framekit.dev/thank-you?session={CHECKOUT_ID}",
      returnUrl: "https://framekit.dev/pricing",
    });
    expect(checkout).toEqual({ id: "chk_1", url: "https://sandbox.polar.sh/checkout/chk_1" });
    expect(calls[0]!.url).toBe("https://sandbox-api.polar.sh/v1/checkouts/");
    expect(new Headers(calls[0]!.init.headers).get("authorization")).toBe("Bearer polar_oat_test");
    expect(JSON.parse(String(calls[0]!.init.body))).toMatchObject({
      products: ["prod_team"],
      success_url: "https://framekit.dev/thank-you?session={CHECKOUT_ID}",
      allow_discount_codes: true,
    });
  });

  it("uses the webhook id as the event id", () => {
    const provider = mockProvider();
    const { body, headers } = mockWebhook(
      { type: "order.paid", orderId: "o1", email: "a@b.co", tier: "pro" },
      { id: "msg_42" },
    );
    provider.verifyWebhook(body, headers);
    expect(provider.parseEvent(body, headers).eventId).toBe("mock:msg_42");
  });
});
