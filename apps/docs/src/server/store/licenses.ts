import "server-only";
// License keys presented by buyers' tools (the shadcn CLI, curl): `Authorization: Bearer <key>`.
// Keys are looked up by their public key id and checked against the stored hash in constant
// time. Answers never say more than needed and never echo the key.
import { eq } from "drizzle-orm";
import { ENTITLEMENTS, type Entitlements } from "@/lib/pricing";
import { parseLicenseKey, verifyLicenseKey } from "../crypto";
import { getDb, type Db } from "../db";
import { licenses } from "../db/schema";

export type License = typeof licenses.$inferSelect;

/** The key from an `Authorization: Bearer …` header, or null. */
export function bearerKey(header: string | null): string | null {
  const match = /^Bearer\s+(\S+)\s*$/i.exec(header ?? "");
  return match ? match[1]! : null;
}

// Compared against when the key id is unknown, so both paths do the same work.
const NO_HASH = "0".repeat(64);

/** The license a key belongs to (active or not), or null when the key is not valid. */
export async function findLicenseByKey(key: string, db?: Db): Promise<License | null> {
  const parsed = parseLicenseKey(key);
  if (!parsed) return null;
  const d = db ?? (await getDb());
  const [row] = await d.select().from(licenses).where(eq(licenses.keyId, parsed.keyId));
  const valid = verifyLicenseKey(key, row?.keyHash ?? NO_HASH);
  return row && valid ? row : null;
}

export type KeyCheck =
  | { ok: true; license: License; entitlements: Entitlements }
  | { ok: false; status: 401 | 403; error: string; message: string };

/**
 * Checks a request's license key for a feature. 401: no key or not a valid key (fix the
 * credentials); 403: a valid key that may not have it (revoked, or not in the plan).
 */
export async function requireLicense(
  authorization: string | null,
  feature: keyof Omit<Entitlements, "seats">,
  site: string,
  db?: Db,
): Promise<KeyCheck> {
  const help = `See ${site}/install-pro for setup.`;
  const key = bearerKey(authorization);
  if (!key) {
    return {
      ok: false,
      status: 401,
      error: "missing_license_key",
      message: `This is a FrameKit Pro item and needs your license key. Set FRAMEKIT_LICENSE_KEY and send it as "Authorization: Bearer <key>". ${help}`,
    };
  }
  const license = await findLicenseByKey(key, db);
  if (!license) {
    return {
      ok: false,
      status: 401,
      error: "invalid_license_key",
      message: `The FrameKit license key is not valid. Check FRAMEKIT_LICENSE_KEY (it starts with fk_live_), or get the current key from ${site}/account. ${help}`,
    };
  }
  if (license.status !== "active") {
    return {
      ok: false,
      status: 403,
      error: "license_revoked",
      message: `This FrameKit license is no longer active. If you think this is a mistake, reply to your purchase email. ${help}`,
    };
  }
  const entitlements = ENTITLEMENTS[license.tier];
  if (!entitlements[feature]) {
    return {
      ok: false,
      status: 403,
      error: "not_in_plan",
      message: `Your FrameKit ${license.tier} plan does not include this. Upgrade at ${site}/pricing.`,
    };
  }
  return { ok: true, license, entitlements };
}
