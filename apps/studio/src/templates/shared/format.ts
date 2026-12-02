import { useVideoConfig } from "remotion";

/** Every template renders in these three formats, all at 30 fps. */
export const FORMATS = {
  Vertical: { width: 1080, height: 1920 },
  Square: { width: 1080, height: 1080 },
  Landscape: { width: 1920, height: 1080 },
} as const;

export type FormatName = keyof typeof FORMATS;
export type Format = "vertical" | "square" | "landscape";

export const TEMPLATE_FPS = 30;

/** The format of the current composition, derived from its size. */
export function useFormat(): Format {
  const { width, height } = useVideoConfig();
  if (height > width * 1.2) return "vertical";
  if (width > height * 1.2) return "landscape";
  return "square";
}

/** Picks a value for the current format. */
export function useByFormat<T>(values: Record<Format, T>): T {
  return values[useFormat()];
}

/** Safe-area padding per format, in pixels (vertical leaves room for social app UI). */
export const SAFE: Record<Format, { x: number; y: number }> = {
  vertical: { x: 90, y: 200 },
  square: { x: 90, y: 90 },
  landscape: { x: 140, y: 100 },
};
