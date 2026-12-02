// Counts free registry installs (GET /r/<name>.json, static files in public/r) as the
// server-side registry_install event, after the response is sent. Does nothing unless
// NEXT_PUBLIC_ANALYTICS_DOMAIN is set. Pro installs are counted in app/r/pro/[name]/route.ts.
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { freeInstallName, trackServerEvent } from "@/server/analytics";

export function proxy(request: NextRequest, event: NextFetchEvent) {
  const name = request.method === "GET" ? freeInstallName(request.nextUrl.pathname) : null;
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

// Only the registry folder; the function itself picks out free item installs.
export const config = { matcher: "/r/:path*" };
