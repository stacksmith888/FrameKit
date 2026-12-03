import { TickerMarqueeView, type TickerMarqueeViewProps } from "../views/TickerMarqueeView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionTickerMarqueeProps = TickerMarqueeViewProps & RemotionTimingProps;

/**
 * TickerMarquee for Remotion. A strip of items scrolling past in a seamless loop.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <TickerMarquee label="Live" items={[{ text: "Signups", value: "1,284", change: 12.4 }, { text: "Churn", value: "1.8%", change: -0.4 }]} durationInFrames={240} />
 */
export function TickerMarquee({
  durationInFrames,
  delayInFrames,
  ...props
}: RemotionTickerMarqueeProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <TickerMarqueeView progress={progress} {...props} />;
}
