// Share links: `?s=` holds the item, its edited props, theme, view and video size, compressed
// with lz-string. Only top-level props that differ from the item's starting values are stored
// (a removed optional prop is stored as null), so links stay short and keep working when sample
// data changes. Local images (object URLs) only exist in the sharer's tab: they are left out
// and the starting image is used instead.
import { presetNames, type ThemePresetName } from "@framekit/kit/theme";
import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from "lz-string";
import { z } from "zod";
import { getInfo, loadItem, type ItemInfo, type PlaygroundItem } from "./catalog";
import { formOf, initialOf } from "./form";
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

const payloadSchema = z.object({
  v: z.literal(1),
  itemId: z.string(),
  props: z.record(z.string(), z.unknown()),
  theme: z.enum(presetNames as unknown as [ThemePresetName, ...ThemePresetName[]]),
  view: z.enum(VIEWS),
  size: z.number().int().min(0),
});

/** What a valid `?s=` value holds, before its props are checked against the item's schema. */
export type SharedLink = z.infer<typeof payloadSchema>;

/** The theme and size an item starts in. */
export function startingTheme(item: PlaygroundItem, current: ThemePresetName): ThemePresetName {
  // Templates start in the theme they were designed in.
  const t = item.kind === "template" ? item.defaultProps.theme : undefined;
  return typeof t === "string" ? (t as ThemePresetName) : current;
}
export const startingSize = (item: ItemInfo) => item.sizes.length - 1;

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
  item: PlaygroundItem,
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

/**
 * A `?s=` value's contents, or null if it is not a valid link (or names no item). Its props are
 * checked by restoreShare(), once the item's definition is loaded.
 */
export function parseShare(s: string | null | undefined): SharedLink | null {
  if (!s) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(decompressFromEncodedURIComponent(s) ?? "");
  } catch {
    return null;
  }
  const parsed = payloadSchema.safeParse(raw);
  return parsed.success && getInfo(parsed.data.itemId) ? parsed.data : null;
}

/**
 * The state a link restores for its (loaded) item. Props that no longer validate (an old link,
 * a hand-edited one) fall back to the item's starting values.
 */
export function restoreShare(link: SharedLink, item: PlaygroundItem): ShareState {
  const form = formOf(item);
  const merged: Values = { ...form.initial };
  for (const [key, value] of Object.entries(link.props)) {
    if (value === null) delete merged[key];
    else merged[key] = value;
  }
  const values = form.schema.safeParse(merged).success ? merged : form.initial;
  return {
    itemId: item.id,
    values,
    theme: link.theme,
    view: link.view,
    size: Math.min(link.size, item.sizes.length - 1),
  };
}

/** parseShare() and restoreShare() in one: the state a `?s=` value describes, or null. */
export async function decodeShare(s: string | null | undefined): Promise<ShareState | null> {
  const link = parseShare(s);
  return link && restoreShare(link, await loadItem(link.itemId));
}
