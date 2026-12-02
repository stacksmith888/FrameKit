import { CounterView, type CounterViewProps } from "../views/CounterView.js";
import { useRemotionProgress, type RemotionTimingProps } from "./useRemotionProgress.js";

export type RemotionCounterProps = CounterViewProps & RemotionTimingProps;

/**
 * AnimatedCounter for Remotion. Counts from `from` to `to`.
 * Progress comes from the current frame, so every frame renders deterministically.
 *
 * @example
 * <Counter from={0} to={12840} prefix="$" durationInFrames={45} />
 */
export function Counter({ durationInFrames, delayInFrames, ...props }: RemotionCounterProps) {
  const progress = useRemotionProgress({ durationInFrames, delayInFrames });
  return <CounterView progress={progress} {...props} />;
}

/** Alias of {@link Counter}, matching the catalog name. */
export const AnimatedCounter = Counter;
