// The mock checkout's "Pay" button (tests and offline development only): sends a signed
// order.paid webhook, then returns to /thank-you like the real checkout does.
import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { PAID_TIERS } from "@/lib/pricing";
import { forbiddenCrossSite, isSameOrigin, seeOther } from "@/server/http";
import { mockRequestAllowed } from "@/server/payments";
import { deliverMockEvent } from "@/server/payments/mock-deliver";

const formSchema = z.object({
  tier: z.enum(PAID_TIERS),
  checkout: z.string().regex(/^mock_checkout_[\w-]{1,64}$/),
  email: z.email().max(254),
});

export async function POST(request: NextRequest) {
  if (!mockRequestAllowed(request.nextUrl)) return new Response("Not found", { status: 404 });
  if (!isSameOrigin(request)) return forbiddenCrossSite();
  const form = formSchema.safeParse(Object.fromEntries(await request.formData()));
  if (!form.success) return Response.json({ error: "invalid_input" }, { status: 400 });

  const origin = request.nextUrl.origin;
  const response = await deliverMockEvent(origin, {
    type: "order.paid",
    orderId: `mock_order_${randomUUID()}`,
    email: form.data.email.toLowerCase(),
    tier: form.data.tier,
  });
  if (!response.ok) return Response.json({ error: "webhook_failed" }, { status: 502 });
  return seeOther(`${origin}/thank-you?session=${encodeURIComponent(form.data.checkout)}`);
}
