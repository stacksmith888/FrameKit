"use server";
// Account Server Actions. Next.js only runs actions for same-origin POSTs (Origin is checked
// against Host); account actions also require the session's CSRF token and are rate-limited per
// customer. Inputs are validated with zod. Messages returned here are shown to the user.
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  AccountError,
  addGitHubSeat,
  receiptsUrl,
  regenerateKey,
  removeGitHubSeat,
} from "@/server/account";
import { consumeSignIn, csrfToken, emailSchema, endSession, requestSignIn } from "@/server/auth";
import { sameDigest } from "@/server/crypto";
import { siteUrl } from "@/server/env";
import { errorMessage, log } from "@/server/log";
import { clientIp, LIMITS, rateLimit } from "@/server/rate-limit";
import {
  clearSessionCookies,
  getSignedIn,
  sessionToken,
  setSessionCookies,
} from "@/server/session";
import { SeatError } from "@/server/store/seats";

export type ActionResult =
  { status: "idle" } | { status: "ok"; message: string } | { status: "error"; message: string };

export type KeyResult =
  { status: "idle" } | { status: "key"; key: string } | { status: "error"; message: string };

const TRY_LATER = "Too many attempts. Please wait a few minutes and try again.";

// ---- Signing in -------------------------------------------------------------------------------

export async function requestSignInAction(
  _prev: ActionResult,
  form: FormData,
): Promise<ActionResult> {
  const email = emailSchema.safeParse(form.get("email"));
  if (!email.success) return { status: "error", message: "Enter a valid email address." };
  const ip = clientIp(await headers());
  const [byIp, byEmail] = await Promise.all([
    rateLimit("sign-in-ip", ip, { ...LIMITS.signIn, max: LIMITS.signIn.max * 4 }),
    rateLimit("sign-in-email", email.data, LIMITS.signIn),
  ]);
  if (!byIp.ok || !byEmail.ok) return { status: "error", message: TRY_LATER };
  try {
    await requestSignIn(email.data, siteUrl());
  } catch (error) {
    log.error("sign-in email failed", { error: errorMessage(error) });
    return { status: "error", message: "We couldn't send the email. Please try again." };
  }
  // The same answer whether or not the address has a purchase.
  return {
    status: "ok",
    message: `Check your inbox: if ${email.data} has a FrameKit purchase, a sign-in link is on its way. It works once, for 15 minutes.`,
  };
}

const tokenSchema = z.string().min(20).max(100);

export async function completeSignInAction(form: FormData): Promise<void> {
  const token = tokenSchema.safeParse(form.get("token"));
  const session = token.success ? await consumeSignIn(token.data) : null;
  if (!session) redirect("/account?signin=expired");
  await setSessionCookies(session);
  redirect("/account");
}

// ---- Signed-in actions ------------------------------------------------------------------------

/** The signed-in customer, if the form's CSRF token matches and the rate limit allows. */
async function authorize(form: FormData): Promise<{ customerId: string } | { error: string }> {
  const signedIn = await getSignedIn();
  if (!signedIn) return { error: "Your session ended. Sign in again." };
  const given = form.get("csrf");
  if (typeof given !== "string" || !sameDigest(given, csrfToken(signedIn.sessionHash))) {
    return { error: "This form expired. Reload the page and try again." };
  }
  const limit = await rateLimit("account", signedIn.customer.id, LIMITS.account);
  if (!limit.ok) return { error: TRY_LATER };
  return { customerId: signedIn.customer.id };
}

const idSchema = z.uuid();

function userMessage(error: unknown): string {
  if (error instanceof AccountError || error instanceof SeatError) return error.message;
  log.error("account action failed", { error: errorMessage(error) });
  return "Something went wrong. Please try again.";
}

export async function regenerateKeyAction(_prev: KeyResult, form: FormData): Promise<KeyResult> {
  const auth = await authorize(form);
  if ("error" in auth) return { status: "error", message: auth.error };
  const licenseId = idSchema.safeParse(form.get("licenseId"));
  if (!licenseId.success) return { status: "error", message: "Unknown license." };
  try {
    const { key } = await regenerateKey(auth.customerId, licenseId.data, siteUrl());
    revalidatePath("/account");
    return { status: "key", key };
  } catch (error) {
    return { status: "error", message: userMessage(error) };
  }
}

export async function addSeatAction(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const auth = await authorize(form);
  if ("error" in auth) return { status: "error", message: auth.error };
  const licenseId = idSchema.safeParse(form.get("licenseId"));
  const username = z.string().max(64).safeParse(form.get("username"));
  if (!licenseId.success || !username.success) {
    return { status: "error", message: "Enter a GitHub username." };
  }
  try {
    const seat = await addGitHubSeat(auth.customerId, licenseId.data, username.data);
    revalidatePath("/account");
    return {
      status: "ok",
      message:
        seat.status === "active"
          ? `${seat.username} already has access.`
          : `Invited ${seat.username}. GitHub emails them an invitation to accept.`,
    };
  } catch (error) {
    return { status: "error", message: userMessage(error) };
  }
}

export async function removeSeatAction(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const auth = await authorize(form);
  if ("error" in auth) return { status: "error", message: auth.error };
  const licenseId = idSchema.safeParse(form.get("licenseId"));
  const seatId = idSchema.safeParse(form.get("seatId"));
  if (!licenseId.success || !seatId.success) return { status: "error", message: "Unknown seat." };
  try {
    await removeGitHubSeat(auth.customerId, licenseId.data, seatId.data);
    revalidatePath("/account");
    return { status: "ok", message: "Access removed." };
  } catch (error) {
    return { status: "error", message: userMessage(error) };
  }
}

export async function receiptsAction(form: FormData): Promise<void> {
  const auth = await authorize(form);
  if ("error" in auth) redirect("/account");
  let url: string | null = null;
  try {
    url = await receiptsUrl(auth.customerId);
  } catch (error) {
    log.error("customer portal failed", { error: errorMessage(error) });
  }
  redirect(url ?? "/account?receipts=unavailable");
}

export async function signOutAction(form: FormData): Promise<void> {
  const auth = await authorize(form);
  // Signing out always clears this browser's cookies, even with a stale form.
  if (!("error" in auth)) await endSession(await sessionToken());
  await clearSessionCookies();
  redirect("/account");
}
