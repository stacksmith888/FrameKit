import { clamp01, segment } from "./math.js";

export type TickerItem = {
  /** The main text, e.g. a headline, a metric name or a topic. */
  text: string;
  /** An optional value shown after it, e.g. `"$12.4k"`. */
  value?: string;
  /** Optional change in percent: shown with an up or down arrow, colored. */
  change?: number;
};

export type TickerMarqueeProps = {
  items: TickerItem[];
  /** A fixed tag at the start, e.g. `"LIVE"` or `"NEW"`. */
  label?: string;
  /** Scroll direction. Default `"left"`. */
  direction?: "left" | "right";
  /**
   * How many times the item list scrolls fully past over the duration. A whole number loops
   * seamlessly: the last frame matches the first. Default `1`.
   */
  loops?: number;
  /**
   * Copies of the item list in the strip. Use more when the items are short compared with the
   * width, so the strip never runs out. Default `3`.
   */
  copies?: number;
  /** Separator between items. Default `"dot"`. */
  separator?: "dot" | "slash" | "bar" | "none";
  /** Fade the strip out at both edges. Default `true`. */
  fadeEdges?: boolean;
  /** Fade the whole strip in at the start. Off for a loop that starts mid-scroll. Default `false`. */
  fadeIn?: boolean;
};

export type TickerMarqueeState = {
  /** Shift of the strip, as a percentage of its own width (CSS translateX). */
  offsetPercent: number;
  copies: number;
  /** Text of the separator, or "" for none. */
  separator: string;
  items: Array<TickerItem & { changeText?: string; direction?: "up" | "down" | "flat" }>;
  opacity: number;
  description: string;
};

const SEPARATORS = { dot: "•", slash: "/", bar: "|", none: "" } as const;

/** Formats a change in percent: "+4.2%", "−1.3%" (true minus sign), "0%". */
export function formatChange(change: number): string {
  const rounded = Math.round(change * 10) / 10;
  if (rounded === 0) return "0%";
  return `${rounded > 0 ? "+" : "−"}${Math.abs(rounded)}%`;
}

/**
 * Pure state of a looping ticker. The strip holds `copies` identical lists; shifting it by
 * exactly one list (100 / copies % of its width) brings it back to the same picture, so whole
 * `loops` start and end on the same frame.
 */
export function tickerMarqueeState(progress: number, p: TickerMarqueeProps): TickerMarqueeState {
  const prog = clamp01(progress);
  const copies = Math.max(2, Math.round(p.copies ?? 3));
  const loops = p.loops ?? 1;
  // Fraction of one list scrolled past, wrapped to 0..1.
  const travel = prog * loops;
  const frac = travel - Math.floor(travel);
  const step = 100 / copies;
  const offsetPercent = (p.direction ?? "left") === "left" ? -frac * step : -(1 - frac) * step;
  const items: TickerMarqueeState["items"] = (p.items ?? []).map((it) =>
    it.change === undefined || !Number.isFinite(it.change)
      ? { ...it }
      : {
          ...it,
          changeText: formatChange(it.change),
          direction: (it.change > 0 ? "up" : it.change < 0 ? "down" : "flat") as
            "up" | "down" | "flat",
        },
  );
  return {
    // Normalize -0 and exact -step (same picture as 0) so the first and last frames are equal.
    offsetPercent:
      Math.abs(offsetPercent) < 1e-9 || Math.abs(offsetPercent + step) < 1e-9 ? 0 : offsetPercent,
    copies,
    separator: SEPARATORS[p.separator ?? "dot"],
    items,
    opacity: p.fadeIn ? segment(prog, 0, 0.08) : 1,
    description: `${p.label ? `${p.label}: ` : ""}${items
      .map((i) => [i.text, i.value, i.changeText].filter(Boolean).join(" "))
      .join("; ")}`,
  };
}
