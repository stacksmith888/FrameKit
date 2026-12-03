// Generated list of per-item dynamic imports of definitions: each component's and each
// template's schema module (schema, sample props, UI hints), one chunk each. No component code,
// so the server may import this too (see start.ts), unlike loaders.ts.
import type { ComponentName, PropsSpec } from "@framekit/kit/schemas";
import type { z } from "zod";

/** Schema, sample props, UI hints and timing of each component (`@framekit/kit/schemas/*`). */
export const SPEC_LOADERS: Record<ComponentName, () => Promise<PropsSpec>> = {
  Counter: () =>
    import("@framekit/kit/schemas/counter.schema").then(
      (m) => m.counterProps as unknown as PropsSpec,
    ),
  BarChart: () =>
    import("@framekit/kit/schemas/barChart.schema").then(
      (m) => m.barChartProps as unknown as PropsSpec,
    ),
  LineChart: () =>
    import("@framekit/kit/schemas/lineChart.schema").then(
      (m) => m.lineChartProps as unknown as PropsSpec,
    ),
  ProgressRing: () =>
    import("@framekit/kit/schemas/progressRing.schema").then(
      (m) => m.progressRingProps as unknown as PropsSpec,
    ),
  KpiCard: () =>
    import("@framekit/kit/schemas/kpiCard.schema").then(
      (m) => m.kpiCardProps as unknown as PropsSpec,
    ),
  ComparisonBars: () =>
    import("@framekit/kit/schemas/comparisonBars.schema").then(
      (m) => m.comparisonBarsProps as unknown as PropsSpec,
    ),
  WordReveal: () =>
    import("@framekit/kit/schemas/wordReveal.schema").then(
      (m) => m.wordRevealProps as unknown as PropsSpec,
    ),
  Typewriter: () =>
    import("@framekit/kit/schemas/typewriter.schema").then(
      (m) => m.typewriterProps as unknown as PropsSpec,
    ),
  HighlightSweep: () =>
    import("@framekit/kit/schemas/highlightSweep.schema").then(
      (m) => m.highlightSweepProps as unknown as PropsSpec,
    ),
  TitleCard: () =>
    import("@framekit/kit/schemas/titleCard.schema").then(
      (m) => m.titleCardProps as unknown as PropsSpec,
    ),
  QuoteCard: () =>
    import("@framekit/kit/schemas/quoteCard.schema").then(
      (m) => m.quoteCardProps as unknown as PropsSpec,
    ),
  BrowserFrame: () =>
    import("@framekit/kit/schemas/browserFrame.schema").then(
      (m) => m.browserFrameProps as unknown as PropsSpec,
    ),
  PhoneFrame: () =>
    import("@framekit/kit/schemas/phoneFrame.schema").then(
      (m) => m.phoneFrameProps as unknown as PropsSpec,
    ),
  TypingInput: () =>
    import("@framekit/kit/schemas/typingInput.schema").then(
      (m) => m.typingInputProps as unknown as PropsSpec,
    ),
  AnimatedCursor: () =>
    import("@framekit/kit/schemas/animatedCursor.schema").then(
      (m) => m.animatedCursorProps as unknown as PropsSpec,
    ),
  ToastPop: () =>
    import("@framekit/kit/schemas/toastPop.schema").then(
      (m) => m.toastPopProps as unknown as PropsSpec,
    ),
  CodeTyper: () =>
    import("@framekit/kit/schemas/codeTyper.schema").then(
      (m) => m.codeTyperProps as unknown as PropsSpec,
    ),
  StaggerList: () =>
    import("@framekit/kit/schemas/staggerList.schema").then(
      (m) => m.staggerListProps as unknown as PropsSpec,
    ),
  GridReveal: () =>
    import("@framekit/kit/schemas/gridReveal.schema").then(
      (m) => m.gridRevealProps as unknown as PropsSpec,
    ),
  Enter: () =>
    import("@framekit/kit/schemas/enter.schema").then((m) => m.enterProps as unknown as PropsSpec),
  WipeTransition: () =>
    import("@framekit/kit/schemas/wipeTransition.schema").then(
      (m) => m.wipeTransitionProps as unknown as PropsSpec,
    ),
  SplitCompare: () =>
    import("@framekit/kit/schemas/splitCompare.schema").then(
      (m) => m.splitCompareProps as unknown as PropsSpec,
    ),
  LogoReveal: () =>
    import("@framekit/kit/schemas/logoReveal.schema").then(
      (m) => m.logoRevealProps as unknown as PropsSpec,
    ),
  LowerThird: () =>
    import("@framekit/kit/schemas/lowerThird.schema").then(
      (m) => m.lowerThirdProps as unknown as PropsSpec,
    ),
  ContributionHeatmap: () =>
    import("@framekit/kit/schemas/contributionHeatmap.schema").then(
      (m) => m.contributionHeatmapProps as unknown as PropsSpec,
    ),
  AreaChart: () =>
    import("@framekit/kit/schemas/areaChart.schema").then(
      (m) => m.areaChartProps as unknown as PropsSpec,
    ),
  Sparkline: () =>
    import("@framekit/kit/schemas/sparkline.schema").then(
      (m) => m.sparklineProps as unknown as PropsSpec,
    ),
  RaceBarChart: () =>
    import("@framekit/kit/schemas/raceBarChart.schema").then(
      (m) => m.raceBarChartProps as unknown as PropsSpec,
    ),
  FunnelChart: () =>
    import("@framekit/kit/schemas/funnelChart.schema").then(
      (m) => m.funnelChartProps as unknown as PropsSpec,
    ),
  Leaderboard: () =>
    import("@framekit/kit/schemas/leaderboard.schema").then(
      (m) => m.leaderboardProps as unknown as PropsSpec,
    ),
  MapPins: () =>
    import("@framekit/kit/schemas/mapPins.schema").then(
      (m) => m.mapPinsProps as unknown as PropsSpec,
    ),
  Captions: () =>
    import("@framekit/kit/schemas/captions.schema").then(
      (m) => m.captionsProps as unknown as PropsSpec,
    ),
  KineticHeadline: () =>
    import("@framekit/kit/schemas/kineticHeadline.schema").then(
      (m) => m.kineticHeadlineProps as unknown as PropsSpec,
    ),
  TickerMarquee: () =>
    import("@framekit/kit/schemas/tickerMarquee.schema").then(
      (m) => m.tickerMarqueeProps as unknown as PropsSpec,
    ),
  AudioWaveform: () =>
    import("@framekit/kit/schemas/audioWaveform.schema").then(
      (m) => m.audioWaveformProps as unknown as PropsSpec,
    ),
  ChatConversation: () =>
    import("@framekit/kit/schemas/chatConversation.schema").then(
      (m) => m.chatConversationProps as unknown as PropsSpec,
    ),
  TerminalTyper: () =>
    import("@framekit/kit/schemas/terminalTyper.schema").then(
      (m) => m.terminalTyperProps as unknown as PropsSpec,
    ),
  NotificationStack: () =>
    import("@framekit/kit/schemas/notificationStack.schema").then(
      (m) => m.notificationStackProps as unknown as PropsSpec,
    ),
  DashboardMockup: () =>
    import("@framekit/kit/schemas/dashboardMockup.schema").then(
      (m) => m.dashboardMockupProps as unknown as PropsSpec,
    ),
  SocialPostCard: () =>
    import("@framekit/kit/schemas/socialPostCard.schema").then(
      (m) => m.socialPostCardProps as unknown as PropsSpec,
    ),
  CameraZoom: () =>
    import("@framekit/kit/schemas/cameraZoom.schema").then(
      (m) => m.cameraZoomProps as unknown as PropsSpec,
    ),
  SpotlightMask: () =>
    import("@framekit/kit/schemas/spotlightMask.schema").then(
      (m) => m.spotlightMaskProps as unknown as PropsSpec,
    ),
  SegmentedProgress: () =>
    import("@framekit/kit/schemas/segmentedProgress.schema").then(
      (m) => m.segmentedProgressProps as unknown as PropsSpec,
    ),
  GradientBackdrop: () =>
    import("@framekit/kit/schemas/gradientBackdrop.schema").then(
      (m) => m.gradientBackdropProps as unknown as PropsSpec,
    ),
  DataNote: () =>
    import("@framekit/kit/schemas/dataNote.schema").then(
      (m) => m.dataNoteProps as unknown as PropsSpec,
    ),
};

