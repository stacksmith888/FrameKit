// Integration: signed webhook → route → fulfillment → database and email files, on an in-memory
// Postgres (PGlite), with the mock provider and a fake GitHub.
import { mkdtemp, readdir, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { eq } from "drizzle-orm";
import { NextRequest } from "next/server";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as webhookRoute } from "@/app/api/webhooks/payments/route";
import type { PaidTierId } from "@/lib/pricing";
import { verifyLicenseKey } from "../crypto";
import { openDb, setDbForTests, type Db } from "../db";
import { customers, githubSeats, licenses, orders, webhookEvents } from "../db/schema";
import { consoleSender, setEmailSenderForTests, type Email } from "../email";
import { setGitHubAccessForTests, type GitHubAccess } from "../github";
import { setPaymentProviderForTests } from "../payments";
import { MOCK_WEBHOOK_SECRET, mockProvider, mockWebhook, type MockEvent } from "../payments/mock";
import { signWebhook } from "../payments/standard-webhooks";
import { fulfillOrder, retryOrder } from "./fulfillment";

let db: Db;
let mailDir: string;
const revoked: string[] = [];
const github: GitHubAccess = {
  configured: true,
  grant: async () => "invited",
  revoke: async (username) => {
    revoked.push(username);
  },
};

beforeAll(async () => {
  db = await openDb("pglite://memory");
  setDbForTests(db);
  setPaymentProviderForTests(mockProvider());
  setGitHubAccessForTests(github);
  // Fulfillment logs are expected here; keep the test output readable.
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterAll(() => {
  setDbForTests(null);
  setPaymentProviderForTests(null);
  setGitHubAccessForTests(null);
  setEmailSenderForTests(null);
  vi.restoreAllMocks();
});

beforeEach(async () => {
  mailDir = await mkdtemp(join(tmpdir(), "framekit-mail-"));
  setEmailSenderForTests(consoleSender(mailDir));
  revoked.length = 0;
});

async function post(body: string, headers: Record<string, string>) {
  const response = await webhookRoute(
    new NextRequest("http://localhost/api/webhooks/payments", { method: "POST", headers, body }),
  );
  return { status: response.status, json: (await response.json()) as Record<string, unknown> };
}

const send = (event: MockEvent, options?: Parameters<typeof mockWebhook>[1]) => {
  const { body, headers } = mockWebhook(event, options);
  return post(body, headers);
};

async function emails(tag?: string): Promise<Email[]> {
  const files = (await readdir(mailDir)).sort();
  const all = await Promise.all(
    files.map(async (f) => JSON.parse(await readFile(join(mailDir, f), "utf8")) as Email),
  );
  return tag ? all.filter((e) => e.tag === tag) : all;
}

let n = 0;
const paid = (tier: PaidTierId = "pro") =>
  ({ type: "order.paid", orderId: `ord_${++n}`, email: `buyer${n}@example.com`, tier }) as const;

async function orderRow(providerOrderId: string) {
  const [row] = await db.select().from(orders).where(eq(orders.providerOrderId, providerOrderId));
  return row!;
}
async function licenseOf(orderId: string) {
  return db.select().from(licenses).where(eq(licenses.orderId, orderId));
}

describe("payment webhook", () => {
  it("issues a license and emails the key once, however often the event arrives", async () => {
    const event = paid("pro");
    const delivery = mockWebhook(event, { id: "msg_paid_once" });
    expect(await post(delivery.body, delivery.headers)).toEqual({
      status: 200,
      json: { ok: true, result: "processed" },
    });

    const order = await orderRow(event.orderId);
    expect(order).toMatchObject({ status: "paid", tier: "pro", amount: 14900, currency: "usd" });
    expect(order.fulfilledAt).toBeInstanceOf(Date);
    const [license] = await licenseOf(order.id);
    expect(license).toMatchObject({ tier: "pro", seatLimit: 1, status: "active" });

    const [welcome] = await emails("welcome");
    expect(welcome!.to).toBe(event.email);
    const key = /fk_live_[0-9A-Za-z]{42}/.exec(welcome!.text)?.[0];
    expect(key).toBeDefined();
    expect(key!.endsWith(license!.keyLast4)).toBe(true);
    expect(license!.keyHash).not.toContain(key!.slice(8));
    expect(verifyLicenseKey(key!, license!.keyHash)).toBe(true);
    expect(welcome!.text).toContain("npx shadcn@latest add @framekit-pro/kpi-card");
    expect(welcome!.text).toContain("/license");

    // The provider retries the same event (same webhook id): nothing changes.
    expect((await post(delivery.body, delivery.headers)).json.result).toBe("duplicate");
    expect(await licenseOf(order.id)).toHaveLength(1);
    expect(await emails("welcome")).toHaveLength(1);
    // A second event for the same order (another id) does not issue a second key either.
    expect((await send(event)).status).toBe(200);
    expect(await emails("welcome")).toHaveLength(1);
  });

  it("gives a team license ten seats", async () => {
    const event = paid("team");
    await send(event);
    const [license] = await licenseOf((await orderRow(event.orderId)).id);
    expect(license).toMatchObject({ tier: "team", seatLimit: 10 });
  });

  it("reuses the customer for a second purchase with the same email", async () => {
    const first = paid("personal");
    await send(first);
    await send({ ...first, orderId: `${first.orderId}_again`, tier: "team" });
    const rows = await db.select().from(customers).where(eq(customers.email, first.email));
    expect(rows).toHaveLength(1);
  });

  it("rejects bad signatures and stale timestamps before touching the database", async () => {
    const event = paid();
    const { body, headers } = mockWebhook(event);
    expect((await post(body.replace("14900", "1"), headers)).status).toBe(403);
    const stale = mockWebhook(event, { timestamp: Math.floor(Date.now() / 1000) - 3600 });
    expect((await post(stale.body, stale.headers)).status).toBe(403);
    const forged = mockWebhook(event, { secret: "whsec_Zm9yZ2Vk" });
    expect((await post(forged.body, forged.headers)).status).toBe(403);
    expect(await db.select().from(orders).where(eq(orders.providerOrderId, event.orderId))).toEqual(
      [],
    );
  });

  it("answers 400 to a signed but malformed event", async () => {
    const body = JSON.stringify({ type: "order.paid", data: { id: "ord_malformed" } });
    const ts = Math.floor(Date.now() / 1000);
    const headers = {
      "webhook-id": "msg_malformed",
      "webhook-timestamp": String(ts),
      "webhook-signature": signWebhook(MOCK_WEBHOOK_SECRET, "msg_malformed", ts, body),
    };
    expect((await post(body, headers)).status).toBe(400);
  });

  it("rolls back when the email fails, then delivers on retry", async () => {
    const event = paid("pro");
    setEmailSenderForTests({
      name: "broken",
      send: async () => {
        throw new Error("smtp down for buyer@example.com");
      },
    });
    const first = mockWebhook(event, { id: "msg_email_fails" });
    expect((await post(first.body, first.headers)).status).toBe(500);

    const order = await orderRow(event.orderId);
    expect(order.fulfilledAt).toBeNull();
    expect(order.fulfillmentAttempts).toBe(1);
    expect(order.lastError).toContain("smtp down");
    expect(order.lastError).not.toContain("@"); // no PII in stored errors
    expect(await licenseOf(order.id)).toEqual([]); // no undelivered key is valid
    const [seen] = await db
      .select()
      .from(webhookEvents)
      .where(eq(webhookEvents.id, "mock:msg_email_fails"));
    expect(seen!.processedAt).toBeNull();

    // The provider retries the same event once email works again.
    setEmailSenderForTests(consoleSender(mailDir));
    expect((await post(first.body, first.headers)).json.result).toBe("processed");
    expect(await licenseOf(order.id)).toHaveLength(1);
    expect(await emails("welcome")).toHaveLength(1);
    expect(await retryOrder(order.id)).toBe("already fulfilled");
  });

  it("re-issues the key when a license exists from an attempt that was never delivered", async () => {
    const event = paid("pro");
    await send(event);
    const order = await orderRow(event.orderId);
    const [before] = await licenseOf(order.id);
    // Simulate a crash after the license insert but before fulfilledAt was recorded.
    await db.update(orders).set({ fulfilledAt: null }).where(eq(orders.id, order.id));
    expect(await retryOrder(order.id)).toBe("fulfilled");
    const [after] = await licenseOf(order.id);
    expect(after!.id).toBe(before!.id);
    expect(after!.keyHash).not.toBe(before!.keyHash);
    expect(after!.keyRotatedAt).toBeInstanceOf(Date);
    expect(await emails("welcome")).toHaveLength(2);
  });

  it("delivers one key when two deliveries race", async () => {
    const event = paid("personal");
    setEmailSenderForTests({ name: "slow", send: async () => {} });
    const { body, headers } = mockWebhook(event);
    await post(body, headers).catch(() => {});
    const order = await orderRow(event.orderId);
    await db.update(orders).set({ fulfilledAt: null }).where(eq(orders.id, order.id));
    setEmailSenderForTests(consoleSender(mailDir));
    const results = await Promise.all([fulfillOrder(order.id), fulfillOrder(order.id)]);
    expect(results.sort()).toEqual(["fulfilled", "skipped"]);
    expect(await emails("welcome")).toHaveLength(1);
  });
});

describe("refunds and disputes", () => {
  it("revoke the license, remove GitHub access and notify the buyer, once", async () => {
    const event = paid("pro");
    await send(event);
    const order = await orderRow(event.orderId);
    const [license] = await licenseOf(order.id);
    await db
      .insert(githubSeats)
      .values({ licenseId: license!.id, username: "octo", status: "active" });

    const refund = mockWebhook({ ...event, type: "order.refunded" }, { id: "msg_refund" });
    expect((await post(refund.body, refund.headers)).json.result).toBe("processed");

    expect(await orderRow(event.orderId)).toMatchObject({ status: "refunded" });
    expect((await licenseOf(order.id))[0]).toMatchObject({ status: "revoked" });
    const [seat] = await db
      .select()
      .from(githubSeats)
      .where(eq(githubSeats.licenseId, license!.id));
    expect(seat).toMatchObject({ status: "removed" });
    expect(revoked).toEqual(["octo"]);
    const [notice] = await emails("revoked");
    expect(notice!.to).toBe(event.email);

    expect((await post(refund.body, refund.headers)).json.result).toBe("duplicate");
    expect((await send({ ...event, type: "order.refunded" })).json.result).toBe("processed");
    expect(await emails("revoked")).toHaveLength(1);
    expect(revoked).toEqual(["octo"]);
  });

  it("revoke on a dispute", async () => {
    const event = paid("team");
    await send(event);
    expect((await send({ type: "dispute.created", orderId: event.orderId })).status).toBe(200);
    expect(await orderRow(event.orderId)).toMatchObject({ status: "disputed" });
    expect((await licenseOf((await orderRow(event.orderId)).id))[0]).toMatchObject({
      status: "revoked",
    });
  });

  it("ask the provider to retry a refund that arrives before its order", async () => {
    const event = paid();
    const early = await send({ ...event, type: "order.refunded" });
    expect(early.status).toBe(500);
    await send(event);
    expect((await send({ ...event, type: "order.refunded" })).status).toBe(200);
    expect(await orderRow(event.orderId)).toMatchObject({ status: "refunded" });
  });

  it("stop a paid event that arrives after the refund from issuing a key", async () => {
    const event = paid();
    await send(event);
    await send({ ...event, type: "order.refunded" });
    const order = await orderRow(event.orderId);
    await db.update(orders).set({ fulfilledAt: null }).where(eq(orders.id, order.id));
    expect(await fulfillOrder(order.id)).toBe("skipped");
  });
});
