import "server-only";
// What a signed-in customer sees and can change. Every function takes the customer id from the
// session and only touches rows that belong to it.
import { and, desc, eq, inArray, ne } from "drizzle-orm";
import { ENTITLEMENTS, type Entitlements } from "@/lib/pricing";
import { generateLicenseKey } from "./crypto";
import { getDb, type Db } from "./db";
import { customers, githubSeats, licenses, orders } from "./db/schema";
import { getEmailSender } from "./email";
import { keyRegeneratedEmail } from "./email/templates";
import { log } from "./log";
import { getPaymentProvider } from "./payments";
import type { License } from "./store/licenses";
import { addSeat, removeSeat, type Seat } from "./store/seats";

export type AccountLicense = License & { seats: Seat[]; entitlements: Entitlements };
export type AccountOrder = typeof orders.$inferSelect;

export async function getAccount(customerId: string, db?: Db) {
  const d = db ?? (await getDb());
  const owned = await d
    .select()
    .from(licenses)
    .where(eq(licenses.customerId, customerId))
    .orderBy(desc(licenses.createdAt));
  const seats = owned.length
    ? await d
        .select()
        .from(githubSeats)
        .where(
          and(
            inArray(
              githubSeats.licenseId,
              owned.map((l) => l.id),
            ),
            ne(githubSeats.status, "removed"),
          ),
        )
        .orderBy(githubSeats.createdAt)
    : [];
  const history = await d
    .select()
    .from(orders)
    .where(eq(orders.customerId, customerId))
    .orderBy(desc(orders.createdAt));
  return {
    licenses: owned.map((l): AccountLicense => ({
      ...l,
      seats: seats.filter((s) => s.licenseId === l.id),
      entitlements: ENTITLEMENTS[l.tier],
    })),
    orders: history,
  };
}

/** What the customer's active licenses unlock, combined. */
export async function accessFor(
  customerId: string,
  db?: Db,
): Promise<Pick<Entitlements, "proComponents" | "templates">> {
  const d = db ?? (await getDb());
  const active = await d
    .select({ tier: licenses.tier })
    .from(licenses)
    .where(and(eq(licenses.customerId, customerId), eq(licenses.status, "active")));
  return {
    proComponents: active.some((l) => ENTITLEMENTS[l.tier].proComponents),
    templates: active.some((l) => ENTITLEMENTS[l.tier].templates),
  };
}

export class AccountError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AccountError";
  }
}

async function ownedLicense(d: Db, customerId: string, licenseId: string): Promise<License> {
  const [license] = await d
    .select()
    .from(licenses)
    .where(and(eq(licenses.id, licenseId), eq(licenses.customerId, customerId)));
  if (!license) throw new AccountError("That license is not on your account.");
  return license;
}

/**
 * Replaces a license's key; the old key stops working at once. Returns the new key, which is
 * shown once and never stored. The customer gets a notice (without the key).
 */
export async function regenerateKey(
  customerId: string,
  licenseId: string,
  site: string,
  db?: Db,
): Promise<{ key: string; keyLast4: string }> {
  const d = db ?? (await getDb());
  const license = await ownedLicense(d, customerId, licenseId);
  if (license.status !== "active") throw new AccountError("This license is not active.");
  const key = generateLicenseKey();
  await d
    .update(licenses)
    .set({
      keyId: key.keyId,
      keyHash: key.keyHash,
      keyLast4: key.keyLast4,
      keyRotatedAt: new Date(),
    })
    .where(eq(licenses.id, licenseId));
  log.info("license key regenerated", { licenseId });
  const [customer] = await d.select().from(customers).where(eq(customers.id, customerId));
  try {
    await getEmailSender().send(
      keyRegeneratedEmail({ to: customer!.email, site, keyLast4: key.keyLast4 }),
    );
  } catch {
    // The new key already works and is on screen; a missing notice must not hide it.
    log.warn("key regenerated notice not sent", { licenseId });
  }
  return { key: key.key, keyLast4: key.keyLast4 };
}

export async function addGitHubSeat(
  customerId: string,
  licenseId: string,
  username: string,
  db?: Db,
): Promise<Seat> {
  const d = db ?? (await getDb());
  await ownedLicense(d, customerId, licenseId);
  return addSeat(licenseId, username, d);
}

export async function removeGitHubSeat(
  customerId: string,
  licenseId: string,
  seatId: string,
  db?: Db,
): Promise<void> {
  const d = db ?? (await getDb());
  await ownedLicense(d, customerId, licenseId);
  await removeSeat(licenseId, seatId, d);
}

/** The payment provider's customer portal (receipts, invoices), or null if there is none. */
export async function receiptsUrl(customerId: string, db?: Db): Promise<string | null> {
  const d = db ?? (await getDb());
  const [customer] = await d.select().from(customers).where(eq(customers.id, customerId));
  if (!customer?.providerCustomerId) return null;
  const provider = getPaymentProvider();
  return provider.customerPortalUrl
    ? provider.customerPortalUrl(customer.providerCustomerId)
    : null;
}
