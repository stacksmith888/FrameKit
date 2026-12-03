import { ease, type EasingName } from "./easing.js";
import { clamp, clamp01, lerp } from "./math.js";
import { inWindow, stepWindows } from "./steps.js";

/** A box on the content, as fractions of its width and height (0..1, from the top left). */
export type FocusRegion = {
  x: number;
  y: number;
  width: number;
  height: number;
  /** A caption shown while this region is in focus (SpotlightMask). */
  label?: string;
  /** Relative time spent on this region. Default `1`. */
  hold?: number;
};

export type CameraZoomProps = {
  /** The regions to zoom to, in order. */
  regions: FocusRegion[];
  /** Zoom back out to the whole content at the end. Default `true`. */
  returnToFull?: boolean;
  /** The closest zoom. Default `4`. */
  maxZoom?: number;
  /** Easing of each move. Default `"easeInOutCubic"`. */
  easing?: EasingName;
};

/** Camera: content scale and its offset (fractions of the viewport), origin top left. */
export type Camera = { scale: number; x: number; y: number };

export type CameraZoomState = Camera & {
  /** The region in focus, or -1 on the full view or between regions. */
  active: number;
  description: string;
};

/** Keeps a region inside the content and at least 1 % big. */
export function clampRegion(r: FocusRegion): FocusRegion {
  const width = clamp(Number.isFinite(r.width) ? r.width : 1, 0.01, 1);
  const height = clamp(Number.isFinite(r.height) ? r.height : 1, 0.01, 1);
  return {
    ...r,
    width,
    height,
    x: clamp(Number.isFinite(r.x) ? r.x : 0, 0, 1 - width),
    y: clamp(Number.isFinite(r.y) ? r.y : 0, 0, 1 - height),
  };
}

/** The camera that fits a region into the viewport, never showing past the content's edges. */
export function cameraFor(region: FocusRegion | null, maxZoom = 4): Camera {
  if (!region) return { scale: 1, x: 0, y: 0 };
  const r = clampRegion(region);
  const scale = clamp(Math.min(1 / r.width, 1 / r.height), 1, Math.max(1, maxZoom));
  const fit = (center: number) => clamp(0.5 - center * scale, 1 - scale, 0);
  return { scale, x: fit(r.x + r.width / 2), y: fit(r.y + r.height / 2) };
}

/**
 * Moves between two cameras: zoom changes at an even rate (geometric), and the point of the
 * content at the viewport's center travels in a straight line.
 */
export function blendCameras(a: Camera, b: Camera, t: number): Camera {
  const scale = Math.exp(lerp(Math.log(a.scale), Math.log(b.scale), t));
  const center = (c: Camera, axis: "x" | "y") => (0.5 - c[axis]) / c.scale;
  const cx = lerp(center(a, "x"), center(b, "x"), t);
  const cy = lerp(center(a, "y"), center(b, "y"), t);
  return {
    scale,
    x: clamp(0.5 - cx * scale, 1 - scale, 0),
    y: clamp(0.5 - cy * scale, 1 - scale, 0),
  };
}

/** Timeline of a tour over regions: a short look at the whole, then move + hold per region. */
export function tourWindows(regions: readonly FocusRegion[], returnToFull: boolean) {
  const weights = [0.5];
  regions.forEach((r) => weights.push(1, Math.max(0, r.hold ?? 1)));
  if (returnToFull) weights.push(1, 0.5);
  return stepWindows(weights);
}

/** Pure state of a camera that zooms and pans over its content from region to region. */
export function cameraZoomState(progress: number, p: CameraZoomProps): CameraZoomState {
  const prog = clamp01(progress);
  const regions = (p.regions ?? []).map(clampRegion);
  const back = p.returnToFull ?? true;
  const max = p.maxZoom ?? 4;
  const stops: Array<FocusRegion | null> = [null, ...regions, ...(back ? [null] : [])];
  const windows = tourWindows(regions, back);
  let camera = cameraFor(null, max);
  let active = -1;
  // windows: [hold0, move1, hold1, move2, hold2, ...]
  for (let k = 1; k < stops.length; k++) {
    const move = windows[2 * k - 1]!;
    const t = inWindow(prog, move);
    if (t <= 0) break;
    camera = blendCameras(
      cameraFor(stops[k - 1]!, max),
      cameraFor(stops[k]!, max),
      ease(t, p.easing ?? "easeInOutCubic"),
    );
    active = t >= 1 && stops[k] ? k - 1 : -1;
  }
  return {
    ...camera,
    active,
    description: `Camera tour over ${regions.length} region${regions.length === 1 ? "" : "s"}${
      regions.some((r) => r.label)
        ? `: ${regions
            .map((r) => r.label)
            .filter(Boolean)
            .join(", ")}`
        : ""
    }`,
  };
}
