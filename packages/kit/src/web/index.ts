// Web entry point: @framekit/kit/web. Must never import `remotion` (enforced by a test).
export {
  useWebProgress,
  usePrefersReducedMotion,
  progressAt,
  type WebProgressOptions,
  type WebTimingProps,
  type WebTrigger,
} from "./useWebProgress.js";
export { useWebAnimation } from "./useWebAnimation.js";
export { Counter, AnimatedCounter, type WebCounterProps } from "./Counter.js";
export { BarChart, type WebBarChartProps } from "./BarChart.js";
export { LineChart, type WebLineChartProps } from "./LineChart.js";
export { ProgressRing, type WebProgressRingProps } from "./ProgressRing.js";
export { KpiCard, type WebKpiCardProps } from "./KpiCard.js";
export { ComparisonBars, type WebComparisonBarsProps } from "./ComparisonBars.js";
export { WordReveal, type WebWordRevealProps } from "./WordReveal.js";
export { Typewriter, type WebTypewriterProps } from "./Typewriter.js";
export { HighlightSweep, type WebHighlightSweepProps } from "./HighlightSweep.js";
export { TitleCard, type WebTitleCardProps } from "./TitleCard.js";
export { QuoteCard, type WebQuoteCardProps } from "./QuoteCard.js";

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
