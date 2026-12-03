// 1. Without paid plans (lib/plans.ts), the paid pages and endpoints answer 404.
// 2. Counts free registry installs (GET /r/<name>.json, static files in public/r) as the
//    server-side registry_install event, after the response is sent. Does nothing unless
//    NEXT_PUBLIC_ANALYTICS_DOMAIN is set. Pro installs are counted in app/r/pro/[name]/route.ts.
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { isPaidPath, PAID_PLANS } from "@/lib/plans";
import { freeInstallName, trackServerEvent } from "@/server/analytics";

/** Not a route: rewriting to it renders the site's 404 page with a 404 status. */
const NOT_FOUND = "/_paid-plans-off";

export function proxy(request: NextRequest, event: NextFetchEvent) {
  const { pathname } = request.nextUrl;
  if (!PAID_PLANS && isPaidPath(pathname)) {
    return pathname.startsWith("/api/") || pathname.startsWith("/r/")
      ? NextResponse.json({ error: "not_found" }, { status: 404 })
      : NextResponse.rewrite(new URL(NOT_FOUND, request.url));
  }
  const name = request.method === "GET" ? freeInstallName(pathname) : null;
  if (name && process.env.NEXT_PUBLIC_ANALYTICS_DOMAIN) {
    event.waitUntil(
      trackServerEvent(
        "registry_install",
        { component: name, tier: "free" },
        `${request.nextUrl.origin}/r/${name}.json`,
      ),
    );
  }
  return NextResponse.next();
}

// The registry folder, and the paid paths (lib/plans.ts PAID_PATHS; matchers must be literals).
export const config = {
  matcher: [
    "/r/:path*",
    "/pricing",
    "/account/:path*",
    "/install-pro",
    "/thank-you",
    "/refunds",
    "/dev/:path*",
    "/api/checkout/:path*",
    "/api/webhooks/:path*",
    "/api/license/:path*",
    "/api/account/:path*",
    "/api/downloads/:path*",
    "/api/pro/:path*",
    "/api/dev/:path*",
  ],
};
