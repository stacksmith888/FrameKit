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
export { BrowserFrame, type WebBrowserFrameProps } from "./BrowserFrame.js";
export { PhoneFrame, type WebPhoneFrameProps } from "./PhoneFrame.js";
export { TypingInput, type WebTypingInputProps } from "./TypingInput.js";
export { AnimatedCursor, type WebAnimatedCursorProps } from "./AnimatedCursor.js";
export { ToastPop, type WebToastPopProps } from "./ToastPop.js";
export { CodeTyper, type WebCodeTyperProps } from "./CodeTyper.js";
export { StaggerList, type WebStaggerListProps } from "./StaggerList.js";
export { GridReveal, type WebGridRevealProps } from "./GridReveal.js";
export { Enter, type WebEnterProps } from "./Enter.js";
export { WipeTransition, type WebWipeTransitionProps } from "./WipeTransition.js";
export { SplitCompare, type WebSplitCompareProps } from "./SplitCompare.js";
export { LogoReveal, type WebLogoRevealProps } from "./LogoReveal.js";
export { LowerThird, type WebLowerThirdProps } from "./LowerThird.js";
export { ContributionHeatmap, type WebContributionHeatmapProps } from "./ContributionHeatmap.js";
export { AreaChart, type WebAreaChartProps } from "./AreaChart.js";
export { Sparkline, type WebSparklineProps } from "./Sparkline.js";

export { RaceBarChart, type WebRaceBarChartProps } from "./RaceBarChart.js";
export { FunnelChart, type WebFunnelChartProps } from "./FunnelChart.js";
export { Leaderboard, type WebLeaderboardProps } from "./Leaderboard.js";
export { MapPins, type WebMapPinsProps } from "./MapPins.js";
export { Captions, type WebCaptionsProps } from "./Captions.js";
export { KineticHeadline, type WebKineticHeadlineProps } from "./KineticHeadline.js";
export { TickerMarquee, type WebTickerMarqueeProps } from "./TickerMarquee.js";
export { AudioWaveform, type WebAudioWaveformProps } from "./AudioWaveform.js";
export { ChatConversation, type WebChatConversationProps } from "./ChatConversation.js";
export { TerminalTyper, type WebTerminalTyperProps } from "./TerminalTyper.js";
export { NotificationStack, type WebNotificationStackProps } from "./NotificationStack.js";
export { DashboardMockup, type WebDashboardMockupProps } from "./DashboardMockup.js";
export { SocialPostCard, type WebSocialPostCardProps } from "./SocialPostCard.js";
export { CameraZoom, type WebCameraZoomProps } from "./CameraZoom.js";
export { SpotlightMask, type WebSpotlightMaskProps } from "./SpotlightMask.js";
export { SegmentedProgress, type WebSegmentedProgressProps } from "./SegmentedProgress.js";
export { GradientBackdrop, type WebGradientBackdropProps } from "./GradientBackdrop.js";
export { DataNote, type WebDataNoteProps } from "./DataNote.js";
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
