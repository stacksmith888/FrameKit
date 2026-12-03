// Site analytics: typed events, sent to whatever setAnalyticsSink installs. <Analytics/> (root
// layout) installs the cookieless Plausible sink when NEXT_PUBLIC_ANALYTICS_DOMAIN is set and
// the visitor has not asked not to be tracked; otherwise it turns analytics off. Events carry ids
// and choices only: never emails, keys, prop values or query strings.
//
// Events tracked before that decision (a page's own effects run before the layout's) wait in a
// short queue and are sent or dropped with it.
import type { CodeTabId } from "@/playground/codegen";
import type { View } from "@/playground/share";
import type { PaidTierId } from "./pricing";
import type { TryErrorReason, TryExampleId } from "./try";

export type AnalyticsEvents = {
  pageview: Record<string, never>;
  // Playground
  playground_open: { itemId: string; shared: boolean };
  item_select: { itemId: string; tier: "free" | "pro" };
  /** Throttled per prop (see playground/analytics.ts). */
  prop_change: { itemId: string; prop: string };
  view_change: { itemId: string; view: View };
  code_copy: { itemId: string; tab: CodeTabId };
  share_click: { itemId: string; localImages: boolean };
  unlock_click: { itemId: string };
  // /try: `example` names the repository only for the prefilled examples ("custom" otherwise).
  try_repo_submit: { example: TryExampleId | "custom" };
  try_repo_success: { example: TryExampleId | "custom"; empty: boolean };
  try_repo_error: { example: TryExampleId | "custom"; reason: TryErrorReason };
  // Store
  pricing_view: Record<string, never>;
  checkout_start: { tier: PaidTierId };
  checkout_success: Record<string, never>;
  account_github_linked: Record<string, never>;
  /** Server-side only (server/analytics.ts). */
  registry_install: { component: string; tier: "free" | "pro" };
};
export type AnalyticsEvent = keyof AnalyticsEvents;
export type AnalyticsSink = <E extends AnalyticsEvent>(event: E, data: AnalyticsEvents[E]) => void;

const QUEUE_LIMIT = 20;
// undefined: not decided yet (queue); null: off.
let sink: AnalyticsSink | null | undefined;
let queue: [AnalyticsEvent, unknown][] = [];

/** Sends events to `next`, including any queued ones; null turns analytics off (and drops them). */
export function setAnalyticsSink(next: AnalyticsSink | null): void {
  sink = next;
  const pending = queue;
  queue = [];
  if (next) for (const [event, data] of pending) next(event, data as never);
}

export function track<E extends AnalyticsEvent>(event: E, data: AnalyticsEvents[E]): void {
  if (sink) sink(event, data);
  else if (sink === undefined && queue.length < QUEUE_LIMIT) queue.push([event, data]);
}

/** True if the browser asks not to be tracked (Do Not Track or Global Privacy Control). */
export function doNotTrack(
  nav: Navigator & { globalPrivacyControl?: boolean },
  win?: { doNotTrack?: string },
): boolean {
  return nav.doNotTrack === "1" || win?.doNotTrack === "1" || nav.globalPrivacyControl === true;
}

/** Event props for Plausible: scalar values only, as strings. */
export function toProps(data: object): Record<string, string> {
  return Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)]));
}

/** A URL without its query and fragment (they can hold tokens or edits). */
export function bareUrl(href: string): string {
  try {
    const url = new URL(href);
    return url.origin + url.pathname;
  } catch {
    return "";
  }
}

export type PlausibleBody = {
  name: string;
  url: string;
  domain: string;
  referrer?: string | null;
  props?: Record<string, string>;
};

/** The Plausible Events API endpoint (POST <host>/api/event). */
export const plausibleEndpoint = (host: string | undefined) =>
  `${(host || "https://plausible.io").replace(/\/+$/, "")}/api/event`;
