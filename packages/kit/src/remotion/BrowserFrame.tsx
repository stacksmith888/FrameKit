import { Img } from "remotion";
import { ImageProvider, type ImageComponent } from "../views/media.js";
import { BrowserFrameView, type BrowserFrameViewProps } from "../views/BrowserFrameView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionBrowserFrameProps = BrowserFrameViewProps & RemotionTimingProps;

/**
 * BrowserFrame for Remotion. A browser window that enters, then shows its children or a scrolling screenshot.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <BrowserFrame url="app.acme.com" screenshot="/dashboard.png" durationInFrames={45} />
 */
export function BrowserFrame({
  durationInFrames,
  delayInFrames,
  ...props
}: RemotionBrowserFrameProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return (
    <ImageProvider value={Img as ImageComponent}>
      <BrowserFrameView progress={progress} {...props} />
    </ImageProvider>
  );
}
