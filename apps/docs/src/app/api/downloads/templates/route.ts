// GET /api/downloads/templates: the Pro templates as a zip, for licenses that include them.
// Authenticated with "Authorization: Bearer <key>" (scripts, curl) or, from the account page,
// the session cookie of a customer with an active license that includes templates.
import type { NextRequest } from "next/server";
import { log } from "@/server/log";
import { readTemplatesZip, TEMPLATES_ZIP } from "@/server/pro-files";
import { clientIp, LIMITS, rateLimit, tooManyRequests } from "@/server/rate-limit";
import { customerForSession, SESSION_COOKIE } from "@/server/auth";
import { requireLicense, type KeyCheck } from "@/server/store/licenses";
import { and, eq } from "drizzle-orm";
import { ENTITLEMENTS } from "@/lib/pricing";
import { getDb } from "@/server/db";
import { licenses } from "@/server/db/schema";

export async function GET(request: NextRequest) {
  const byIp = await rateLimit("download-ip", clientIp(request.headers), LIMITS.account);
  if (!byIp.ok) return tooManyRequests(byIp, "Too many downloads");
  const authorization = request.headers.get("authorization");
  const check = authorization
    ? await requireLicense(authorization, "templates", request.nextUrl.origin)
    : await sessionLicense(request);
  if (!check.ok) {
    return Response.json({ error: check.error, message: check.message }, { status: check.status });
  }
  const zip = await readTemplatesZip();
  if (!zip) {
    log.error("templates zip missing from the build", { licenseId: check.license.id });
    return Response.json({ error: "unavailable", message: "Try again later." }, { status: 503 });
  }
  log.info("templates downloaded", { licenseId: check.license.id });
  return new Response(new Uint8Array(zip), {
    headers: {
      "content-type": "application/zip",
      "content-disposition": `attachment; filename="${TEMPLATES_ZIP}"`,
      "cache-control": "private, no-store",
    },
  });
}

/** A signed-in customer's active license that includes templates. */
async function sessionLicense(request: NextRequest): Promise<KeyCheck> {
  const origin = request.nextUrl.origin;
  const signedIn = await customerForSession(request.cookies.get(SESSION_COOKIE)?.value);
  if (!signedIn) {
    return {
      ok: false,
      status: 401,
      error: "not_signed_in",
      message: `Sign in at ${origin}/account, or send your license key as "Authorization: Bearer <key>".`,
    };
  }
  const db = await getDb();
  const active = await db
    .select()
    .from(licenses)
    .where(and(eq(licenses.customerId, signedIn.customer.id), eq(licenses.status, "active")));
  const license = active.find((l) => ENTITLEMENTS[l.tier].templates);
  if (!license) {
    return {
      ok: false,
      status: 403,
      error: "not_in_plan",
      message: `Your plan does not include the templates. Upgrade at ${origin}/pricing.`,
    };
  }
  return { ok: true, license, entitlements: ENTITLEMENTS[license.tier] };
}
