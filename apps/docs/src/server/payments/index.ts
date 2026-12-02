import "server-only";
// The configured payment provider (PAYMENT_PROVIDER): polar, or mock for tests.
import { env, need, testModeAllowed, type ServerEnv } from "../env";
import { mockProvider } from "./mock";
import { polarProvider } from "./polar";
import type { PaymentProvider } from "./types";

export * from "./types";

/** True when the mock provider (and its /dev pages) may be used. */
export const mockPaymentsAllowed = (e: ServerEnv = env()) =>
  e.PAYMENT_PROVIDER === "mock" && testModeAllowed(e);

/**
 * For the test-mode routes and page: mock payments are allowed and, in a production build, the
 * request itself is for localhost (a second guard if the site URL is missing or wrong).
 */
export function mockRequestAllowed(url: URL, e: ServerEnv = env()): boolean {
  if (!mockPaymentsAllowed(e)) return false;
  return e.NODE_ENV !== "production" || ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
}

let override: PaymentProvider | null = null;

export function setPaymentProviderForTests(provider: PaymentProvider | null): void {
  override = provider;
}

export function getPaymentProvider(e: ServerEnv = env()): PaymentProvider {
  if (override) return override;
  if (e.PAYMENT_PROVIDER === "mock") {
    if (!mockPaymentsAllowed(e)) {
      throw new Error(
        "PAYMENT_PROVIDER=mock is for tests only: it needs ALLOW_MOCK_PAYMENTS=1 (and a localhost site URL in production builds)",
      );
    }
    return mockProvider();
  }
  const v = need(
    "Polar payments",
    [
      "POLAR_ACCESS_TOKEN",
      "POLAR_WEBHOOK_SECRET",
      "POLAR_PRODUCT_ID_PERSONAL",
      "POLAR_PRODUCT_ID_PRO",
      "POLAR_PRODUCT_ID_TEAM",
    ],
    e,
  );
  return polarProvider({
    server: e.POLAR_SERVER,
    accessToken: v.POLAR_ACCESS_TOKEN,
    webhookSecret: v.POLAR_WEBHOOK_SECRET,
    productIds: {
      personal: v.POLAR_PRODUCT_ID_PERSONAL,
      pro: v.POLAR_PRODUCT_ID_PRO,
      team: v.POLAR_PRODUCT_ID_TEAM,
    },
  });
}
