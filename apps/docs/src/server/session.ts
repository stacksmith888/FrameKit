import "server-only";
// The signed-in customer of the current request (session cookie), for pages, Server Actions
// and route handlers.
import { cookies } from "next/headers";
import {
  customerForSession,
  SESSION_COOKIE,
  SESSION_DAYS,
  SIGNED_IN_HINT_COOKIE,
  type NewSession,
  type SignedIn,
} from "./auth";
import { env } from "./env";

export async function getSignedIn(): Promise<SignedIn | null> {
  const store = await cookies();
  return customerForSession(store.get(SESSION_COOKIE)?.value);
}

export async function sessionToken(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

const base = () => ({
  path: "/",
  sameSite: "lax" as const,
  secure: env().NODE_ENV === "production",
});

export async function setSessionCookies(session: NewSession): Promise<void> {
  const store = await cookies();
  const maxAge = SESSION_DAYS * 86_400;
  store.set(SESSION_COOKIE, session.token, { ...base(), httpOnly: true, maxAge });
  store.set(SIGNED_IN_HINT_COOKIE, "1", { ...base(), httpOnly: false, maxAge });
}

export async function clearSessionCookies(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  store.delete(SIGNED_IN_HINT_COOKIE);
}
