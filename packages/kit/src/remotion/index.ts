// Remotion entry point: @framekit/kit/remotion. Requires the optional `remotion` peer dependency.
export {
  useRemotionProgress,
  useSeconds,
  type RemotionTimingProps,
} from "./useRemotionProgress.js";
export { Counter, AnimatedCounter, type RemotionCounterProps } from "./Counter.js";
export { BarChart, type RemotionBarChartProps } from "./BarChart.js";
export { LineChart, type RemotionLineChartProps } from "./LineChart.js";
export { ProgressRing, type RemotionProgressRingProps } from "./ProgressRing.js";
export { KpiCard, type RemotionKpiCardProps } from "./KpiCard.js";
export { ComparisonBars, type RemotionComparisonBarsProps } from "./ComparisonBars.js";
export { WordReveal, type RemotionWordRevealProps } from "./WordReveal.js";
export { Typewriter, type RemotionTypewriterProps } from "./Typewriter.js";
export { HighlightSweep, type RemotionHighlightSweepProps } from "./HighlightSweep.js";
export { TitleCard, type RemotionTitleCardProps } from "./TitleCard.js";
export { QuoteCard, type RemotionQuoteCardProps } from "./QuoteCard.js";
export { secondsToFrames, msToFrames, framesToMs, frameProgress } from "../core/timing.js";

export type {
  CounterViewProps,
  BarChartViewProps,
  LineChartViewProps,
  ProgressRingViewProps,
  KpiCardViewProps,
  ComparisonBarsViewProps,
  WordRevealViewProps,
  TypewriterViewProps,
  HighlightSweepViewProps,
  TitleCardViewProps,
  QuoteCardViewProps,
} from "../views/index.js";
export type * from "../core/types.js";
export * from "../theme/index.js";
