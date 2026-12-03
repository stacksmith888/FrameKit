// Sizing of the video panel's frame, shared by the Player and the still shown before play.
import type { Size } from "../catalog";

/** Frame sizing: fill the width, keep the composition's aspect ratio, cap tall formats. */
export function frameStyle(size: Size) {
  const tall = size.height > size.width;
  return {
    width: "100%",
    maxWidth: tall ? 360 : size.width === size.height ? 520 : "100%",
    aspectRatio: `${size.width} / ${size.height}`,
    margin: "0 auto",
  } as const;
}
