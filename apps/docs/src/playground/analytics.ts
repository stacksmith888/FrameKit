// Playground analytics helpers. Events and the sink live in lib/analytics.ts (shared with the
// rest of the site); events carry ids and choices only, never prop values or images.
import { track, type AnalyticsEvents } from "@/lib/analytics";

export { setAnalyticsSink, track, type AnalyticsSink } from "@/lib/analytics";
export type PlaygroundEvents = Pick<
  AnalyticsEvents,
  | "playground_open"
  | "item_select"
  | "prop_change"
  | "view_change"
  | "code_copy"
  | "share_click"
  | "unlock_click"
>;

export const PROP_CHANGE_THROTTLE_MS = 2000;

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
