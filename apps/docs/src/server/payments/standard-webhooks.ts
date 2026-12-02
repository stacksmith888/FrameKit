// Standard Webhooks (https://www.standardwebhooks.com), the signing scheme Polar uses.
// Signed content is `${webhook-id}.${webhook-timestamp}.${body}`, HMAC-SHA256, base64, sent as
// `v1,<signature>` (space-separated when several). Messages more than 5 minutes from our clock
// are rejected, so captured requests cannot be replayed later.
//
// Like Polar's SDK, a `whsec_` secret is tried both as its base64-decoded remainder (the
// standard) and as the UTF-8 bytes of the whole string (Polar endpoints created before
// 8 September 2026).
import { createHmac, timingSafeEqual } from "node:crypto";
import { WebhookVerificationError, type WebhookHeaders } from "./types";

export const TOLERANCE_SECONDS = 5 * 60;

function keysFor(secret: string): Buffer[] {
  const utf8 = Buffer.from(secret, "utf8");
  const remainder = secret.startsWith("whsec_") ? secret.slice(6) : secret;
  const keys = [utf8];
  if (/^[A-Za-z0-9+/]+={0,2}$/.test(remainder)) {
    const decoded = Buffer.from(remainder, "base64");
    if (decoded.length > 0 && !decoded.equals(utf8)) keys.push(decoded);
  }
  return keys;
}

/** The `webhook-signature` header value for a message (used by the mock provider and tests). */
export function signWebhook(secret: string, id: string, timestamp: number, body: string): string {
  const key = keysFor(secret).at(-1)!; // the standard key when there is one
  const mac = createHmac("sha256", key).update(`${id}.${timestamp}.${body}`).digest("base64");
  return `v1,${mac}`;
}

/** Throws WebhookVerificationError unless the message is signed with `secret` and recent. */
export function verifyWebhook(
  secret: string,
  body: string,
  headers: WebhookHeaders,
  nowSeconds = Date.now() / 1000,
): { id: string; timestamp: number } {
  if (!secret) throw new WebhookVerificationError("no signing secret configured");
  const id = headers["webhook-id"];
  const rawTimestamp = headers["webhook-timestamp"];
  const signatures = headers["webhook-signature"];
  if (!id || !rawTimestamp || !signatures) throw new WebhookVerificationError("missing headers");
  const timestamp = Number(rawTimestamp);
  if (!Number.isInteger(timestamp)) throw new WebhookVerificationError("invalid timestamp");
  if (timestamp < nowSeconds - TOLERANCE_SECONDS) {
    throw new WebhookVerificationError("timestamp too old");
  }
  if (timestamp > nowSeconds + TOLERANCE_SECONDS) {
    throw new WebhookVerificationError("timestamp too new");
  }
  const content = `${id}.${timestamp}.${body}`;
  const expected = keysFor(secret).map((k) => createHmac("sha256", k).update(content).digest());
  for (const entry of signatures.split(" ")) {
    const [version, signature] = entry.split(",", 2);
    if (version !== "v1" || !signature) continue;
    const given = Buffer.from(signature, "base64");
    if (expected.some((e) => e.length === given.length && timingSafeEqual(e, given))) {
      return { id, timestamp };
    }
  }
  throw new WebhookVerificationError("no matching signature");
}

/** Lowercased header map from a Fetch API Headers object. */
export function headersOf(headers: Headers): WebhookHeaders {
  const out: WebhookHeaders = {};
  headers.forEach((value, key) => {
    out[key.toLowerCase()] = value;
  });
  return out;
}
