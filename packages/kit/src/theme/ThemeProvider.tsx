import type { CSSProperties, ReactNode } from "react";
import { cx } from "../core/cx.js";
import type { FrameKitTheme, ThemePresetName } from "./types.js";
import { resolveTheme, themeToCssVars } from "./vars.js";

export type ThemeProviderProps = {
  /** A preset name or a custom theme object. Default `"light"`. */
  theme?: FrameKitTheme | ThemePresetName;
  /** Extra classes for the wrapper element. */
  className?: string;
  /** Extra inline styles, merged after the theme variables. */
  style?: CSSProperties;
  children?: ReactNode;
};

/**
 * Applies a FrameKit theme to its children by setting `--fk-*` CSS variables on a wrapper div.
 * Works identically in a web page and inside a Remotion composition.
 */
export function ThemeProvider({ theme = "light", className, style, children }: ThemeProviderProps) {
  const t = resolveTheme(theme);
  return (
    <div
      data-fk-theme={t.name}
      className={cx("bg-fk-background font-fk-sans text-fk-foreground", className)}
      style={{ ...(themeToCssVars(t) as CSSProperties), ...style }}
    >
      {children}
    </div>
  );
}
