import { chartColor, resolveColor, type ColorValue } from "./color.js";
import { ease, type EasingName } from "./easing.js";
import { boundsBox, MAP_REGIONS, projectLonLat, type GeoBounds, type MapRegion } from "./geo.js";
import { clamp01, segment, stagger } from "./math.js";

/** A place on the map. */
export type MapPin = {
  /** Shown next to the pin, e.g. `"Berlin"`. */
  label: string;
  /** Longitude in degrees, -180 (west) to 180 (east). */
  lon: number;
  /** Latitude in degrees, -90 (south) to 90 (north). */
  lat: number;
  /** Optional second line, e.g. `"1,240 users"`. */
  detail?: string;
  /** Pin color: theme token or CSS color. Default `"primary"` (or the chart colors with `multicolor`). */
  color?: ColorValue;
};

export type MapPinsProps = {
  /** The places, in the order they appear. */
  pins: MapPin[];
  /** The area shown: a named region or a box in degrees. Default `"world"`. */
  region?: MapRegion | GeoBounds;
  /** Curved lines between pins, by pin number from 0 (`{ from: 0, to: 3 }` links the first and the fourth pin). They draw after the pins appear. */
  routes?: Array<{ from: number; to: number }>;
  /** Give each pin the next theme chart color. Default `false`. */
  multicolor?: boolean;
  /** Show the pin labels. Default `true`. */
  showLabels?: boolean;
  /** Land color: theme token or CSS color. Default: a faint tint of the foreground. */
  landColor?: ColorValue;
  /** Order the pins appear in: as listed, or west to east. Default `"listed"`. */
  order?: "listed" | "west-east";
  /** Easing of each pin's pop. Default `"easeOutBack"`. */
  easing?: EasingName;
};

export type MapPinState = {
  label: string;
  detail?: string;
  color: string;
  /** Position as a fraction of the visible map (0..1, may be outside for pins off the region). */
  x: number;
  y: number;
  scale: number;
  opacity: number;
  /** The one-off ripple when the pin lands: radius 0..1, fading out. */
  ripple: { scale: number; opacity: number };
  labelOpacity: number;
  /** Which side of the pin the label sits on: left near the right edge, so it is not cut off. */
  labelSide: "left" | "right";
};

export type MapPinsState = {
  /** The visible part of the 1000×500 map space, as an SVG viewBox. */
  viewBox: { x: number; y: number; width: number; height: number };
  /** width / height of the visible map. */
  aspect: number;
  landOpacity: number;
  landColor: string;
  pins: MapPinState[];
  routes: Array<{ d: string; color: string; draw: number }>;
  description: string;
};

/** Pure state of a map whose pins drop in one after another. */
export function mapPinsState(progress: number, p: MapPinsProps): MapPinsState {
  const prog = clamp01(progress);
  const bounds = typeof p.region === "object" ? p.region : MAP_REGIONS[p.region ?? "world"];
  const box = boundsBox(bounds);
  const landOpacity = ease(segment(prog, 0, 0.2));
  const drop = segment(prog, 0.15, p.routes?.length ? 0.8 : 1);
  const n = p.pins.length;
  const sequence = p.pins.map((_, i) => i);
  if (p.order === "west-east") sequence.sort((a, b) => p.pins[a]!.lon - p.pins[b]!.lon);
  const slot = new Map(sequence.map((pinIndex, k) => [pinIndex, k]));

  const projected = p.pins.map((pin) => projectLonLat(pin.lon, pin.lat));
  const pinT = p.pins.map((_, i) => stagger(drop, slot.get(i)!, n, 0.7));
  const pins = p.pins.map((pin, i): MapPinState => {
    const t = pinT[i]!;
    const pt = projected[i]!;
    const color = pin.color
      ? resolveColor(pin.color)
      : p.multicolor
        ? chartColor(i)
        : "var(--fk-primary)";
    const pop = segment(t, 0, 0.55);
    const ripple = segment(t, 0.25, 1);
    return {
      label: pin.label,
      ...(pin.detail ? { detail: pin.detail } : {}),
      color,
      x: (pt.x - box.x) / box.width,
      y: (pt.y - box.y) / box.height,
      scale: pop === 0 ? 0 : ease(pop, p.easing ?? "easeOutBack"),
      opacity: clamp01(pop * 4),
      ripple: { scale: ripple, opacity: ripple === 0 || ripple === 1 ? 0 : 0.5 * (1 - ripple) },
      labelOpacity: ease(segment(t, 0.45, 1)),
      labelSide: (pt.x - box.x) / box.width > 0.8 ? "left" : "right",
    };
  });

  const routeT = segment(prog, 0.55, 1);
  const routes = (p.routes ?? [])
    .filter(({ from: a, to: b }) => p.pins[a] && p.pins[b] && a !== b)
    .map(({ from: a, to: b }, k, all) => {
      const s = projected[a]!;
      const e = projected[b]!;
      // A quadratic arc bowing "up" (north), its height a quarter of the distance.
      const mx = (s.x + e.x) / 2;
      const my = (s.y + e.y) / 2 - Math.hypot(e.x - s.x, e.y - s.y) / 4;
      const f = (v: number) => Math.round(v * 10) / 10;
      return {
        d: `M${f(s.x)} ${f(s.y)} Q${f(mx)} ${f(my)} ${f(e.x)} ${f(e.y)}`,
        color: pins[a]!.color,
        draw: ease(stagger(routeT, k, all.length, 0.6), "easeInOutCubic"),
      };
    });

  return {
    viewBox: box,
    aspect: box.width / box.height,
    landOpacity,
    landColor: p.landColor
      ? resolveColor(p.landColor)
      : "color-mix(in srgb, var(--fk-foreground) 13%, transparent)",
    pins,
    routes,
    description: `Map with ${n} ${n === 1 ? "place" : "places"}: ${p.pins
      .map((pin) => (pin.detail ? `${pin.label} (${pin.detail})` : pin.label))
      .join(", ")}.`,
  };
}
