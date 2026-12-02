import "server-only";
// Server configuration, read from the environment and validated with zod. Parsed lazily (the
// build runs without secrets); each feature asks for exactly what it needs with `need()`, which
// fails with a message naming the missing variables. Every variable is listed in .env.example.
import { z } from "zod";

const optional = z
  .string()
  .trim()
  .transform((v) => (v === "" ? undefined : v))
  .optional();

const schema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),

  // Database: a postgres:// URL in production; pglite://memory or pglite://<dir> embeds Postgres
  // (development, tests, CI). Unset outside production means pglite://.data/pglite.
  DATABASE_URL: optional,

  // Payments
  PAYMENT_PROVIDER: z.enum(["polar", "mock"]).default("polar"),
  ALLOW_MOCK_PAYMENTS: optional,
  POLAR_SERVER: z.enum(["sandbox", "production"]).default("sandbox"),
  POLAR_ACCESS_TOKEN: optional,
  POLAR_WEBHOOK_SECRET: optional,
  POLAR_PRODUCT_ID_PERSONAL: optional,
  POLAR_PRODUCT_ID_PRO: optional,
  POLAR_PRODUCT_ID_TEAM: optional,

  // Email
  EMAIL_PROVIDER: z.enum(["console", "resend"]).default("console"),
  RESEND_API_KEY: optional,
  EMAIL_FROM: z.string().default("FrameKit <hello@framekit.localhost>"),
  DEV_EMAIL_DIR: z.string().default(".dev-emails"),

  // Secrets for license keys and sign-in. Required in production; development gets fixed
  // placeholders so a fresh clone runs.
  LICENSE_KEY_PEPPER: optional,
  SESSION_SECRET: optional,

  // GitHub access for Pro and Team buyers
  GITHUB_TOKEN: optional,
  GITHUB_REPO: optional, // owner/name of the private Pro repository
  GITHUB_ORG: optional, // Team licenses: organization...
  GITHUB_TEAM_SLUG: optional, // ...and the team with read access to the repository

  // Analytics (Plausible-compatible, cookieless)
  NEXT_PUBLIC_ANALYTICS_DOMAIN: optional,
  NEXT_PUBLIC_ANALYTICS_HOST: z.url().default("https://plausible.io"),
});

export type ServerEnv = z.infer<typeof schema>;

let cached: ServerEnv | null = null;

/** The validated environment. Throws a readable error if a variable has an invalid value. */
export function env(source: Record<string, string | undefined> = process.env): ServerEnv {
  if (source === process.env && cached) return cached;
  const parsed = schema.safeParse(source);
  if (!parsed.success) {
    const fields = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);
    throw new Error(`Invalid environment:\n  ${fields.join("\n  ")}`);
  }
  if (source === process.env) cached = parsed.data;
  return parsed.data;
}

/** For tests that change process.env. */
export function resetEnvCache(): void {
  cached = null;
}

type Key = keyof ServerEnv;
type Present<K extends Key> = { [P in K]-?: NonNullable<ServerEnv[P]> };

/** The variables `keys`, or an error naming the missing ones and what needs them. */
export function need<K extends Key>(feature: string, keys: readonly K[], e = env()): Present<K> {
  const missing = keys.filter((k) => e[k] === undefined);
  if (missing.length > 0) {
    throw new Error(`${feature} needs ${missing.join(", ")} (see apps/docs/.env.example)`);
  }
  return Object.fromEntries(keys.map((k) => [k, e[k]])) as Present<K>;
}

const DEV_PLACEHOLDER = "dev-only-not-secret-change-me";

/** A secret that must be set in production and falls back to a placeholder elsewhere. */
/**
 * Test mode (mock payments, placeholder secrets) needs ALLOW_MOCK_PAYMENTS=1 and, in a production
 * build, a localhost site URL: a real deployment can never hand out licenses for free, even if
 * the variable is set by mistake.
 */
export function testModeAllowed(e = env()): boolean {
  if (e.ALLOW_MOCK_PAYMENTS !== "1") return false;
  if (e.NODE_ENV !== "production") return true;
  try {
    return ["localhost", "127.0.0.1", "[::1]"].includes(new URL(e.NEXT_PUBLIC_SITE_URL).hostname);
  } catch {
    return false;
  }
}

export function secret(name: "LICENSE_KEY_PEPPER" | "SESSION_SECRET", e = env()): string {
  const value = e[name];
  if (value) {
    if (e.NODE_ENV === "production" && value.length < 32) {
      throw new Error(`${name} must be at least 32 characters`);
    }
    return value;
  }
  if (e.NODE_ENV === "production" && !testModeAllowed(e)) {
    throw new Error(`${name} is required in production (see apps/docs/.env.example)`);
  }
  return `${DEV_PLACEHOLDER}:${name}`;
}

export const siteUrl = (e = env()) => e.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
