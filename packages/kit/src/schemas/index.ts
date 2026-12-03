// @framekit/kit/schemas: Zod prop schemas, sample props and UI hints for every component.
// Needs `zod` and `@remotion/zod-types` (optional peer dependencies of the kit).
import { animatedCursorProps } from "./animatedCursor.schema.js";
import { barChartProps } from "./barChart.schema.js";
import { browserFrameProps } from "./browserFrame.schema.js";
import { codeTyperProps } from "./codeTyper.schema.js";
import { comparisonBarsProps } from "./comparisonBars.schema.js";
import { counterProps } from "./counter.schema.js";
import { enterProps } from "./enter.schema.js";
import { gridRevealProps } from "./gridReveal.schema.js";
import { highlightSweepProps } from "./highlightSweep.schema.js";
import { kpiCardProps } from "./kpiCard.schema.js";
import { lineChartProps } from "./lineChart.schema.js";
import { logoRevealProps } from "./logoReveal.schema.js";
import { lowerThirdProps } from "./lowerThird.schema.js";
import { phoneFrameProps } from "./phoneFrame.schema.js";
import { progressRingProps } from "./progressRing.schema.js";
import { quoteCardProps } from "./quoteCard.schema.js";
import { splitCompareProps } from "./splitCompare.schema.js";
import { staggerListProps } from "./staggerList.schema.js";
import { titleCardProps } from "./titleCard.schema.js";
import { toastPopProps } from "./toastPop.schema.js";
import { typewriterProps } from "./typewriter.schema.js";
import { typingInputProps } from "./typingInput.schema.js";
import { wipeTransitionProps } from "./wipeTransition.schema.js";
import { wordRevealProps } from "./wordReveal.schema.js";
import { contributionHeatmapProps } from "./contributionHeatmap.schema.js";
import { areaChartProps } from "./areaChart.schema.js";
import { sparklineProps } from "./sparkline.schema.js";
import { raceBarChartProps } from "./raceBarChart.schema.js";
import { funnelChartProps } from "./funnelChart.schema.js";
import { leaderboardProps } from "./leaderboard.schema.js";
import { mapPinsProps } from "./mapPins.schema.js";
import { captionsProps } from "./captions.schema.js";
import { kineticHeadlineProps } from "./kineticHeadline.schema.js";
import { tickerMarqueeProps } from "./tickerMarquee.schema.js";
import { audioWaveformProps } from "./audioWaveform.schema.js";
import { chatConversationProps } from "./chatConversation.schema.js";
import { terminalTyperProps } from "./terminalTyper.schema.js";
import { notificationStackProps } from "./notificationStack.schema.js";
import { dashboardMockupProps } from "./dashboardMockup.schema.js";
import { socialPostCardProps } from "./socialPostCard.schema.js";
import { cameraZoomProps } from "./cameraZoom.schema.js";
import { spotlightMaskProps } from "./spotlightMask.schema.js";
import { segmentedProgressProps } from "./segmentedProgress.schema.js";
import { gradientBackdropProps } from "./gradientBackdrop.schema.js";
import { dataNoteProps } from "./dataNote.schema.js";

export * from "./shared.js";
export * from "./animatedCursor.schema.js";
export * from "./barChart.schema.js";
export * from "./browserFrame.schema.js";
export * from "./codeTyper.schema.js";
export * from "./comparisonBars.schema.js";
export * from "./counter.schema.js";
export * from "./enter.schema.js";
export * from "./gridReveal.schema.js";
export * from "./highlightSweep.schema.js";
export * from "./kpiCard.schema.js";
export * from "./lineChart.schema.js";
export * from "./logoReveal.schema.js";
export * from "./lowerThird.schema.js";
export * from "./phoneFrame.schema.js";
export * from "./progressRing.schema.js";
export * from "./quoteCard.schema.js";
export * from "./splitCompare.schema.js";
export * from "./staggerList.schema.js";
export * from "./titleCard.schema.js";
export * from "./toastPop.schema.js";
export * from "./typewriter.schema.js";
export * from "./typingInput.schema.js";
export * from "./wipeTransition.schema.js";
export * from "./wordReveal.schema.js";
export * from "./contributionHeatmap.schema.js";
export * from "./areaChart.schema.js";
export * from "./sparkline.schema.js";
export * from "./raceBarChart.schema.js";
export * from "./funnelChart.schema.js";
export * from "./leaderboard.schema.js";
export * from "./mapPins.schema.js";
export * from "./captions.schema.js";
export * from "./kineticHeadline.schema.js";
export * from "./tickerMarquee.schema.js";
export * from "./audioWaveform.schema.js";
export * from "./chatConversation.schema.js";
export * from "./terminalTyper.schema.js";
export * from "./notificationStack.schema.js";
export * from "./dashboardMockup.schema.js";
export * from "./socialPostCard.schema.js";
export * from "./cameraZoom.schema.js";
export * from "./spotlightMask.schema.js";
export * from "./segmentedProgress.schema.js";
export * from "./gradientBackdrop.schema.js";
export * from "./dataNote.schema.js";

/** Every component's prop spec, keyed by the exported component name. */
export const COMPONENT_PROPS = {
  Counter: counterProps,
  BarChart: barChartProps,
  LineChart: lineChartProps,
  ProgressRing: progressRingProps,
  KpiCard: kpiCardProps,
  ComparisonBars: comparisonBarsProps,
  WordReveal: wordRevealProps,
  Typewriter: typewriterProps,
  HighlightSweep: highlightSweepProps,
  TitleCard: titleCardProps,
  QuoteCard: quoteCardProps,
  BrowserFrame: browserFrameProps,
  PhoneFrame: phoneFrameProps,
  TypingInput: typingInputProps,
  AnimatedCursor: animatedCursorProps,
  ToastPop: toastPopProps,
  CodeTyper: codeTyperProps,
  StaggerList: staggerListProps,
  GridReveal: gridRevealProps,
  Enter: enterProps,
  WipeTransition: wipeTransitionProps,
  SplitCompare: splitCompareProps,
  LogoReveal: logoRevealProps,
  LowerThird: lowerThirdProps,
  ContributionHeatmap: contributionHeatmapProps,
  AreaChart: areaChartProps,
  Sparkline: sparklineProps,
  RaceBarChart: raceBarChartProps,
  FunnelChart: funnelChartProps,
  Leaderboard: leaderboardProps,
  MapPins: mapPinsProps,
  Captions: captionsProps,
  KineticHeadline: kineticHeadlineProps,
  TickerMarquee: tickerMarqueeProps,
  AudioWaveform: audioWaveformProps,
  ChatConversation: chatConversationProps,
  TerminalTyper: terminalTyperProps,
  NotificationStack: notificationStackProps,
  DashboardMockup: dashboardMockupProps,
  SocialPostCard: socialPostCardProps,
  CameraZoom: cameraZoomProps,
  SpotlightMask: spotlightMaskProps,
  SegmentedProgress: segmentedProgressProps,
  GradientBackdrop: gradientBackdropProps,
  DataNote: dataNoteProps,
} as const;

export type ComponentName = keyof typeof COMPONENT_PROPS;
