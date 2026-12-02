import { resolveColor, tint, type ColorValue } from "./color.js";
import { ease, type EasingName } from "./easing.js";
import { clamp01, stagger } from "./math.js";

export type HighlightSweepProps = {
  /** The full sentence. */
  text: string;
  /**
   * Phrase(s) inside `text` to highlight, swept in reading order. Each is matched once.
   * Default: the whole text.
   */
  highlight?: string | string[];
  /** `"marker"` paints behind the text; `"underline"` draws a thick line under it. Default `"marker"`. */
  variant?: "marker" | "underline";
  /** Highlight color: theme token or CSS color. Default `"accent"` (tinted for markers). */
  color?: ColorValue;
  /** Easing of each sweep. Default `"easeInOutCubic"`. */
  easing?: EasingName;
};

export type HighlightPart = { text: string; highlighted: boolean; sweep: number };

export type HighlightSweepState = {
  parts: HighlightPart[];
  /** Background paint for highlighted parts. */
  paint: string;
};

/** Splits `text` into plain and highlighted parts (first match of each phrase, in text order). */
export function highlightParts(
  text: string,
  highlight?: string | string[],
): Array<{ text: string; highlighted: boolean }> {
  const phrases = (
    highlight === undefined ? [text] : Array.isArray(highlight) ? highlight : [highlight]
  ).filter(Boolean);
  const ranges: Array<[number, number]> = [];
  for (const phrase of phrases) {
    const at = text.indexOf(phrase);
    if (at < 0) continue;
    const end = at + phrase.length;
    if (ranges.some(([s, e]) => at < e && end > s)) continue;
    ranges.push([at, end]);
  }
  ranges.sort((a, b) => a[0] - b[0]);
  const parts: Array<{ text: string; highlighted: boolean }> = [];
  let cursor = 0;
  for (const [s, e] of ranges) {
    if (s > cursor) parts.push({ text: text.slice(cursor, s), highlighted: false });
    parts.push({ text: text.slice(s, e), highlighted: true });
    cursor = e;
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor), highlighted: false });
  return parts;
}

/** Pure state of a highlight sweep. */
export function highlightSweepState(progress: number, p: HighlightSweepProps): HighlightSweepState {
  const prog = clamp01(progress);
  const parts = highlightParts(p.text, p.highlight);
  const count = parts.filter((x) => x.highlighted).length;
  let i = 0;
  const base = resolveColor(p.color, "accent");
  return {
    parts: parts.map((part) => ({
      ...part,
      sweep: part.highlighted
        ? ease(stagger(prog, i++, count, 0.25), p.easing ?? "easeInOutCubic")
        : 0,
    })),
    paint: (p.variant ?? "marker") === "marker" ? tint(base, 35) : base,
  };
}
