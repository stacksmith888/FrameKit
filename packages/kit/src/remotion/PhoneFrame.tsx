import { Img } from "remotion";
import { ImageProvider, type ImageComponent } from "../views/media.js";
import { PhoneFrameView, type PhoneFrameViewProps } from "../views/PhoneFrameView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionPhoneFrameProps = PhoneFrameViewProps & RemotionTimingProps;

/**
 * PhoneFrame for Remotion. A phone that enters, then shows its children or a scrolling screenshot.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <PhoneFrame screenshot="/app.png" scroll={0.4} durationInFrames={45} />
 */
export function PhoneFrame({ durationInFrames, delayInFrames, ...props }: RemotionPhoneFrameProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return (
    <ImageProvider value={Img as ImageComponent}>
      <PhoneFrameView progress={progress} {...props} />
    </ImageProvider>
  );
}
