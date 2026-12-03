import { SocialPostCardView, type SocialPostCardViewProps } from "../views/SocialPostCardView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionSocialPostCardProps = SocialPostCardViewProps & RemotionTimingProps;

/**
 * SocialPostCard for Remotion. A generic social post: text reveals, counts tick up, the like pops.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <SocialPostCard author="Mira Osei" handle="@mira" text="Shipped it! #buildinpublic" likes={1843} durationInFrames={90} />
 */
export function SocialPostCard({
  durationInFrames,
  delayInFrames,
  ...props
}: RemotionSocialPostCardProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <SocialPostCardView progress={progress} {...props} />;
}
