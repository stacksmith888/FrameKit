// Weather icons for this example, drawn in SVG (sun in the theme's accent, clouds in its
// foreground). One per Sky group from schema.ts.
import type { Sky } from "./schema";

const SUN = "var(--fk-accent)";
const CLOUD = "color-mix(in srgb, var(--fk-foreground) 85%, transparent)";
const DROP = "#60a5fa";

function Sun({ cx = 50, cy = 50, r = 18 }: { cx?: number; cy?: number; r?: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={SUN} />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        return (
          <line
            key={i}
            x1={cx + Math.cos(a) * (r + 7)}
            y1={cy + Math.sin(a) * (r + 7)}
            x2={cx + Math.cos(a) * (r + 14)}
            y2={cy + Math.sin(a) * (r + 14)}
            stroke={SUN}
            strokeWidth={5}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
}

function Cloud({ dx = 0, dy = 0, fill = CLOUD }: { dx?: number; dy?: number; fill?: string }) {
  return (
    <path
      transform={`translate(${dx} ${dy})`}
      d="M28 74h46a16 16 0 0 0 0-32 22 22 0 0 0-42-6 18 18 0 0 0-4 38z"
      fill={fill}
    />
  );
}

export function WeatherIcon({ sky, className }: { sky: Sky; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {sky === "clear" && <Sun />}
      {sky === "partly" && (
        <>
          <Sun cx={38} cy={36} r={15} />
          <Cloud dx={8} dy={8} />
        </>
      )}
      {sky === "cloudy" && (
        <>
          <Cloud
            dx={-10}
            dy={-12}
            fill="color-mix(in srgb, var(--fk-foreground) 45%, transparent)"
          />
          <Cloud dx={4} dy={4} />
        </>
      )}
      {sky === "fog" && (
        <>
          <Cloud dy={-14} />
          {[70, 80, 90].map((y, i) => (
            <line
              key={y}
              x1={18 + i * 6}
              y1={y}
              x2={82 - i * 4}
              y2={y}
              stroke={CLOUD}
              strokeWidth={5}
              strokeLinecap="round"
            />
          ))}
        </>
      )}
      {(sky === "rain" || sky === "storm" || sky === "snow") && (
        <>
          <Cloud dy={-14} />
          {sky === "storm" ? (
            <path d="M52 64 40 82h10l-6 14 16-20H50l6-12z" fill={SUN} />
          ) : (
            [34, 52, 70].map((x) =>
              sky === "snow" ? (
                <circle key={x} cx={x} cy={80} r={5} fill={CLOUD} />
              ) : (
                <line
                  key={x}
                  x1={x}
                  y1={70}
                  x2={x - 6}
                  y2={88}
                  stroke={DROP}
                  strokeWidth={5}
                  strokeLinecap="round"
                />
              ),
            )
          )}
        </>
      )}
    </svg>
  );
}
