import type { Ref } from "react";
import { cx } from "../core/cx.js";
import { mapPinsState, type MapPinsProps } from "../core/mapPins.js";
import { WORLD_LAND_PATH } from "../core/worldLand.js";

export type MapPinsViewProps = MapPinsProps & {
  /** Accessible description. Default: lists the places. */
  ariaLabel?: string;
  /** Extra classes for the root element. Set the font size here to scale pins and labels. */
  className?: string;
};

const pct = (n: number) => `${n * 100}%`;

/**
 * Draws one frame of MapPins: a map of the world (or a region) on which pins drop in one after
 * another with a single ripple, then their labels; optional routes draw between pins. The map is
 * Natural Earth's land (public domain) in an equirectangular projection; it keeps its aspect
 * ratio and takes the full width.
 */
export function MapPinsView({
  progress,
  ref,
  ariaLabel,
  className,
  ...p
}: MapPinsViewProps & { progress: number; ref?: Ref<HTMLDivElement> }) {
  const s = mapPinsState(progress, p);
  const vb = s.viewBox;
  const showLabels = p.showLabels ?? true;
  return (
    <div
      ref={ref}
      role="img"
      aria-label={ariaLabel ?? s.description}
      className={cx("fk-map-pins relative w-full overflow-hidden", className)}
      style={{ aspectRatio: String(s.aspect) }}
    >
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox={`${vb.x} ${vb.y} ${vb.width} ${vb.height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d={WORLD_LAND_PATH} style={{ fill: s.landColor, opacity: s.landOpacity }} />
        {s.routes.map((r, i) => (
          <path
            key={i}
            d={r.d}
            fill="none"
            pathLength={1}
            style={{ stroke: r.color }}
            strokeWidth={2}
            strokeLinecap="round"
            strokeDasharray="1 1"
            strokeDashoffset={1 - r.draw}
            vectorEffect="non-scaling-stroke"
            opacity={r.draw > 0 ? 0.85 : 0}
          />
        ))}
      </svg>
      {s.pins.map((pin, i) => (
        <div
          key={i}
          className="absolute"
          style={{ left: pct(pin.x), top: pct(pin.y), opacity: pin.opacity }}
        >
          <span
            className="absolute h-[2.6em] w-[2.6em] rounded-full border-[0.12em]"
            style={{
              left: "-1.3em",
              top: "-1.3em",
              borderColor: pin.color,
              opacity: pin.ripple.opacity,
              transform: `scale(${pin.ripple.scale})`,
            }}
          />
          <span
            className="absolute h-[0.8em] w-[0.8em] rounded-full"
            style={{
              left: "-0.4em",
              top: "-0.4em",
              background: pin.color,
              boxShadow: "0 0 0 0.18em var(--fk-background)",
              transform: `scale(${pin.scale})`,
            }}
          />
          {showLabels && (
            <div
              className="absolute top-0 flex -translate-y-1/2 flex-col rounded-[0.4em] border border-fk-border bg-fk-surface px-[0.5em] py-[0.15em] whitespace-nowrap"
              style={{
                opacity: pin.labelOpacity,
                ...(pin.labelSide === "left"
                  ? { right: "0.8em", alignItems: "flex-end" }
                  : { left: "0.8em" }),
              }}
            >
              <span className="text-[0.8em] leading-tight font-semibold">{pin.label}</span>
              {pin.detail && (
                <span className="text-[0.7em] leading-tight text-fk-muted">{pin.detail}</span>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
