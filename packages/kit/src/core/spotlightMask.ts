import { ease, type EasingName } from "./easing.js";
import { clamp01, lerp, segment } from "./math.js";
import { clampRegion, type FocusRegion } from "./cameraZoom.js";
import { inWindow, stepWindows } from "./steps.js";

export type SpotlightMaskProps = {
  /** The areas to light up, in order (fractions of the content). Labels caption each one. */
  spots: FocusRegion[];
  /** Shape of the light. Default `"rounded"`. */
  shape?: "rounded" | "circle" | "rect";
  /** Darkness outside the light, 0..1. Default `0.62`. */
  dim?: number;
  /** Extra room around each spot, as a fraction of the content's width. Default `0.015`. */
  padding?: number;
  /** Easing of each move. Default `"easeInOutCubic"`. */
  easing?: EasingName;
};

export type SpotlightMaskState = {
  /** The lit box, fractions of the content. */
  hole: { x: number; y: number; width: number; height: number };
  dim: number;
  shape: "rounded" | "circle" | "rect";
  label: { text: string; opacity: number; below: boolean } | null;
  description: string;
};

/** Pure state of a spotlight that dims everything but one area, moving from spot to spot. */
export function spotlightMaskState(progress: number, p: SpotlightMaskProps): SpotlightMaskState {
  const prog = clamp01(progress);
  const pad = p.padding ?? 0.015;
  const spots = (p.spots ?? []).map((s) => {
    const r = clampRegion(s);
    return {
      ...r,
      x: r.x - pad,
      y: r.y - pad,
      width: r.width + pad * 2,
      height: r.height + pad * 2,
    };
  });
  const dimT = ease(segment(prog, 0, 0.12));
  // The light starts wide (the whole content) and narrows onto the first spot.
  const full = { x: -0.05, y: -0.05, width: 1.1, height: 1.1 };
  const weights: number[] = [];
  spots.forEach((s) => weights.push(1, Math.max(0, s.hold ?? 1.4)));
  const windows = stepWindows(weights, 0.05, 1);
  let hole = full;
  let label: SpotlightMaskState["label"] = null;
  for (let k = 0; k < spots.length; k++) {
    const t = inWindow(prog, windows[2 * k]!);
    if (t <= 0) break;
    const from = k === 0 ? full : spots[k - 1]!;
    const to = spots[k]!;
    const e = ease(t, p.easing ?? "easeInOutCubic");
    hole = {
      x: lerp(from.x, to.x, e),
      y: lerp(from.y, to.y, e),
      width: lerp(from.width, to.width, e),
      height: lerp(from.height, to.height, e),
    };
    const hold = inWindow(prog, windows[2 * k + 1]!);
    const text = p.spots[k]!.label;
    label = text
      ? {
          text,
          opacity:
            ease(segment(t, 0.7, 1)) * (k < spots.length - 1 ? 1 - segment(hold, 0.85, 1) : 1),
          below: to.y + to.height < 0.75,
        }
      : null;
  }
  return {
    hole,
    dim: (p.dim ?? 0.62) * dimT,
    shape: p.shape ?? "rounded",
    label,
    description: `Spotlight on ${spots.length} area${spots.length === 1 ? "" : "s"}${
      p.spots?.some((s) => s.label)
        ? `: ${p.spots
            .map((s) => s.label)
            .filter(Boolean)
            .join(", ")}`
        : ""
    }`,
  };
}
