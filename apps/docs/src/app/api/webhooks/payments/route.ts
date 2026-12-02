// POST /api/webhooks/payments: payment provider events. Verified (signature and timestamp)
// before anything is parsed; handled idempotently (see server/store/fulfillment.ts).
//   2xx  handled, already handled, or not an event we act on
//   400  signed but malformed (the provider should not retry)
//   403  bad signature or stale timestamp
//   500  temporary failure: the provider retries
import type { NextRequest } from "next/server";
import { errorMessage, log } from "@/server/log";
import { getPaymentProvider, WebhookVerificationError } from "@/server/payments";
import { headersOf } from "@/server/payments/standard-webhooks";
import { handlePaymentEvent } from "@/server/store/fulfillment";

export async function POST(request: NextRequest) {
  const provider = getPaymentProvider();
  const body = await request.text();
  const headers = headersOf(request.headers);
  try {
    provider.verifyWebhook(body, headers);
  } catch (error) {
    if (error instanceof WebhookVerificationError) {
      log.warn("webhook rejected", { provider: provider.name, error: error.message });
      return Response.json({ error: "invalid_signature" }, { status: 403 });
    }
    throw error;
  }

  let event;
  try {
    event = provider.parseEvent(body, headers);
  } catch (error) {
    log.error("webhook payload not understood", {
      provider: provider.name,
      error: errorMessage(error),
    });
    return Response.json({ error: "invalid_payload" }, { status: 400 });
  }

  try {
    const result = await handlePaymentEvent(event, provider.name);
    log.info("webhook handled", { eventId: event.eventId, eventType: event.kind });
    return Response.json({ ok: true, result }, { status: result === "ignored" ? 202 : 200 });
  } catch (error) {
    log.error("webhook handling failed", {
      eventId: event.eventId,
      eventType: event.kind,
      error: errorMessage(error),
    });
    return Response.json({ error: "temporary_failure" }, { status: 500 });
  }
}
