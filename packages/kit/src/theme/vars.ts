import { presets } from "./presets.js";
import type { FrameKitTheme, ThemePresetName } from "./types.js";

/** CSS custom properties a theme sets, keyed by variable name. */
export type ThemeCssVars = Record<`--fk-${string}`, string>;

/** Resolves a preset name or theme object to a theme object. */
export function resolveTheme(theme: FrameKitTheme | ThemePresetName = "light"): FrameKitTheme {
  return typeof theme === "string" ? presets[theme] : theme;
}

/** Converts a theme to the `--fk-*` CSS variables every component reads. */
export function themeToCssVars(theme: FrameKitTheme | ThemePresetName): ThemeCssVars {
  const t = resolveTheme(theme);
  const c = t.colors;
  return {
    "--fk-background": c.background,
    "--fk-foreground": c.foreground,
    "--fk-muted": c.muted,
    "--fk-surface": c.surface,
    "--fk-border": c.border,
    "--fk-primary": c.primary,
    "--fk-primary-foreground": c.primaryForeground,
    "--fk-accent": c.accent,
    "--fk-positive": c.positive,
    "--fk-negative": c.negative,
    "--fk-chart-1": c.chart[0],
    "--fk-chart-2": c.chart[1],
    "--fk-chart-3": c.chart[2],
    "--fk-chart-4": c.chart[3],
    "--fk-chart-5": c.chart[4],
    "--fk-radius": t.radius,
    "--fk-font-sans": t.fonts.sans,
    "--fk-font-mono": t.fonts.mono,
  };
}
