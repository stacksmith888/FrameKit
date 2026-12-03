// Paid plans: Pro and Team licenses, checkout, accounts, the private registry and downloads.
// Off by default: every component and template is free, the paid pages and endpoints answer 404
// (proxy.ts), and nothing links to them. The code stays, switched off, so it can come back:
// set NEXT_PUBLIC_PAID_PLANS=on with the payment, database and email variables in .env.example.
// The site's copy is written for the free site; review it before turning paid plans back on.
export const PAID_PLANS = process.env.NEXT_PUBLIC_PAID_PLANS === "on";

/** Paths that exist only with paid plans (pages and endpoints, with everything under them). */
export const PAID_PATHS = [
  "/pricing",
  "/account",
  "/install-pro",
  "/thank-you",
  "/refunds",
  "/dev",
  "/r/pro",
  "/api/checkout",
  "/api/webhooks",
  "/api/license",
  "/api/account",
  "/api/downloads",
  "/api/pro",
  "/api/dev",
] as const;

/** True if `pathname` is one of PAID_PATHS or under one. */
export function isPaidPath(pathname: string): boolean {
  return PAID_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/** The public templates download (built by scripts/build-downloads.ts when paid plans are off). */
export const TEMPLATES_ZIP = "/downloads/framekit-templates.zip";
