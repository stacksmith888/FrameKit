// Remotion entry point: @framekit/kit/remotion. Requires the optional `remotion` peer dependency.
export {
  useRemotionProgress,
  useSeconds,
  type RemotionTimingProps,
} from "./useRemotionProgress.js";
export { Counter, AnimatedCounter, type RemotionCounterProps } from "./Counter.js";
export { secondsToFrames, msToFrames, framesToMs, frameProgress } from "../core/timing.js";

export type { CounterProps } from "../core/counter.js";
export type { CounterViewProps } from "../views/CounterView.js";
export * from "../theme/index.js";
