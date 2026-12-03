import type { ReactNode } from "react";

/**
 * Renders children on a fixed-size stage (e.g. 1280×720) scaled to the container's width,
 * so web demos use the exact same pixel layout as their Remotion compositions.
 *
 * Pure CSS: the outer box is a size container, and the stage is scaled by the container's width
 * over the stage's width. `tan(atan2(a, b))` is a / b as a plain number (CSS can't divide two
 * lengths directly). Nothing is measured in JavaScript, so the stage is the right size in the
 * server HTML, before hydration, and the page never forces a layout to find it.
 */
export function ScaledStage({
  width,
  height,
  children,
  className = "",
}: {
  width: number;
  height: number;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative w-full overflow-hidden ${className}`}
      style={{ aspectRatio: `${width} / ${height}`, containerType: "inline-size" }}
    >
      <div
        className="absolute top-0 left-0"
        style={{
          width,
          height,
          transform: `scale(tan(atan2(100cqw, ${width}px)))`,
          transformOrigin: "0 0",
        }}
      >
        {children}
      </div>
    </div>
  );
}
