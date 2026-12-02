// Web entry point: @framekit/kit/web. Must never import `remotion` (enforced by a test).
export {
  useWebProgress,
  usePrefersReducedMotion,
  progressAt,
  type WebProgressOptions,
  type WebTimingProps,
  type WebTrigger,
} from "./useWebProgress.js";
export { Counter, AnimatedCounter, type WebCounterProps } from "./Counter.js";

export type { CounterProps } from "../core/counter.js";
export type { CounterViewProps } from "../views/CounterView.js";
export * from "../theme/index.js";
