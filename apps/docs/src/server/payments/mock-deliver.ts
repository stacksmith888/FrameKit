import "server-only";
// Delivers a signed mock webhook to our own webhook handler, in-process, so the real signature
// check, parser and fulfillment run exactly as they do for the provider's requests.
import { NextRequest } from "next/server";
import { POST as webhook } from "@/app/api/webhooks/payments/route";
import { mockWebhook, type MockEvent } from "./mock";

export async function deliverMockEvent(origin: string, event: MockEvent): Promise<Response> {
  const { body, headers } = mockWebhook(event);
  return webhook(
    new NextRequest(new URL("/api/webhooks/payments", origin), { method: "POST", headers, body }),
  );
}
