"use client";

import { LogoRevealView, type LogoRevealViewProps } from "../views/LogoRevealView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebLogoRevealProps = LogoRevealViewProps & WebTimingProps;

/**
 * LogoReveal for the web. The mark pops in with a ring burst, then the name and tagline.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 1800).
 *
 * @example
 * <LogoReveal logo="/logo.svg" name="Acme" tagline="Ship faster" />
 */
export function LogoReveal({ durationMs, delayMs, trigger, loop, ...props }: WebLogoRevealProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    1800,
  );
  return <LogoRevealView ref={ref} progress={progress} {...props} />;
}
