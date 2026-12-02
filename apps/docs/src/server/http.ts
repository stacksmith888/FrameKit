import "server-only";
// Helpers for route handlers.
import type { NextRequest } from "next/server";

/**
 * CSRF check for state-changing requests from our own pages: the browser-set Origin header (or
 * Sec-Fetch-Site) must say the request comes from this site. Cross-site forms and fetches fail.
 */
export function isSameOrigin(request: NextRequest): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return false;
  const origin = request.headers.get("origin");
  if (origin) return origin === request.nextUrl.origin;
  // No Origin header: only accept if the browser vouched for it.
  return site === "same-origin";
}

export function forbiddenCrossSite() {
  return Response.json(
    { error: "cross_site", message: "Cross-site requests are not allowed." },
    { status: 403 },
  );
}

/** A 303 redirect (a POST answered with a page to GET). */
export function seeOther(url: string | URL) {
  return new Response(null, { status: 303, headers: { location: String(url) } });
}
