import { Img } from "remotion";
import { ImageProvider, type ImageComponent } from "../views/media.js";
import { QuoteCardView, type QuoteCardViewProps } from "../views/QuoteCardView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionQuoteCardProps = QuoteCardViewProps & RemotionTimingProps;

/**
 * QuoteCard for Remotion. A testimonial card: quote words fade in, then the author slides in.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <QuoteCard quote="It just works." name="Ada Park" role="CTO, Northwind" durationInFrames={45} />
 */
export function QuoteCard({ durationInFrames, delayInFrames, ...props }: RemotionQuoteCardProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return (
    <ImageProvider value={Img as ImageComponent}>
      <QuoteCardView progress={progress} {...props} />
    </ImageProvider>
  );
}
