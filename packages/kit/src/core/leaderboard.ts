import { resolveColor, type ColorValue } from "./color.js";
import { ease, type EasingName } from "./easing.js";
import { numberFormatter, type NumberFormatProps } from "./format.js";
import { clamp01, segment, stagger } from "./math.js";

/** One row of the leaderboard. */
export type LeaderboardEntry = {
  name: string;
  value: number;
  /** Second line, e.g. a team or country. */
  detail?: string;
  /** Rank in the previous period (1 = first), to show movement. Omit for no arrow. */
  previousRank?: number;
};

export type LeaderboardProps = NumberFormatProps & {
  /** The entries; sorted by value, highest first (or lowest with `ascending`). */
  entries: LeaderboardEntry[];
  /** Rows shown. Default: all. */
  limit?: number;
  /** Lowest value wins (e.g. a time). Default `false`. */
  ascending?: boolean;
  /** Name of an entry to highlight (e.g. "You"). */
  highlight?: string;
  /** Draw a bar behind each row, proportional to its value. Default `true`. */
  showBars?: boolean;
  /** Bar and highlight color: theme token or CSS color. Default `"primary"`. */
  color?: ColorValue;
  /** Easing of the rows' entrance and count. Default `"easeOutCubic"`. */
  easing?: EasingName;
};

export type LeaderboardRow = {
  rank: number;
  name: string;
  detail?: string;
  text: string;
  /** Bar length as a fraction of the top value. */
  bar: number;
  movement: null | { direction: "up" | "down" | "same"; places: number; opacity: number };
  highlighted: boolean;
  opacity: number;
  /** Entrance offset in em. */
  y: number;
};

export type LeaderboardState = { rows: LeaderboardRow[]; color: string; description: string };

/** Sorted entries with their ranks (ties share a rank). */
export function rankEntries(entries: LeaderboardEntry[], ascending = false) {
  const sorted = entries
    .map((e, i) => ({ e, i }))
    .sort((a, b) => (ascending ? a.e.value - b.e.value : b.e.value - a.e.value) || a.i - b.i);
  let rank = 0;
  return sorted.map(({ e }, k) => {
    if (k === 0 || sorted[k - 1]!.e.value !== e.value) rank = k + 1;
    return { entry: e, rank };
  });
}

/** Pure state of a leaderboard whose rows enter from the top while their values count up. */
export function leaderboardState(progress: number, p: LeaderboardProps): LeaderboardState {
  const prog = clamp01(progress);
  const fmt = numberFormatter(p);
  const ranked = rankEntries(p.entries, p.ascending).slice(0, p.limit ?? p.entries.length);
  const best = Math.max(1e-9, ...ranked.map((r) => Math.abs(r.entry.value)));
  const smallest = Math.min(...ranked.map((r) => r.entry.value));
  const rows = ranked.map(({ entry, rank }, i): LeaderboardRow => {
    const t = stagger(segment(prog, 0, 0.9), i, ranked.length, 0.65);
    const e = ease(t, p.easing ?? "easeOutCubic");
    const prev = entry.previousRank;
    const places = prev === undefined ? 0 : prev - rank;
    return {
      rank,
      name: entry.name,
      ...(entry.detail ? { detail: entry.detail } : {}),
      text: fmt(entry.value * e),
      // Lowest-wins boards: the best (smallest) value gets the longest bar.
      bar: p.ascending
        ? (smallest / Math.max(1e-9, entry.value)) * e
        : (Math.abs(entry.value) / best) * e,
      movement:
        prev === undefined
          ? null
          : {
              direction: places > 0 ? "up" : places < 0 ? "down" : "same",
              places: Math.abs(places),
              opacity: segment(t, 0.75, 1),
            },
      highlighted: p.highlight !== undefined && entry.name === p.highlight,
      opacity: clamp01(t * 2.5),
      y: (1 - e) * 0.8,
    };
  });
  return {
    rows,
    color: resolveColor(p.color, "primary"),
    description: `Leaderboard. ${ranked
      .map(({ entry, rank }) => `${rank}. ${entry.name}: ${fmt(entry.value)}`)
      .join("; ")}.`,
  };
}
