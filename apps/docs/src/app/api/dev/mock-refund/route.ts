// Refunds (or disputes) a mock order (tests and offline development only): sends the signed
// webhook the provider would. JSON body: { providerOrderId } or { email } (that buyer's latest
// order), plus optional kind: "refund" | "dispute".
import { and, desc, eq } from "drizzle-orm";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/server/db";
import { customers, orders } from "@/server/db/schema";
import { mockRequestAllowed } from "@/server/payments";
import { deliverMockEvent } from "@/server/payments/mock-deliver";

const bodySchema = z.object({
  providerOrderId: z.string().min(1).max(100).optional(),
  email: z.email().max(254).optional(),
  kind: z.enum(["refund", "dispute"]).default("refund"),
});

export async function POST(request: NextRequest) {
  if (!mockRequestAllowed(request.nextUrl)) return new Response("Not found", { status: 404 });
  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success || (!body.data.providerOrderId && !body.data.email)) {
    return Response.json({ error: "invalid_input" }, { status: 400 });
  }
  const { providerOrderId, email, kind } = body.data;

  const db = await getDb();
  const [order] = await db
    .select({ providerOrderId: orders.providerOrderId, tier: orders.tier, email: customers.email })
    .from(orders)
    .innerJoin(customers, eq(customers.id, orders.customerId))
    .where(
      and(
        eq(orders.provider, "mock"),
        providerOrderId
          ? eq(orders.providerOrderId, providerOrderId)
          : eq(customers.email, email!.toLowerCase()),
      ),
    )
    .orderBy(desc(orders.createdAt))
    .limit(1);
  if (!order) return Response.json({ error: "not_found" }, { status: 404 });

  const response = await deliverMockEvent(
    request.nextUrl.origin,
    kind === "refund"
      ? {
          type: "order.refunded",
          orderId: order.providerOrderId,
          email: order.email,
          tier: order.tier,
        }
      : { type: "dispute.created", orderId: order.providerOrderId },
  );
  return Response.json(await response.json(), { status: response.status });
}
