// Type-level checks (run by `tsc`, i.e. `pnpm typecheck`): a value that passes a schema is a
// valid props object for its component. Slot fields are left out: toComponentProps() turns them
// into React elements first.
import { describe, expectTypeOf, it } from "vitest";
import type { z } from "zod";
import type * as V from "../views/index.js";
import type * as S from "./index.js";

type Out<T extends { schema: z.ZodType }> = z.output<T["schema"]>;

describe("schema output fits the component props", () => {
  it("data", () => {
    expectTypeOf<Out<typeof S.counterProps>>().toExtend<V.CounterViewProps>();
    expectTypeOf<Out<typeof S.barChartProps>>().toExtend<V.BarChartViewProps>();
    expectTypeOf<Out<typeof S.lineChartProps>>().toExtend<V.LineChartViewProps>();
    expectTypeOf<Out<typeof S.progressRingProps>>().toExtend<V.ProgressRingViewProps>();
    expectTypeOf<Out<typeof S.kpiCardProps>>().toExtend<V.KpiCardViewProps>();
    expectTypeOf<Out<typeof S.comparisonBarsProps>>().toExtend<V.ComparisonBarsViewProps>();
    expectTypeOf<
      Out<typeof S.contributionHeatmapProps>
    >().toExtend<V.ContributionHeatmapViewProps>();
    expectTypeOf<Out<typeof S.areaChartProps>>().toExtend<V.AreaChartViewProps>();
    expectTypeOf<Out<typeof S.sparklineProps>>().toExtend<V.SparklineViewProps>();
  });

  it("text", () => {
    expectTypeOf<Out<typeof S.wordRevealProps>>().toExtend<V.WordRevealViewProps>();
    expectTypeOf<Out<typeof S.typewriterProps>>().toExtend<V.TypewriterViewProps>();
    expectTypeOf<Out<typeof S.highlightSweepProps>>().toExtend<V.HighlightSweepViewProps>();
    expectTypeOf<Out<typeof S.titleCardProps>>().toExtend<V.TitleCardViewProps>();
    expectTypeOf<Out<typeof S.quoteCardProps>>().toExtend<V.QuoteCardViewProps>();
  });

  it("mockups", () => {
    expectTypeOf<Out<typeof S.browserFrameProps>>().toExtend<V.BrowserFrameViewProps>();
    expectTypeOf<Out<typeof S.phoneFrameProps>>().toExtend<V.PhoneFrameViewProps>();
    expectTypeOf<Out<typeof S.typingInputProps>>().toExtend<V.TypingInputViewProps>();
    expectTypeOf<Out<typeof S.animatedCursorProps>>().toExtend<V.AnimatedCursorViewProps>();
    expectTypeOf<Out<typeof S.toastPopProps>>().toExtend<V.ToastPopViewProps>();
    expectTypeOf<Out<typeof S.codeTyperProps>>().toExtend<V.CodeTyperViewProps>();
  });

  it("layout and brand", () => {
    expectTypeOf<Out<typeof S.staggerListProps>>().toExtend<V.StaggerListViewProps>();
    expectTypeOf<Omit<Out<typeof S.gridRevealProps>, "items">>().toExtend<
      Omit<V.GridRevealViewProps, "items">
    >();
    expectTypeOf<Omit<Out<typeof S.enterProps>, "children">>().toExtend<V.EnterViewProps>();
    expectTypeOf<Omit<Out<typeof S.wipeTransitionProps>, "from" | "to">>().toExtend<
      Omit<V.WipeTransitionViewProps, "from" | "to">
    >();
    expectTypeOf<Omit<Out<typeof S.splitCompareProps>, "before" | "after">>().toExtend<
      Omit<V.SplitCompareViewProps, "before" | "after">
    >();
    expectTypeOf<Out<typeof S.logoRevealProps>>().toExtend<V.LogoRevealViewProps>();
    expectTypeOf<Out<typeof S.lowerThirdProps>>().toExtend<V.LowerThirdViewProps>();
    expectTypeOf<Out<typeof S.raceBarChartProps>>().toExtend<V.RaceBarChartViewProps>();
    expectTypeOf<Out<typeof S.funnelChartProps>>().toExtend<V.FunnelChartViewProps>();
    expectTypeOf<Out<typeof S.leaderboardProps>>().toExtend<V.LeaderboardViewProps>();
    expectTypeOf<Out<typeof S.mapPinsProps>>().toExtend<V.MapPinsViewProps>();
    expectTypeOf<Out<typeof S.captionsProps>>().toExtend<V.CaptionsViewProps>();
    expectTypeOf<Out<typeof S.kineticHeadlineProps>>().toExtend<V.KineticHeadlineViewProps>();
    expectTypeOf<Out<typeof S.tickerMarqueeProps>>().toExtend<V.TickerMarqueeViewProps>();
    expectTypeOf<Out<typeof S.audioWaveformProps>>().toExtend<V.AudioWaveformViewProps>();
    expectTypeOf<Out<typeof S.chatConversationProps>>().toExtend<V.ChatConversationViewProps>();
    expectTypeOf<Out<typeof S.terminalTyperProps>>().toExtend<V.TerminalTyperViewProps>();
    expectTypeOf<Out<typeof S.notificationStackProps>>().toExtend<V.NotificationStackViewProps>();
    expectTypeOf<Out<typeof S.dashboardMockupProps>>().toExtend<V.DashboardMockupViewProps>();
    expectTypeOf<Out<typeof S.socialPostCardProps>>().toExtend<V.SocialPostCardViewProps>();
    expectTypeOf<Out<typeof S.cameraZoomProps>>().toExtend<V.CameraZoomViewProps>();
    expectTypeOf<Out<typeof S.spotlightMaskProps>>().toExtend<V.SpotlightMaskViewProps>();
    expectTypeOf<Out<typeof S.segmentedProgressProps>>().toExtend<V.SegmentedProgressViewProps>();
    expectTypeOf<Out<typeof S.gradientBackdropProps>>().toExtend<V.GradientBackdropViewProps>();
    expectTypeOf<Out<typeof S.dataNoteProps>>().toExtend<V.DataNoteViewProps>();
  });
});
