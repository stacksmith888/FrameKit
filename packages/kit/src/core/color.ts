/** Theme color tokens, usable anywhere a component accepts a color. */
export type ThemeColor =
  | "primary"
  | "accent"
  | "positive"
  | "negative"
  | "muted"
  | "foreground"
  | "border"
  | "surface"
  | "chart-1"
  | "chart-2"
  | "chart-3"
  | "chart-4"
  | "chart-5";

/** A theme token (e.g. `"primary"`, `"chart-2"`) or any CSS color. */
export type ColorValue = ThemeColor | (string & {});

/** Every theme color token, in a stable order (used by schemas and pickers). */
export const THEME_COLORS = [
  "primary",
  "accent",
  "positive",
  "negative",
  "muted",
  "foreground",
  "border",
  "surface",
  "chart-1",
  "chart-2",
  "chart-3",
  "chart-4",
  "chart-5",
] as const satisfies readonly ThemeColor[];

const TOKENS = new Set<string>(THEME_COLORS);

/** Resolves a theme token to its CSS variable; passes any other CSS color through. */
export function resolveColor(
  color: ColorValue | undefined,
  fallback: ThemeColor = "primary",
): string {
  const c = color ?? fallback;
  return TOKENS.has(c) ? `var(--fk-${c})` : c;
}

/** The categorical chart color for index `i` (cycles through the theme's 5 chart colors). */
export function chartColor(i: number): string {
  return `var(--fk-chart-${(((i % 5) + 5) % 5) + 1})`;
}

/** A translucent version of a color, for fills and badges. */
export function tint(color: string, percent: number): string {
  return `color-mix(in srgb, ${color} ${percent}%, transparent)`;
}
