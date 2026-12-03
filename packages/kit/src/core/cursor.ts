import { ease, type EasingName } from "./easing.js";
import { clamp01 } from "./math.js";

/** A point the cursor travels to, in percent of the overlay box (0..100). */
export type CursorWaypoint = {
  x: number;
  y: number;
  /** Click when arriving here (press + ripple). */
  click?: boolean;
  /** Extra time to rest here, relative to a typical move (1 ≈ one move). */
  pause?: number;
};

export type AnimatedCursorProps = {
  /** Path of the cursor. It starts at the first waypoint. */
  waypoints: CursorWaypoint[];
  /** Click ripple color: theme token or CSS color. Default `"accent"`. */
  color?: string;
  /** Cursor size in pixels. Default `28`. */
  size?: number;
  /** Easing of each move. Default `"easeInOutCubic"`. */
  easing?: EasingName;
};

type Event =
  | { kind: "move"; from: number; to: number; start: number; end: number }
  | { kind: "click"; at: number; index: number; start: number; end: number };

const CLICK = 0.45;
const RIPPLE = 0.9;

/** Builds the cursor timeline in abstract units (moves scale with distance). */
export function cursorTimeline(waypoints: CursorWaypoint[]) {
  const events: Event[] = [];
  let t = 0;
  const visit = (i: number) => {
    const w = waypoints[i]!;
    if (w.click) {
      events.push({ kind: "click", at: i, index: events.length, start: t, end: t + CLICK });
      t += CLICK;
    }
    t += Math.max(0, w.pause ?? 0);
  };
  visit(0);
  for (let i = 1; i < waypoints.length; i++) {
    const a = waypoints[i - 1]!;
    const b = waypoints[i]!;
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    const dur = Math.max(0.35, d / 50);
    events.push({ kind: "move", from: i - 1, to: i, start: t, end: t + dur });
    t += dur;
    visit(i);
  }
  return { events, total: Math.max(t, 1e-6) };
}

/**
 * When each click happens, in seconds, for a cursor whose whole path takes `seconds` and starts
 * `delaySeconds` in (the AnimatedCursor's `durationInFrames` and `delayInFrames`, in seconds). A
 * click happens when the cursor arrives at a waypoint with `click: true`. Use it to time what the
 * click does: open a menu, focus a field, start typing.
 */
export function cursorClickTimes(
  waypoints: CursorWaypoint[],
  seconds: number,
  delaySeconds = 0,
): number[] {
  const { events, total } = cursorTimeline(waypoints);
  return events
    .filter((e) => e.kind === "click")
    .map((e) => delaySeconds + (e.start / total) * seconds);
}

export type AnimatedCursorState = {
  /** Position in percent of the overlay box. */
  x: number;
  y: number;
  opacity: number;
  /** Cursor scale (dips on click). */
  scale: number;
  ripples: Array<{ x: number; y: number; radius: number; opacity: number }>;
};

/** Pure state of the animated cursor along its waypoints. */
export function animatedCursorState(progress: number, p: AnimatedCursorProps): AnimatedCursorState {
  const prog = clamp01(progress);
  const wps = p.waypoints.length ? p.waypoints : [{ x: 50, y: 50 }];
  const { events, total } = cursorTimeline(wps);
  const u = prog * total;
  let x = wps[0]!.x;
  let y = wps[0]!.y;
  let scale = 1;
  const ripples: AnimatedCursorState["ripples"] = [];
  for (const e of events) {
    if (e.kind === "move") {
      if (u >= e.start) {
        const t = ease((u - e.start) / (e.end - e.start), p.easing ?? "easeInOutCubic");
        const a = wps[e.from]!;
        const b = wps[e.to]!;
        x = a.x + (b.x - a.x) * t;
        y = a.y + (b.y - a.y) * t;
      }
    } else if (u >= e.start) {
      const local = (u - e.start) / CLICK;
      if (local < 1) scale = 1 - 0.18 * Math.sin(Math.PI * clamp01(local / 0.6));
      const r = (u - e.start) / RIPPLE;
      if (r < 1) {
        const w = wps[e.at]!;
        ripples.push({ x: w.x, y: w.y, radius: ease(r, "easeOutCubic"), opacity: 0.55 * (1 - r) });
      }
    }
  }
  const opacity = p.waypoints.length ? clamp01(prog / 0.04) : 0;
  return { x, y, opacity, scale, ripples };
}
