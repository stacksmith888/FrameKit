import { MapPinsView, type MapPinsViewProps } from "../views/MapPinsView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionMapPinsProps = MapPinsViewProps & RemotionTimingProps;

/**
 * MapPins for Remotion. Pins drop onto a world map one after another.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <MapPins pins={[{ label: "London", lon: -0.13, lat: 51.51 }, { label: "Tokyo", lon: 139.69, lat: 35.69 }]} durationInFrames={84} />
 */
export function MapPins({ durationInFrames, delayInFrames, ...props }: RemotionMapPinsProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <MapPinsView progress={progress} {...props} />;
}
