import type { FrameKitTheme, ThemePresetName } from "./types.js";

/**
 * Font stacks. On the web, next/font sets `--font-inter` / `--font-jetbrains-mono`;
 * in video, @remotion/google-fonts registers the plain "Inter" / "JetBrains Mono" families.
 * Either way the same typeface is used.
 */
export const FONT_SANS = 'var(--font-inter, "Inter"), ui-sans-serif, system-ui, sans-serif';
export const FONT_MONO =
  'var(--font-jetbrains-mono, "JetBrains Mono"), ui-monospace, SFMono-Regular, Menlo, monospace';

export const light: FrameKitTheme = {
  name: "light",
  colors: {
    background: "#ffffff",
    foreground: "#0f172a",
    muted: "#64748b",
    surface: "#f8fafc",
    border: "#e2e8f0",
    primary: "#4f46e5",
    primaryForeground: "#ffffff",
    accent: "#0ea5e9",
    positive: "#16a34a",
    negative: "#dc2626",
    chart: ["#4f46e5", "#0ea5e9", "#10b981", "#f59e0b", "#ec4899"],
  },
  radius: "12px",
  fonts: { sans: FONT_SANS, mono: FONT_MONO },
};

export const dark: FrameKitTheme = {
  name: "dark",
  colors: {
    background: "#0b0f19",
    foreground: "#f1f5f9",
    muted: "#94a3b8",
    surface: "#111827",
    border: "#1f2937",
    primary: "#818cf8",
    primaryForeground: "#0b0f19",
    accent: "#38bdf8",
    positive: "#4ade80",
    negative: "#f87171",
    chart: ["#818cf8", "#38bdf8", "#34d399", "#fbbf24", "#f472b6"],
  },
  radius: "12px",
  fonts: { sans: FONT_SANS, mono: FONT_MONO },
};

export const midnight: FrameKitTheme = {
  name: "midnight",
  colors: {
    background: "#050816",
    foreground: "#e0e7ff",
    muted: "#8b93c9",
    surface: "#0d1330",
    border: "#1c2452",
    primary: "#7c5cff",
    primaryForeground: "#ffffff",
    accent: "#22d3ee",
    positive: "#2dd4bf",
    negative: "#fb7185",
    chart: ["#7c5cff", "#22d3ee", "#2dd4bf", "#f0abfc", "#fde047"],
  },
  radius: "16px",
  fonts: { sans: FONT_SANS, mono: FONT_MONO },
};

export const sunset: FrameKitTheme = {
  name: "sunset",
  colors: {
    background: "#fff7ed",
    foreground: "#431407",
    muted: "#9a5b3c",
    surface: "#ffedd5",
    border: "#fed7aa",
    primary: "#ea580c",
    primaryForeground: "#fff7ed",
    accent: "#db2777",
    positive: "#15803d",
    negative: "#b91c1c",
    chart: ["#ea580c", "#db2777", "#f59e0b", "#9333ea", "#0d9488"],
  },
  radius: "20px",
  fonts: { sans: FONT_SANS, mono: FONT_MONO },
};

export const mono: FrameKitTheme = {
  name: "mono",
  colors: {
    background: "#ffffff",
    foreground: "#0a0a0a",
    muted: "#737373",
    surface: "#f5f5f5",
    border: "#e5e5e5",
    primary: "#0a0a0a",
    primaryForeground: "#ffffff",
    accent: "#525252",
    positive: "#171717",
    negative: "#737373",
    chart: ["#0a0a0a", "#404040", "#737373", "#a3a3a3", "#d4d4d4"],
  },
  radius: "4px",
  fonts: { sans: FONT_MONO, mono: FONT_MONO },
};

/** The five built-in theme presets. */
export const presets: Record<ThemePresetName, FrameKitTheme> = {
  light,
  dark,
  midnight,
  sunset,
  mono,
};

export const presetNames = Object.keys(presets) as ThemePresetName[];
