import "server-only";
// Passwordless sign-in for buyers.
//
// 1. requestSignIn: a random 32-byte token is emailed as a link; only its keyed hash (HMAC with
//    SESSION_SECRET) is stored, with a 15-minute expiry. Addresses without a purchase get a
//    "no purchase for this address" email instead; the page says the same thing either way.
// 2. The link opens a page with a "Sign in" button (so mail scanners that open links do not use
//    it up); the button calls consumeSignIn, which marks the token used in the same statement
//    that checks it, so a link works exactly once.
// 3. The session is another random token in an httpOnly, SameSite=Lax cookie; again only its
//    hash is stored. Signing out deletes it.
import { and, eq, gt, isNull, lt } from "drizzle-orm";
import { z } from "zod";
import { generateToken, hashToken, hmac } from "./crypto";
import { getDb, type Db } from "./db";
import { customers, loginTokens, sessions } from "./db/schema";
import { getEmailSender } from "./email";
import { noAccountEmail, signInEmail } from "./email/templates";
import { secret } from "./env";

export const SESSION_COOKIE = "fk_session";
/** Not secret: tells the browser a session may exist, so pages only ask the server if so. */
export const SIGNED_IN_HINT_COOKIE = "fk_signed_in";
export const LINK_MINUTES = 15;
export const SESSION_DAYS = 30;

export const emailSchema = z
  .email()
  .max(254)
  .transform((e) => e.trim().toLowerCase());

export type Customer = typeof customers.$inferSelect;

/** Emails a sign-in link (or a "no purchase" note). Rate limiting is the caller's job. */
export async function requestSignIn(
  email: string,
  site: string,
  db?: Db,
  now = new Date(),
): Promise<void> {
  const d = db ?? (await getDb());
  const [customer] = await d.select().from(customers).where(eq(customers.email, email));
  if (!customer) {
    await getEmailSender().send(noAccountEmail({ to: email, site }));
    return;
  }
  const { token, hash } = generateToken();
  await d.insert(loginTokens).values({
    tokenHash: hash,
    email,
    expiresAt: new Date(now.getTime() + LINK_MINUTES * 60_000),
  });
  const link = `${site}/account/verify?token=${encodeURIComponent(token)}`;
  await getEmailSender().send(signInEmail({ to: email, link, minutes: LINK_MINUTES }));
}

export type NewSession = { token: string; customerId: string; expiresAt: Date };

/** Uses a sign-in token (once) and opens a session, or returns null. */
export async function consumeSignIn(
  token: string,
  db?: Db,
  now = new Date(),
): Promise<NewSession | null> {
  if (!/^[\w-]{20,100}$/.test(token)) return null;
  const d = db ?? (await getDb());
  const [used] = await d
    .update(loginTokens)
    .set({ usedAt: now })
    .where(
      and(
        eq(loginTokens.tokenHash, hashToken(token)),
        isNull(loginTokens.usedAt),
        gt(loginTokens.expiresAt, now),
      ),
    )
    .returning({ email: loginTokens.email });
  if (!used) return null;
  const [customer] = await d.select().from(customers).where(eq(customers.email, used.email));
  if (!customer) return null;
  const session = generateToken();
  const expiresAt = new Date(now.getTime() + SESSION_DAYS * 86_400_000);
  await d.insert(sessions).values({ tokenHash: session.hash, customerId: customer.id, expiresAt });
  // Housekeeping: old tokens and sessions are useless; drop them now and then.
  await d
    .delete(loginTokens)
    .where(lt(loginTokens.expiresAt, new Date(now.getTime() - 86_400_000)));
  await d.delete(sessions).where(lt(sessions.expiresAt, now));
  return { token: session.token, customerId: customer.id, expiresAt };
}

export type SignedIn = { customer: Customer; sessionHash: string };

/** The customer a session token belongs to, if the session is still valid. */
export async function customerForSession(
  token: string | undefined,
  db?: Db,
  now = new Date(),
): Promise<SignedIn | null> {
  if (!token || !/^[\w-]{20,100}$/.test(token)) return null;
  const d = db ?? (await getDb());
  const sessionHash = hashToken(token);
  const [row] = await d
    .select({ customer: customers })
    .from(sessions)
    .innerJoin(customers, eq(customers.id, sessions.customerId))
    .where(and(eq(sessions.tokenHash, sessionHash), gt(sessions.expiresAt, now)));
  return row ? { customer: row.customer, sessionHash } : null;
}

export async function endSession(token: string | undefined, db?: Db): Promise<void> {
  if (!token) return;
  const d = db ?? (await getDb());
  await d.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
}

/** Per-session CSRF token for account forms (on top of Next's Origin check for actions). */
export function csrfToken(sessionHash: string): string {
  return hmac(`csrf:${sessionHash}`, secret("SESSION_SECRET"));
}
