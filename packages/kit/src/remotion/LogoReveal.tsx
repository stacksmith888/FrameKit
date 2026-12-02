import { Img } from "remotion";
import { ImageProvider, type ImageComponent } from "../views/media.js";
import { LogoRevealView, type LogoRevealViewProps } from "../views/LogoRevealView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionLogoRevealProps = LogoRevealViewProps & RemotionTimingProps;

/**
 * LogoReveal for Remotion. The mark pops in with a ring burst, then the name and tagline.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <LogoReveal logo="/logo.svg" name="Acme" tagline="Ship faster" durationInFrames={45} />
 */
export function LogoReveal({ durationInFrames, delayInFrames, ...props }: RemotionLogoRevealProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return (
    <ImageProvider value={Img as ImageComponent}>
      <LogoRevealView progress={progress} {...props} />
    </ImageProvider>
  );
}
