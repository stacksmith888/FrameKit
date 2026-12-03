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
export { BrowserFrame, type RemotionBrowserFrameProps } from "./BrowserFrame.js";
export { PhoneFrame, type RemotionPhoneFrameProps } from "./PhoneFrame.js";
export { TypingInput, type RemotionTypingInputProps } from "./TypingInput.js";
export { AnimatedCursor, type RemotionAnimatedCursorProps } from "./AnimatedCursor.js";
export { ToastPop, type RemotionToastPopProps } from "./ToastPop.js";
export { CodeTyper, type RemotionCodeTyperProps } from "./CodeTyper.js";
export { StaggerList, type RemotionStaggerListProps } from "./StaggerList.js";
export { GridReveal, type RemotionGridRevealProps } from "./GridReveal.js";
export { Enter, type RemotionEnterProps } from "./Enter.js";
export { WipeTransition, type RemotionWipeTransitionProps } from "./WipeTransition.js";
export { SplitCompare, type RemotionSplitCompareProps } from "./SplitCompare.js";
export { LogoReveal, type RemotionLogoRevealProps } from "./LogoReveal.js";
export { LowerThird, type RemotionLowerThirdProps } from "./LowerThird.js";
export {
  ContributionHeatmap,
  type RemotionContributionHeatmapProps,
} from "./ContributionHeatmap.js";
export { AreaChart, type RemotionAreaChartProps } from "./AreaChart.js";
export { Sparkline, type RemotionSparklineProps } from "./Sparkline.js";
export { secondsToFrames, msToFrames, framesToMs, frameProgress } from "../core/timing.js";

export { RaceBarChart, type RemotionRaceBarChartProps } from "./RaceBarChart.js";
export { FunnelChart, type RemotionFunnelChartProps } from "./FunnelChart.js";
export { Leaderboard, type RemotionLeaderboardProps } from "./Leaderboard.js";
export { MapPins, type RemotionMapPinsProps } from "./MapPins.js";
export { Captions, type RemotionCaptionsProps } from "./Captions.js";
export { KineticHeadline, type RemotionKineticHeadlineProps } from "./KineticHeadline.js";
export { TickerMarquee, type RemotionTickerMarqueeProps } from "./TickerMarquee.js";
export {
  AUDIO_SAMPLES_PER_SECOND,
  AudioWaveform,
  samplesFromAudioData,
  type RemotionAudioWaveformProps,
} from "./AudioWaveform.js";
export { ChatConversation, type RemotionChatConversationProps } from "./ChatConversation.js";
export { TerminalTyper, type RemotionTerminalTyperProps } from "./TerminalTyper.js";
export { NotificationStack, type RemotionNotificationStackProps } from "./NotificationStack.js";
export { DashboardMockup, type RemotionDashboardMockupProps } from "./DashboardMockup.js";
export { SocialPostCard, type RemotionSocialPostCardProps } from "./SocialPostCard.js";
export { CameraZoom, type RemotionCameraZoomProps } from "./CameraZoom.js";
export { SpotlightMask, type RemotionSpotlightMaskProps } from "./SpotlightMask.js";
export { SegmentedProgress, type RemotionSegmentedProgressProps } from "./SegmentedProgress.js";
export { GradientBackdrop, type RemotionGradientBackdropProps } from "./GradientBackdrop.js";
export { DataNote, type RemotionDataNoteProps } from "./DataNote.js";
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
  BrowserFrameViewProps,
  PhoneFrameViewProps,
  TypingInputViewProps,
  AnimatedCursorViewProps,
  ToastPopViewProps,
  CodeTyperViewProps,
  StaggerListViewProps,
  GridRevealViewProps,
  EnterViewProps,
  WipeTransitionViewProps,
  SplitCompareViewProps,
  LogoRevealViewProps,
  LowerThirdViewProps,
  ContributionHeatmapViewProps,
  AreaChartViewProps,
  SparklineViewProps,
  RaceBarChartViewProps,
  FunnelChartViewProps,
  LeaderboardViewProps,
  MapPinsViewProps,
  CaptionsViewProps,
  KineticHeadlineViewProps,
  TickerMarqueeViewProps,
  AudioWaveformViewProps,
  ChatConversationViewProps,
  TerminalTyperViewProps,
  NotificationStackViewProps,
  DashboardMockupViewProps,
  SocialPostCardViewProps,
  CameraZoomViewProps,
  SpotlightMaskViewProps,
  SegmentedProgressViewProps,
  GradientBackdropViewProps,
  DataNoteViewProps,
} from "../views/index.js";
export type * from "../core/types.js";
export * from "../theme/index.js";
