"use client";
// Cookieless, Plausible-style analytics. On only when NEXT_PUBLIC_ANALYTICS_DOMAIN is set and the
// browser does not send Do Not Track or Global Privacy Control. Nothing is stored on the device
// (no cookies, no localStorage), so no consent banner is needed. Events go straight to the
// Plausible Events API; no third-party script is loaded. URLs are sent without query strings.
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  bareUrl,
  doNotTrack,
  plausibleEndpoint,
  setAnalyticsSink,
  toProps,
  track,
  type AnalyticsEvents,
  type PlausibleBody,
} from "@/lib/analytics";

const DOMAIN = process.env.NEXT_PUBLIC_ANALYTICS_DOMAIN;
const ENDPOINT = plausibleEndpoint(process.env.NEXT_PUBLIC_ANALYTICS_HOST);

function send(body: PlausibleBody) {
  // text/plain keeps this a "simple" request (no CORS preflight); keepalive lets it finish
  // when the visitor navigates away.
  void fetch(ENDPOINT, {
    method: "POST",
    headers: { "content-type": "text/plain" },
    body: JSON.stringify(body),
    keepalive: true,
  }).catch(() => {});
}

export function Analytics() {
  const pathname = usePathname();
  const enabled = useRef(false);

  useEffect(() => {
    if (!DOMAIN || doNotTrack(navigator, window as { doNotTrack?: string })) {
      setAnalyticsSink(null);
      return;
    }
    enabled.current = true;
    setAnalyticsSink((event, data) => {
      send({
        name: event,
        url: bareUrl(location.href),
        domain: DOMAIN,
        referrer: bareUrl(document.referrer) || null,
        ...(event === "pageview" ? {} : { props: toProps(data as AnalyticsEvents[typeof event]) }),
      });
    });
    return () => setAnalyticsSink(null);
  }, []);

  // One pageview per client-side navigation (and the first load).
  useEffect(() => {
    track("pageview", {});
  }, [pathname]);

  return null;
}

/** Tracks an event once when the page that renders it mounts. */
export function TrackOnMount<E extends "pricing_view" | "checkout_success">({
  event,
}: {
  event: E;
}) {
  useEffect(() => {
    track(event, {} as AnalyticsEvents[E]);
  }, [event]);
  return null;
}