/** A template's schema and sample props, apart from its component. */
export type TemplateSchema = { schema: z.ZodObject; sample: Record<string, unknown> };

const asSchema = (schema: unknown, sample: unknown) => ({ schema, sample }) as TemplateSchema;

/** Each template's schema module, keyed by the template slug. */
export const TEMPLATE_SCHEMA_LOADERS: Record<string, () => Promise<TemplateSchema>> = {
  "product-launch": () =>
    import("@framekit/studio/templates/product-launch/schema").then((m) =>
      asSchema(m.productLaunchSchema, m.productLaunchSample),
    ),
  "stats-recap": () =>
    import("@framekit/studio/templates/stats-recap/schema").then((m) =>
      asSchema(m.statsRecapSchema, m.statsRecapSample),
    ),
  changelog: () =>
    import("@framekit/studio/templates/changelog/schema").then((m) =>
      asSchema(m.changelogSchema, m.changelogSample),
    ),
  "testimonial-reel": () =>
    import("@framekit/studio/templates/testimonial-reel/schema").then((m) =>
      asSchema(m.testimonialReelSchema, m.testimonialReelSample),
    ),
  "year-in-review": () =>
    import("@framekit/studio/templates/year-in-review/schema").then((m) =>
      asSchema(m.yearInReviewSchema, m.yearInReviewSample),
    ),
  "milestone-celebration": () =>
    import("@framekit/studio/templates/milestone-celebration/schema").then((m) =>
      asSchema(m.milestoneCelebrationSchema, m.milestoneCelebrationSample),
    ),
  audiogram: () =>
    import("@framekit/studio/templates/audiogram/schema").then((m) =>
      asSchema(m.audiogramSchema, m.audiogramSample),
    ),
  "speaker-announcement": () =>
    import("@framekit/studio/templates/speaker-announcement/schema").then((m) =>
      asSchema(m.speakerAnnouncementSchema, m.speakerAnnouncementSample),
    ),
  "feature-spotlight": () =>
    import("@framekit/studio/templates/feature-spotlight/schema").then((m) =>
      asSchema(m.featureSpotlightSchema, m.featureSpotlightSample),
    ),
  "ai-product-demo": () =>
    import("@framekit/studio/templates/ai-product-demo/schema").then((m) =>
      asSchema(m.aiProductDemoSchema, m.aiProductDemoSample),
    ),
  "app-preview": () =>
    import("@framekit/studio/templates/app-preview/schema").then((m) =>
      asSchema(m.appPreviewSchema, m.appPreviewSample),
    ),
  "launch-day-kit": () =>
    import("@framekit/studio/templates/launch-day-kit/schema").then((m) =>
      asSchema(m.launchDayKitSchema, m.launchDayKitSample),
    ),
};
