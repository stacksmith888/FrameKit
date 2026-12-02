// Playground analytics: typed events, no-op by default. Wire a real provider in one place with
// setAnalyticsSink (e.g. from a consent-aware client component); nothing is sent until then.
// Events carry ids and choices only, never prop values or images.
import type { CodeTabId } from "./codegen";
import type { View } from "./share";

export type PlaygroundEvents = {
  playground_open: { itemId: string; shared: boolean };
  item_select: { itemId: string; tier: "free" | "pro" };
  /** Throttled per prop: at most one event per prop every PROP_CHANGE_THROTTLE_MS. */
  prop_change: { itemId: string; prop: string };
  view_change: { itemId: string; view: View };
  code_copy: { itemId: string; tab: CodeTabId };
  share_click: { itemId: string; localImages: boolean };
  unlock_click: { itemId: string };
};
export type PlaygroundEvent = keyof PlaygroundEvents;
export type AnalyticsSink = <E extends PlaygroundEvent>(
  event: E,
  data: PlaygroundEvents[E],
) => void;

export const PROP_CHANGE_THROTTLE_MS = 2000;

let sink: AnalyticsSink | null = null;

/** Sends events to `next` (null turns analytics off again). */
export function setAnalyticsSink(next: AnalyticsSink | null): void {
  sink = next;
}

export function track<E extends PlaygroundEvent>(event: E, data: PlaygroundEvents[E]): void {
  sink?.(event, data);
}

/**
 * A leading-edge throttle keyed by string: `allow(key)` is true at most once per `ms` for the
 * same key. Dragging a slider fires dozens of changes a second; analytics needs one.
 */
export function keyedThrottle(ms: number, now: () => number = Date.now) {
  const last = new Map<string, number>();
  return (key: string): boolean => {
    const t = now();
    const prev = last.get(key);
    if (prev !== undefined && t - prev < ms) return false;
    last.set(key, t);
    return true;
  };
}

const propThrottle = keyedThrottle(PROP_CHANGE_THROTTLE_MS);

/** A prop's name for analytics: list indices dropped (`data.2.value` → `data[].value`). */
export function propName(path: readonly (string | number)[]): string {
  return path
    .map((p) => (typeof p === "number" ? "[]" : p))
    .join(".")
    .replace(/\.\[\]/g, "[]");
}

export function trackPropChange(itemId: string, path: readonly (string | number)[]): void {
  const prop = propName(path);
  if (propThrottle(`${itemId}:${prop}`)) track("prop_change", { itemId, prop });
}
