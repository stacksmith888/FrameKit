// How an item starts: its starting values, theme and size. Plain data, no schema (and so no
// zod): the page needs this much to hydrate, and loads the rest of the item's definition only
// once the visitor interacts (see ui/Playground.tsx).
import type { Timing } from "@framekit/kit/schemas/timing";
import type { ThemePresetName } from "@framekit/kit/theme";
import type { ItemData, Props, StartingData } from "./items";

/**
 * The values a fresh (or reset) form starts from: formOf(item).initial without building the
 * form (its fields and schema, see form.ts).
 */
export function initialOf(item: StartingData): Props {
  return item.kind === "component" ? { ...item.defaultProps, ...item.timing } : item.defaultProps;
}

/** The theme an item starts in. */
export function startingTheme(item: StartingData, current: ThemePresetName): ThemePresetName {
  // Templates start in the theme they were designed in.
  const t = item.kind === "template" ? item.defaultProps.theme : undefined;
  return typeof t === "string" ? (t as ThemePresetName) : current;
}

/** The video size an item starts in (an index into its sizes). */
export const startingSize = (item: ItemData) => item.sizes.length - 1;

/** Splits validated component values into the component's props and its timing. */
export function splitTiming(values: Props): { props: Props; timing: Timing } {
  const { duration, delay, ...props } = values;
  return { props, timing: { duration: Number(duration), delay: Number(delay) } };
}
