"use client";

import { LeaderboardView, type LeaderboardViewProps } from "../views/LeaderboardView.js";
import { useWebAnimation } from "./useWebAnimation.js";
import type { WebTimingProps } from "./useWebProgress.js";

export type WebLeaderboardProps = LeaderboardViewProps & WebTimingProps;

/**
 * Leaderboard for the web. Ranked rows slide in while their values count up.
 * Animates on load or when scrolled into view (default), over `durationMs` (default 2000).
 *
 * @example
 * <Leaderboard entries={[{ name: "Ada", value: 1284, previousRank: 2 }, { name: "Leo", value: 1190, previousRank: 1 }]} highlight="Ada" />
 */
export function Leaderboard({ durationMs, delayMs, trigger, loop, ...props }: WebLeaderboardProps) {
  const { ref, progress } = useWebAnimation<HTMLDivElement>(
    { durationMs, delayMs, trigger, loop },
    2000,
  );
  return <LeaderboardView ref={ref} progress={progress} {...props} />;
}
