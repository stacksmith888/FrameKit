// Reading share links (see share.ts): the `?s=` value is checked with zod, then its props
// against the item's schema. The page does this on the server (see start.ts), and tests here.
import { presetNames, type ThemePresetName } from "@framekit/kit/theme";
import { decompressFromEncodedURIComponent } from "lz-string";
import { z } from "zod";
import { getData, withDefinition, type DefinedData } from "./items";
import { formOf } from "./form";
import { VIEWS, type ShareState } from "./share";
import type { Values } from "./values";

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

/**
 * A `?s=` value's contents, or null if it is not a valid link (or names no item). Its props are
 * checked by restoreShare(), against the item's definition.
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
  return parsed.success && getData(parsed.data.itemId) ? parsed.data : null;
}

/**
 * The state a link restores for its item. Props that no longer validate (an old link, a
 * hand-edited one) fall back to the item's starting values.
 */
export function restoreShare(link: SharedLink, item: DefinedData): ShareState {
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
  return link && restoreShare(link, await withDefinition(getData(link.itemId)!));
}
