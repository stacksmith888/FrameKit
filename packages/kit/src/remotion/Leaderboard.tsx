import { LeaderboardView, type LeaderboardViewProps } from "../views/LeaderboardView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionLeaderboardProps = LeaderboardViewProps & RemotionTimingProps;

/**
 * Leaderboard for Remotion. Ranked rows slide in while their values count up.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <Leaderboard entries={[{ name: "Ada", value: 1284, previousRank: 2 }, { name: "Leo", value: 1190, previousRank: 1 }]} highlight="Ada" durationInFrames={60} />
 */
export function Leaderboard({
  durationInFrames,
  delayInFrames,
  ...props
}: RemotionLeaderboardProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <LeaderboardView progress={progress} {...props} />;
}
