import "server-only";
// Fixed-window rate limits stored in Postgres, so they hold across server instances without
// another service. Identifiers (IP addresses, license keys) are stored only as HMAC hashes.
import { sql } from "drizzle-orm";
import { hmac } from "./crypto";
import { getDb, type Db } from "./db";
import { rateLimits } from "./db/schema";
import { secret } from "./env";

export type Limit = { max: number; windowSeconds: number };

export const LIMITS = {
  checkout: { max: 10, windowSeconds: 60 },
  registryIp: { max: 120, windowSeconds: 60 },
  registryKey: { max: 300, windowSeconds: 60 },
  // Template bundles (a few MB each): CLI runs, which cache them and mostly get 304s.
  bundleKey: { max: 120, windowSeconds: 60 * 60 },
  signIn: { max: 5, windowSeconds: 15 * 60 },
  account: { max: 60, windowSeconds: 60 },
} satisfies Record<string, Limit>;

export type LimitResult = { ok: boolean; remaining: number; retryAfterSeconds: number };

export async function rateLimit(
  scope: string,
  identifier: string,
  limit: Limit,
  db?: Db,
  now = new Date(),
): Promise<LimitResult> {
  const d = db ?? (await getDb());
  const key = `${scope}:${hmac(identifier, secret("SESSION_SECRET")).slice(0, 32)}`;
  const windowStart = new Date(now.getTime() - limit.windowSeconds * 1000);
  const [row] = await d
    .insert(rateLimits)
    .values({ key, windowStart: now, count: 1 })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        count: sql`case when ${rateLimits.windowStart} <= ${windowStart} then 1 else ${rateLimits.count} + 1 end`,
        windowStart: sql`case when ${rateLimits.windowStart} <= ${windowStart} then ${now} else ${rateLimits.windowStart} end`,
      },
    })
    .returning({ count: rateLimits.count, windowStart: rateLimits.windowStart });
  const resetAt = row!.windowStart.getTime() + limit.windowSeconds * 1000;
  return {
    ok: row!.count <= limit.max,
    remaining: Math.max(0, limit.max - row!.count),
    retryAfterSeconds: Math.max(1, Math.ceil((resetAt - now.getTime()) / 1000)),
  };
}

/** The client IP as seen by the platform's proxy (first X-Forwarded-For entry). */
export function clientIp(headers: Headers): string {
  return (
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

export function tooManyRequests(result: LimitResult, message = "Too many requests") {
  return Response.json(
    { error: "rate_limited", message: `${message}. Try again in ${result.retryAfterSeconds} s.` },
    { status: 429, headers: { "retry-after": String(result.retryAfterSeconds) } },
  );
}
