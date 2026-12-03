import { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { confettiAt, confettiPieces } from "./confettiPhysics";

/** A seeded confetti burst over the whole stage. Decorative: hidden from assistive tech. */
export function Confetti({
  seed,
  delayInFrames = 0,
  seconds = 3,
  count,
  origin,
}: {
  seed: string;
  delayInFrames?: number;
  seconds?: number;
  count?: number;
  origin?: { x: number; y: number };
}) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const pieces = useMemo(() => confettiPieces(seed, count, origin), [seed, count, origin]);
  const t = (frame - delayInFrames) / fps;
  if (t < 0 || t > seconds) return null;
  const short = Math.min(width, height);
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((p, i) => {
        const f = confettiAt(p, t, seconds);
        const w = p.size * short;
        return (
          <span
            key={i}
            className="absolute rounded-[2px]"
            style={{
              // Same burst shape in every format: motion is measured in the shorter side.
              left: p.x0 * width + f.dx * short,
              top: p.y0 * height + f.dy * short,
              width: w,
              height: w * p.ratio,
              background: p.color,
              opacity: f.opacity,
              transform: `translate(-50%, -50%) rotate(${f.rotation}deg) scaleY(${f.flip})`,
            }}
          />
        );
      })}
    </div>
  );
}
