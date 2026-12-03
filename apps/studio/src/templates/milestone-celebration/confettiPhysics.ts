// Template-only helper: seeded confetti. A pure function of (seed, time), so every frame renders
// the same on every machine. No Math.random(), no timers.
import { clamp01, createRandom } from "@framekit/kit/core";

export const CONFETTI_COLORS = [
  "var(--fk-primary)",
  "var(--fk-accent)",
  "var(--fk-chart-2)",
  "var(--fk-chart-3)",
  "var(--fk-chart-4)",
  "var(--fk-chart-5)",
] as const;

export type ConfettiPiece = {
  /** Launch point, fractions of the stage. */
  x0: number;
  y0: number;
  /** Launch velocity, in lengths of the stage's shorter side per second. */
  vx: number;
  vy: number;
  spin: number;
  rotation: number;
  /** Size, fraction of the stage's shorter side. */
  size: number;
  /** Width to height of the paper strip. */
  ratio: number;
  color: string;
  /** Wobble phase, radians. */
  phase: number;
};

/** The pieces of one burst from `origin` (fractions of the stage). Same seed, same pieces. */
export function confettiPieces(
  seed: string,
  count = 90,
  origin: { x: number; y: number } = { x: 0.5, y: 0.55 },
): ConfettiPiece[] {
  const rnd = createRandom(seed);
  return Array.from({ length: count }, (_, i) => {
    // Fan upward: -150° … -30°, faster pieces near the middle.
    const angle = (-150 + rnd() * 120) * (Math.PI / 180);
    const speed = 0.8 + rnd() * 1.1;
    return {
      x0: origin.x + (rnd() - 0.5) * 0.08,
      y0: origin.y + (rnd() - 0.5) * 0.04,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      spin: (rnd() - 0.5) * 900,
      rotation: rnd() * 360,
      size: 0.012 + rnd() * 0.012,
      ratio: 0.4 + rnd() * 0.5,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length]!,
      phase: rnd() * Math.PI * 2,
    };
  });
}

const GRAVITY = 1.6;
const DRAG = 1.4;

export type ConfettiFrame = {
  /** Offset from the launch point, in lengths of the stage's shorter side. */
  dx: number;
  dy: number;
  rotation: number;
  flip: number;
  opacity: number;
};

/**
 * Where a piece is `t` seconds after launch, with `life` seconds in total. Drag slows the launch,
 * gravity pulls it down, and it fades out over the last quarter.
 */
export function confettiAt(p: ConfettiPiece, t: number, life: number): ConfettiFrame {
  const time = Math.max(0, t);
  // Velocity decays as e^(-DRAG t): the distance covered is v (1 - e^(-DRAG t)) / DRAG.
  const decay = (1 - Math.exp(-DRAG * time)) / DRAG;
  return {
    dx: p.vx * decay + Math.sin(p.phase + time * 4) * 0.015,
    dy: p.vy * decay + 0.5 * GRAVITY * time * time * 0.35,
    rotation: p.rotation + p.spin * time,
    flip: Math.cos(p.phase + time * 9),
    opacity: t < 0 ? 0 : 1 - clamp01((time - life * 0.75) / (life * 0.25)),
  };
}
