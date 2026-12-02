import "server-only";
// What happens after a payment event.
//
// Idempotency: each provider event id is stored in webhook_events and marked processed only
// after its work succeeded, so a replayed event changes nothing and a failed one is redone when
// the provider retries (or with `pnpm fulfill:retry <orderId>`).
//
// Fulfillment runs in one transaction holding a lock on the order: create (or, after a failed
// attempt, re-issue) the license key, send the welcome email, mark the order fulfilled. If the
// email fails, everything rolls back, so a key that was never delivered is never valid, and two
// concurrent deliveries cannot issue two keys.
//
// Revocation (full refund, dispute) is a sequence of steps that are each safe to repeat:
// revoke the license, remove GitHub access seat by seat, send the notice, mark the order.
import { and, eq, ne, sql } from "drizzle-orm";
import { ENTITLEMENTS } from "@/lib/pricing";
import { generateLicenseKey } from "../crypto";
import { getDb, type Db } from "../db";
import { customers, githubSeats, licenses, orders, webhookEvents } from "../db/schema";
import { getEmailSender } from "../email";
import { revokedEmail, welcomeEmail } from "../email/templates";
import { siteUrl } from "../env";
import { getGitHubAccess } from "../github";
import { errorMessage, log } from "../log";
import type { PaidOrder, PaymentEvent } from "../payments/types";

export type HandleResult = "processed" | "duplicate" | "ignored";

export async function handlePaymentEvent(
  event: PaymentEvent,
  provider: string,
  db?: Db,
): Promise<HandleResult> {
  const d = db ?? (await getDb());
  await d
    .insert(webhookEvents)
    .values({ id: event.eventId, type: event.kind })
    .onConflictDoNothing();
  const [seen] = await d.select().from(webhookEvents).where(eq(webhookEvents.id, event.eventId));
  if (seen?.processedAt) {
    log.info("webhook event already processed", { eventId: event.eventId });
    return "duplicate";
  }

  let result: HandleResult = "processed";
  switch (event.kind) {
    case "ignored":
      result = "ignored";
      break;
    case "order.paid": {
      const orderId = await recordPaidOrder(d, provider, event.order);
      await fulfillOrder(orderId, d);
      break;
    }
    case "order.refunded":
    case "order.disputed": {
      const [order] = await d
        .select({ id: orders.id })
        .from(orders)
        .where(
          and(eq(orders.provider, provider), eq(orders.providerOrderId, event.providerOrderId)),
        );
      // The paid event has not been handled yet: fail so the provider retries later.
      if (!order) throw new Error("order not found for refund or dispute event");
      await revokeOrder(order.id, event.kind === "order.refunded" ? "refund" : "dispute", d);
      break;
    }
  }
  await d
    .update(webhookEvents)
    .set({ processedAt: new Date() })
    .where(eq(webhookEvents.id, event.eventId));
  return result;
}

/** Stores the customer and order (once); returns the order id. */
async function recordPaidOrder(db: Db, provider: string, paid: PaidOrder): Promise<string> {
  const [customer] = await db
    .insert(customers)
    .values({ email: paid.email, providerCustomerId: paid.providerCustomerId })
    .onConflictDoUpdate({
      target: customers.email,
      set: {
        providerCustomerId: sql`coalesce(${customers.providerCustomerId}, excluded.provider_customer_id)`,
      },
    })
    .returning({ id: customers.id });
  await db
    .insert(orders)
    .values({
      provider,
      providerOrderId: paid.providerOrderId,
      customerId: customer!.id,
      tier: paid.tier,
      status: "paid",
      amount: paid.amount,
      currency: paid.currency,
    })
    .onConflictDoNothing();
  const [order] = await db
    .select({ id: orders.id })
    .from(orders)
    .where(and(eq(orders.provider, provider), eq(orders.providerOrderId, paid.providerOrderId)));
  return order!.id;
}

