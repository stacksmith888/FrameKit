import { resolveColor, type ColorValue } from "./color.js";
import { ease } from "./easing.js";
import { clamp01 } from "./math.js";

export type DataNoteProps = {
  /** The note, e.g. `"Sample data"` or `"Source: company reports, 2026"`. Default `"Sample data"`. */
  text?: string;
  /** Color of the dot. Default `"primary"`. */
  color?: ColorValue;
  /** Show the dot before the text. Default `true`. */
  showDot?: boolean;
};

export type DataNoteState = {
  text: string;
  opacity: number;
  /** Vertical offset in em (rises into place). */
  y: number;
  color: string;
};

/** Pure state of a small note that labels data: fades and rises in. */
export function dataNoteState(progress: number, p: DataNoteProps): DataNoteState {
  const t = ease(clamp01(progress), "easeOutCubic");
  return {
    text: p.text ?? "Sample data",
    opacity: t,
    y: (1 - t) * 0.4,
    color: resolveColor(p.color, "primary"),
  };
}
