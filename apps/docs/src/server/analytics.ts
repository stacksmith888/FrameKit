// Server-side analytics events (registry installs), sent to the Plausible Events API when
// NEXT_PUBLIC_ANALYTICS_DOMAIN is set. Never sends the buyer's IP address, license key or
// any other identifier: every event comes from the server, with the component and its tier.
import { plausibleEndpoint, toProps, type AnalyticsEvents } from "@/lib/analytics";

type Source = Record<string, string | undefined>;

export async function trackServerEvent<E extends "registry_install">(
  event: E,
  data: AnalyticsEvents[E],
  url: string,
  source: Source = process.env,
  fetcher: typeof fetch = fetch,
): Promise<void> {
  const domain = source.NEXT_PUBLIC_ANALYTICS_DOMAIN?.trim();
  if (!domain) return;
  try {
    await fetcher(plausibleEndpoint(source.NEXT_PUBLIC_ANALYTICS_HOST), {
      method: "POST",
      headers: { "content-type": "application/json", "user-agent": "framekit-server" },
      body: JSON.stringify({ name: event, url, domain, props: toProps(data) }),
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    // Analytics never affects a request.
  }
}

/** Free registry item names that count as an install (not the index or shared base). */
export function freeInstallName(pathname: string): string | null {
  const match = /^\/r\/([a-z0-9-]+)\.json$/.exec(pathname);
  if (!match || match[1] === "registry" || match[1] === "framekit-base") return null;
  return match[1]!;
}
