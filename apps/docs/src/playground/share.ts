// Share links: `?s=` holds the item, its edited props, theme, view and video size, compressed
// with lz-string. Only top-level props that differ from the item's starting values are stored
// (a removed optional prop is stored as null), so links stay short and keep working when sample
// data changes. Local images (object URLs) only exist in the sharer's tab: they are left out
// and the starting image is used instead.
//
// Writing links is here, with no schema (and so no zod), since the page keeps the address bar
// current from the start; reading them, which validates, is in share-decode.ts.
import type { ThemePresetName } from "@framekit/kit/theme";
import { compressToEncodedURIComponent } from "lz-string";
import type { StartingData } from "./items";
import { initialOf, startingSize, startingTheme } from "./starting";
import { getIn, sameValue, type Path, type Values } from "./values";

export const VIEWS = ["web", "video", "split"] as const;
export type View = (typeof VIEWS)[number];
export const DEFAULT_VIEW: View = "split";

/** What a share link restores. */
export type ShareState = {
  itemId: string;
  values: Values;
  theme: ThemePresetName;
  view: View;
  size: number;
};

/** Replaces object URLs with the starting value at the same place (or the first item's). */
export function withoutLocalImages(value: unknown, initial: Values, path: Path = []): unknown {
  if (typeof value === "string" && value.startsWith("blob:")) {
    const same = getIn(initial, path);
    if (typeof same === "string") return same;
    const first = getIn(
      initial,
      path.map((p) => (typeof p === "number" ? 0 : p)),
    );
    return typeof first === "string" ? first : undefined;
  }
  if (Array.isArray(value))
    return value.map((v, i) => withoutLocalImages(v, initial, [...path, i]));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, withoutLocalImages(v, initial, [...path, k])]),
    );
  }
  return value;
}

/** Top-level props that differ from the starting values; removed ones map to null. */
export function propsDiff(values: Values, initial: Values): Values {
  const diff: Values = {};
  for (const key of [...new Set([...Object.keys(initial), ...Object.keys(values)])].sort()) {
    const now = values[key];
    if (sameValue(now, initial[key])) continue;
    diff[key] = now === undefined ? null : now;
  }
  return diff;
}

/**
 * The `?s=` value for a state, or null when nothing differs from how the item starts (the
 * plain `?item=` link restores that). `theme` is the theme the item would start in.
 */
export function encodeShare(
  item: StartingData,
  state: ShareState,
  defaultTheme: ThemePresetName,
): string | null {
  const initial = initialOf(item);
  const props = propsDiff(withoutLocalImages(state.values, initial) as Values, initial);
  const plain =
    Object.keys(props).length === 0 &&
    state.theme === startingTheme(item, defaultTheme) &&
    state.view === DEFAULT_VIEW &&
    state.size === startingSize(item);
  if (plain) return null;
  return compressToEncodedURIComponent(
    JSON.stringify({
      v: 1,
      itemId: item.id,
      props,
      theme: state.theme,
      view: state.view,
      size: state.size,
    }),
  );
}
