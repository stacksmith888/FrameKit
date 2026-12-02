// GET /api/license with "Authorization: Bearer <key>": what a license key is for, so buyers
// and their CI can check a key. Never returns the key or who owns it.
import type { NextRequest } from "next/server";
import { ENTITLEMENTS } from "@/lib/pricing";
import { clientIp, LIMITS, rateLimit, tooManyRequests } from "@/server/rate-limit";
import { bearerKey, findLicenseByKey } from "@/server/store/licenses";

const PRIVATE = { "cache-control": "private, no-store", vary: "authorization" };

export async function GET(request: NextRequest) {
  const byIp = await rateLimit("license-ip", clientIp(request.headers), LIMITS.registryIp);
  if (!byIp.ok) return tooManyRequests(byIp, "Too many license lookups");
  const key = bearerKey(request.headers.get("authorization"));
  const license = key ? await findLicenseByKey(key) : null;
  if (!license) {
    return Response.json(
      {
        error: "invalid_license_key",
        message: 'Send a valid key as "Authorization: Bearer <key>".',
      },
      { status: 401, headers: PRIVATE },
    );
  }
  const byKey = await rateLimit("license-key", license.keyId, LIMITS.registryKey);
  if (!byKey.ok) return tooManyRequests(byKey, "Too many license lookups for this key");
  return Response.json(
    {
      status: license.status,
      tier: license.tier,
      seats: license.seatLimit,
      keyLast4: license.keyLast4,
      includes: ENTITLEMENTS[license.tier],
      createdAt: license.createdAt,
    },
    { headers: PRIVATE },
  );
}
