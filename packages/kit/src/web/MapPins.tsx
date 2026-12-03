"use client";

import { MapPinsView, type MapPinsViewProps } from "../views/MapPinsView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebMapPinsProps = MapPinsViewProps & WebTimingProps;

/**
 * MapPins for the web. Pins drop onto a world map one after another.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 2800).
 *
 * @example
 * <MapPins pins={[{ label: "London", lon: -0.13, lat: 51.51 }, { label: "Tokyo", lon: 139.69, lat: 35.69 }]} />
 */
export function MapPins({ durationMs, delayMs, trigger, loop, ...props }: WebMapPinsProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    2800,
  );
  return <MapPinsView ref={ref} progress={progress} {...props} />;
}
