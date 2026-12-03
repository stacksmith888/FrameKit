import type {
  AnimatedCursorViewProps,
  BarChartViewProps,
  BrowserFrameViewProps,
  CodeTyperViewProps,
  ComparisonBarsViewProps,
  CounterViewProps,
  EnterViewProps,
  GridRevealViewProps,
  HighlightSweepViewProps,
  KpiCardViewProps,
  LineChartViewProps,
  LogoRevealViewProps,
  LowerThirdViewProps,
  PhoneFrameViewProps,
  ProgressRingViewProps,
  QuoteCardViewProps,
  SplitCompareViewProps,
  StaggerListViewProps,
  TitleCardViewProps,
  ToastPopViewProps,
  TypewriterViewProps,
  TypingInputViewProps,
  WipeTransitionViewProps,
  WordRevealViewProps,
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
} from "@framekit/kit/views";
import type { ComponentType, ReactNode } from "react";

/** Timing props in either unit; a demo gets them from `t()` so it never hard-codes a mode. */
export type AnyTiming = {
  durationMs?: number;
  delayMs?: number;
  durationInFrames?: number;
  delayInFrames?: number;
};

type C<P> = ComponentType<P & AnyTiming>;

/** The component set a demo is written against: web adapters, Remotion adapters or raw views. */
export type DemoKit = {
  Counter: C<CounterViewProps>;
  BarChart: C<BarChartViewProps>;
  LineChart: C<LineChartViewProps>;
  ProgressRing: C<ProgressRingViewProps>;
  KpiCard: C<KpiCardViewProps>;
  ComparisonBars: C<ComparisonBarsViewProps>;
  WordReveal: C<WordRevealViewProps>;
  Typewriter: C<TypewriterViewProps>;
  HighlightSweep: C<HighlightSweepViewProps>;
  TitleCard: C<TitleCardViewProps>;
  QuoteCard: C<QuoteCardViewProps>;
  BrowserFrame: C<BrowserFrameViewProps>;
  PhoneFrame: C<PhoneFrameViewProps>;
  TypingInput: C<TypingInputViewProps>;
  AnimatedCursor: C<AnimatedCursorViewProps>;
  ToastPop: C<ToastPopViewProps>;
  CodeTyper: C<CodeTyperViewProps>;
  StaggerList: C<StaggerListViewProps>;
  GridReveal: C<GridRevealViewProps>;
  Enter: C<EnterViewProps>;
  WipeTransition: C<WipeTransitionViewProps>;
  SplitCompare: C<SplitCompareViewProps>;
  LogoReveal: C<LogoRevealViewProps>;
  LowerThird: C<LowerThirdViewProps>;
  ContributionHeatmap: C<ContributionHeatmapViewProps>;
  AreaChart: C<AreaChartViewProps>;
  Sparkline: C<SparklineViewProps>;
  RaceBarChart: C<RaceBarChartViewProps>;
  FunnelChart: C<FunnelChartViewProps>;
  Leaderboard: C<LeaderboardViewProps>;
  MapPins: C<MapPinsViewProps>;
  Captions: C<CaptionsViewProps>;
  KineticHeadline: C<KineticHeadlineViewProps>;
  TickerMarquee: C<TickerMarqueeViewProps>;
  AudioWaveform: C<AudioWaveformViewProps>;
  ChatConversation: C<ChatConversationViewProps>;
  TerminalTyper: C<TerminalTyperViewProps>;
  NotificationStack: C<NotificationStackViewProps>;
  DashboardMockup: C<DashboardMockupViewProps>;
  SocialPostCard: C<SocialPostCardViewProps>;
  CameraZoom: C<CameraZoomViewProps>;
  SpotlightMask: C<SpotlightMaskViewProps>;
  SegmentedProgress: C<SegmentedProgressViewProps>;
  GradientBackdrop: C<GradientBackdropViewProps>;
  DataNote: C<DataNoteViewProps>;
};

/** Every component name in the kit, in catalog order. */
export const KIT_COMPONENTS = [
  "Counter",
  "BarChart",
  "LineChart",
  "ProgressRing",
  "KpiCard",
  "ComparisonBars",
  "WordReveal",
  "Typewriter",
  "HighlightSweep",
  "TitleCard",
  "QuoteCard",
  "BrowserFrame",
  "PhoneFrame",
  "TypingInput",
  "AnimatedCursor",
  "ToastPop",
  "CodeTyper",
  "StaggerList",
  "GridReveal",
  "Enter",
  "WipeTransition",
  "SplitCompare",
  "LogoReveal",
  "LowerThird",
  "ContributionHeatmap",
  "AreaChart",
  "Sparkline",
  "RaceBarChart",
  "FunnelChart",
  "Leaderboard",
  "MapPins",
  "Captions",
  "KineticHeadline",
  "TickerMarquee",
  "AudioWaveform",
  "ChatConversation",
  "TerminalTyper",
  "NotificationStack",
  "DashboardMockup",
  "SocialPostCard",
  "CameraZoom",
  "SpotlightMask",
  "SegmentedProgress",
  "GradientBackdrop",
  "DataNote",
] as const satisfies readonly (keyof DemoKit)[];

/** Builds a demo kit by picking each component from a module (or mapping it). */
export function makeKit(pick: (name: keyof DemoKit) => unknown): DemoKit {
  return Object.fromEntries(KIT_COMPONENTS.map((n) => [n, pick(n)])) as DemoKit;
}

/** Converts seconds to the timing props of the current mode (ms on web, frames in video). */
export type DemoTiming = (durationSeconds: number, delaySeconds?: number) => AnyTiming;

export type DemoContext = { K: DemoKit; t: DemoTiming };

export type Demo = {
  /** URL / registry slug. */
  slug: string;
  /** Exported component name, also the Remotion composition id. */
  component: keyof DemoKit;
  /** Length of the demo video. */
  durationInFrames: number;
  render: (ctx: DemoContext) => ReactNode;
};

/** All demos render on a 1280×720 stage at 30 fps. */
export const DEMO_STAGE = { width: 1280, height: 720, fps: 30 } as const;

export const webTiming: DemoTiming = (d, delay = 0) => ({
  durationMs: d * 1000,
  delayMs: delay * 1000,
});

export const frameTiming =
  (fps: number): DemoTiming =>
  (d, delay = 0) => ({
    durationInFrames: Math.round(d * fps),
    delayInFrames: Math.round(delay * fps),
  });
