/** A FrameKit theme. One object restyles every component, on the web and in video. */
export type FrameKitTheme = {
  /** Preset or custom theme name; written to `data-fk-theme`. */
  name: string;
  colors: {
    /** Page / frame background. */
    background: string;
    /** Main text color. */
    foreground: string;
    /** Secondary text color (labels, captions). */
    muted: string;
    /** Card and panel background. */
    surface: string;
    /** Hairline borders and gridlines. */
    border: string;
    /** Brand color (bars, rings, buttons). */
    primary: string;
    /** Text drawn on top of `primary`. */
    primaryForeground: string;
    /** Secondary accent (highlights, cursors). */
    accent: string;
    /** Positive deltas. */
    positive: string;
    /** Negative deltas. */
    negative: string;
    /** Five categorical chart colors. */
    chart: readonly [string, string, string, string, string];
  };
  /** Corner radius of cards and frames, any CSS length. */
  radius: string;
  fonts: {
    /** CSS font-family stack for UI text. */
    sans: string;
    /** CSS font-family stack for code. */
    mono: string;
  };
};

export type ThemePresetName = "light" | "dark" | "midnight" | "sunset" | "mono";
