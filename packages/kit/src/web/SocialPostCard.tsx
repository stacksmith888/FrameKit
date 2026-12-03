"use client";

import { SocialPostCardView, type SocialPostCardViewProps } from "../views/SocialPostCardView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebSocialPostCardProps = SocialPostCardViewProps & WebTimingProps;

/**
 * SocialPostCard for the web. A generic social post: text reveals, counts tick up, the like pops.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 3000).
 *
 * @example
 * <SocialPostCard author="Mira Osei" handle="@mira" text="Shipped it! #buildinpublic" likes={1843} />
 */
export function SocialPostCard({
  durationMs,
  delayMs,
  trigger,
  loop,
  ...props
}: WebSocialPostCardProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    3000,
  );
  return <SocialPostCardView ref={ref} progress={progress} {...props} />;
}