/** Issues the license and sends the welcome email, once. Safe to call again after a failure. */
export async function fulfillOrder(orderId: string, db?: Db): Promise<"fulfilled" | "skipped"> {
  const d = db ?? (await getDb());
  try {
    const outcome = await d.transaction(async (tx) => {
      const [order] = await tx.select().from(orders).where(eq(orders.id, orderId)).for("update");
      if (!order) throw new Error("order not found");
      if (order.fulfilledAt || order.status !== "paid") return "skipped" as const;
      const [customer] = await tx
        .select()
        .from(customers)
        .where(eq(customers.id, order.customerId));
      const key = generateLicenseKey();
      const values = { keyId: key.keyId, keyHash: key.keyHash, keyLast4: key.keyLast4 };
      const [existing] = await tx.select().from(licenses).where(eq(licenses.orderId, orderId));
      const [license] = existing
        ? // An earlier attempt never delivered its key: replace it.
          await tx
            .update(licenses)
            .set({ ...values, keyRotatedAt: new Date() })
            .where(eq(licenses.id, existing.id))
            .returning()
        : await tx
            .insert(licenses)
            .values({
              ...values,
              orderId,
              customerId: order.customerId,
              tier: order.tier,
              seatLimit: ENTITLEMENTS[order.tier].seats,
            })
            .returning();
      await getEmailSender().send(
        welcomeEmail({
          to: customer!.email,
          key: key.key,
          tier: order.tier,
          site: siteUrl(),
          orderId,
          keyId: key.keyId,
        }),
      );
      await tx
        .update(orders)
        .set({ fulfilledAt: new Date(), lastError: null })
        .where(eq(orders.id, orderId));
      log.info("order fulfilled", { orderId, licenseId: license!.id, tier: order.tier });
      return "fulfilled" as const;
    });
    return outcome;
  } catch (error) {
    const message = errorMessage(error);
    await d
      .update(orders)
      .set({ fulfillmentAttempts: sql`${orders.fulfillmentAttempts} + 1`, lastError: message })
      .where(eq(orders.id, orderId));
    log.error("order fulfillment failed", { orderId, error: message });
    throw error;
  }
}

/** Revokes an order's license and access, and tells the customer. Safe to call again. */
export async function revokeOrder(
  orderId: string,
  reason: "refund" | "dispute",
  db?: Db,
): Promise<"revoked" | "skipped"> {
  const d = db ?? (await getDb());
  try {
    const [order] = await d.select().from(orders).where(eq(orders.id, orderId));
    if (!order) throw new Error("order not found");
    if (order.revokedAt) return "skipped";
    await d
      .update(orders)
      .set({ status: reason === "refund" ? "refunded" : "disputed" })
      .where(eq(orders.id, orderId));
    const [license] = await d
      .update(licenses)
      .set({ status: "revoked", revokedAt: new Date() })
      .where(and(eq(licenses.orderId, orderId), eq(licenses.status, "active")))
      .returning();
    const [current] = license
      ? [license]
      : await d.select().from(licenses).where(eq(licenses.orderId, orderId));

    if (current) {
      const seats = await d
        .select()
        .from(githubSeats)
        .where(and(eq(githubSeats.licenseId, current.id), ne(githubSeats.status, "removed")));
      for (const seat of seats) {
        await getGitHubAccess().revoke(seat.username, current.tier === "team");
        await d
          .update(githubSeats)
          .set({ status: "removed", removedAt: new Date() })
          .where(eq(githubSeats.id, seat.id));
      }
    }

    const [customer] = await d.select().from(customers).where(eq(customers.id, order.customerId));
    // Only customers who received a key get a notice.
    if (current && order.fulfilledAt) {
      await getEmailSender().send(
        revokedEmail({ to: customer!.email, site: siteUrl(), orderId, reason }),
      );
    }
    await d
      .update(orders)
      .set({ revokedAt: new Date(), lastError: null })
      .where(eq(orders.id, orderId));
    log.info("order revoked", { orderId, licenseId: current?.id });
    return "revoked";
  } catch (error) {
    const message = errorMessage(error);
    await d.update(orders).set({ lastError: message }).where(eq(orders.id, orderId));
    log.error("order revocation failed", { orderId, error: message });
    throw error;
  }
}

/** Manual recovery: finishes whatever an order still needs. */
export async function retryOrder(orderId: string, db?: Db): Promise<string> {
  const d = db ?? (await getDb());
  const [order] = await d.select().from(orders).where(eq(orders.id, orderId));
  if (!order) return "no such order";
  if (order.status === "paid") {
    return (await fulfillOrder(orderId, d)) === "fulfilled" ? "fulfilled" : "already fulfilled";
  }
  const reason = order.status === "refunded" ? "refund" : "dispute";
  return (await revokeOrder(orderId, reason, d)) === "revoked" ? "revoked" : "already revoked";
}
