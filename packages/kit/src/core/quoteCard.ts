import { ease } from "./easing.js";
import { clamp01, segment } from "./math.js";

export type QuoteCardProps = {
  /** The quote, without quotation marks. */
  quote: string;
  /** Who said it. */
  name: string;
  /** Their role and/or company, e.g. `"CTO, Acme"`. */
  role?: string;
  /** Avatar image URL. Default: initials on a colored circle. */
  avatar?: string;
};

export type QuoteCardState = {
  card: { opacity: number; scale: number };
  mark: { opacity: number; scale: number };
  /** Progress handed to the quote's word reveal. */
  quoteProgress: number;
  author: { opacity: number; x: number };
};

/** Initials for the avatar fallback: first letters of the first and last name. */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}

/** Pure state of a quote card: card in, quote mark, quote words, then the author. */
export function quoteCardState(progress: number, _p?: QuoteCardProps): QuoteCardState {
  const prog = clamp01(progress);
  const c = ease(segment(prog, 0, 0.25));
  const m = ease(segment(prog, 0.08, 0.3), "easeOutBack");
  const a = ease(segment(prog, 0.68, 1));
  return {
    card: { opacity: c, scale: 0.96 + 0.04 * c },
    mark: { opacity: segment(prog, 0.08, 0.2), scale: 0.6 + 0.4 * m },
    quoteProgress: segment(prog, 0.12, 0.78),
    author: { opacity: a, x: (a - 1) * 0.75 },
  };
}
