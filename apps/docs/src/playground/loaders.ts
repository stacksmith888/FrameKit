// Generated list of per-item dynamic imports of code: each component's web and Remotion adapters
// and each template, one chunk each, so the playground downloads only the code of the item being
// viewed (Pro code included: see the gating notes in gating.ts). Bundlers can only split
// explicit import() calls, hence the list. The schemas are in schema-loaders.ts.
//
// Browser only: the adapters are client modules ("use client"), and a server component that
// imports this file (even through import()) makes Next ship every one of them with the page.
import type { ComponentName } from "@framekit/kit/schemas";
import type { ComponentType } from "react";

type AnyComponent = ComponentType<Record<string, unknown>>;

/** Web adapter of each component. */
export const WEB_LOADERS: Record<ComponentName, () => Promise<AnyComponent>> = {
  Counter: () =>
    import("@framekit/kit/web/Counter").then((m) => m.Counter as unknown as AnyComponent),
  BarChart: () =>
    import("@framekit/kit/web/BarChart").then((m) => m.BarChart as unknown as AnyComponent),
  LineChart: () =>
    import("@framekit/kit/web/LineChart").then((m) => m.LineChart as unknown as AnyComponent),
  ProgressRing: () =>
    import("@framekit/kit/web/ProgressRing").then((m) => m.ProgressRing as unknown as AnyComponent),
  KpiCard: () =>
    import("@framekit/kit/web/KpiCard").then((m) => m.KpiCard as unknown as AnyComponent),
  ComparisonBars: () =>
    import("@framekit/kit/web/ComparisonBars").then(
      (m) => m.ComparisonBars as unknown as AnyComponent,
    ),
  WordReveal: () =>
    import("@framekit/kit/web/WordReveal").then((m) => m.WordReveal as unknown as AnyComponent),
  Typewriter: () =>
    import("@framekit/kit/web/Typewriter").then((m) => m.Typewriter as unknown as AnyComponent),
  HighlightSweep: () =>
    import("@framekit/kit/web/HighlightSweep").then(
      (m) => m.HighlightSweep as unknown as AnyComponent,
    ),
  TitleCard: () =>
    import("@framekit/kit/web/TitleCard").then((m) => m.TitleCard as unknown as AnyComponent),
  QuoteCard: () =>
    import("@framekit/kit/web/QuoteCard").then((m) => m.QuoteCard as unknown as AnyComponent),
  BrowserFrame: () =>
    import("@framekit/kit/web/BrowserFrame").then((m) => m.BrowserFrame as unknown as AnyComponent),
  PhoneFrame: () =>
    import("@framekit/kit/web/PhoneFrame").then((m) => m.PhoneFrame as unknown as AnyComponent),
  TypingInput: () =>
    import("@framekit/kit/web/TypingInput").then((m) => m.TypingInput as unknown as AnyComponent),
  AnimatedCursor: () =>
    import("@framekit/kit/web/AnimatedCursor").then(
      (m) => m.AnimatedCursor as unknown as AnyComponent,
    ),
  ToastPop: () =>
    import("@framekit/kit/web/ToastPop").then((m) => m.ToastPop as unknown as AnyComponent),
  CodeTyper: () =>
    import("@framekit/kit/web/CodeTyper").then((m) => m.CodeTyper as unknown as AnyComponent),
  StaggerList: () =>
    import("@framekit/kit/web/StaggerList").then((m) => m.StaggerList as unknown as AnyComponent),
  GridReveal: () =>
    import("@framekit/kit/web/GridReveal").then((m) => m.GridReveal as unknown as AnyComponent),
  Enter: () => import("@framekit/kit/web/Enter").then((m) => m.Enter as unknown as AnyComponent),
  WipeTransition: () =>
    import("@framekit/kit/web/WipeTransition").then(
      (m) => m.WipeTransition as unknown as AnyComponent,
    ),
  SplitCompare: () =>
    import("@framekit/kit/web/SplitCompare").then((m) => m.SplitCompare as unknown as AnyComponent),
  LogoReveal: () =>
    import("@framekit/kit/web/LogoReveal").then((m) => m.LogoReveal as unknown as AnyComponent),
  LowerThird: () =>
    import("@framekit/kit/web/LowerThird").then((m) => m.LowerThird as unknown as AnyComponent),
  ContributionHeatmap: () =>
    import("@framekit/kit/web/ContributionHeatmap").then(
      (m) => m.ContributionHeatmap as unknown as AnyComponent,
    ),
  AreaChart: () =>
    import("@framekit/kit/web/AreaChart").then((m) => m.AreaChart as unknown as AnyComponent),
  Sparkline: () =>
    import("@framekit/kit/web/Sparkline").then((m) => m.Sparkline as unknown as AnyComponent),
  RaceBarChart: () =>
    import("@framekit/kit/web/RaceBarChart").then((m) => m.RaceBarChart as unknown as AnyComponent),
  FunnelChart: () =>
    import("@framekit/kit/web/FunnelChart").then((m) => m.FunnelChart as unknown as AnyComponent),
  Leaderboard: () =>
    import("@framekit/kit/web/Leaderboard").then((m) => m.Leaderboard as unknown as AnyComponent),
  MapPins: () =>
    import("@framekit/kit/web/MapPins").then((m) => m.MapPins as unknown as AnyComponent),
  Captions: () =>
    import("@framekit/kit/web/Captions").then((m) => m.Captions as unknown as AnyComponent),
  KineticHeadline: () =>
    import("@framekit/kit/web/KineticHeadline").then(
      (m) => m.KineticHeadline as unknown as AnyComponent,
    ),
  TickerMarquee: () =>
    import("@framekit/kit/web/TickerMarquee").then(
      (m) => m.TickerMarquee as unknown as AnyComponent,
    ),
  AudioWaveform: () =>
    import("@framekit/kit/web/AudioWaveform").then(
      (m) => m.AudioWaveform as unknown as AnyComponent,
    ),
  ChatConversation: () =>
    import("@framekit/kit/web/ChatConversation").then(
      (m) => m.ChatConversation as unknown as AnyComponent,
    ),
  TerminalTyper: () =>
    import("@framekit/kit/web/TerminalTyper").then(
      (m) => m.TerminalTyper as unknown as AnyComponent,
    ),
  NotificationStack: () =>
    import("@framekit/kit/web/NotificationStack").then(
      (m) => m.NotificationStack as unknown as AnyComponent,
    ),
  DashboardMockup: () =>
    import("@framekit/kit/web/DashboardMockup").then(
      (m) => m.DashboardMockup as unknown as AnyComponent,
    ),
  SocialPostCard: () =>
    import("@framekit/kit/web/SocialPostCard").then(
      (m) => m.SocialPostCard as unknown as AnyComponent,
    ),
  CameraZoom: () =>
    import("@framekit/kit/web/CameraZoom").then((m) => m.CameraZoom as unknown as AnyComponent),
  SpotlightMask: () =>
    import("@framekit/kit/web/SpotlightMask").then(
      (m) => m.SpotlightMask as unknown as AnyComponent,
    ),
  SegmentedProgress: () =>
    import("@framekit/kit/web/SegmentedProgress").then(
      (m) => m.SegmentedProgress as unknown as AnyComponent,
    ),
  GradientBackdrop: () =>
    import("@framekit/kit/web/GradientBackdrop").then(
      (m) => m.GradientBackdrop as unknown as AnyComponent,
    ),
  DataNote: () =>
    import("@framekit/kit/web/DataNote").then((m) => m.DataNote as unknown as AnyComponent),
};

/** Remotion adapter of each component. */
export const REMOTION_LOADERS: Record<ComponentName, () => Promise<AnyComponent>> = {
  Counter: () =>
    import("@framekit/kit/remotion/Counter").then((m) => m.Counter as unknown as AnyComponent),
  BarChart: () =>
    import("@framekit/kit/remotion/BarChart").then((m) => m.BarChart as unknown as AnyComponent),
  LineChart: () =>
    import("@framekit/kit/remotion/LineChart").then((m) => m.LineChart as unknown as AnyComponent),
  ProgressRing: () =>
    import("@framekit/kit/remotion/ProgressRing").then(
      (m) => m.ProgressRing as unknown as AnyComponent,
    ),
  KpiCard: () =>
    import("@framekit/kit/remotion/KpiCard").then((m) => m.KpiCard as unknown as AnyComponent),
  ComparisonBars: () =>
    import("@framekit/kit/remotion/ComparisonBars").then(
      (m) => m.ComparisonBars as unknown as AnyComponent,
    ),
  WordReveal: () =>
    import("@framekit/kit/remotion/WordReveal").then(
      (m) => m.WordReveal as unknown as AnyComponent,
    ),
  Typewriter: () =>
    import("@framekit/kit/remotion/Typewriter").then(
      (m) => m.Typewriter as unknown as AnyComponent,
    ),
  HighlightSweep: () =>
    import("@framekit/kit/remotion/HighlightSweep").then(
      (m) => m.HighlightSweep as unknown as AnyComponent,
    ),
  TitleCard: () =>
    import("@framekit/kit/remotion/TitleCard").then((m) => m.TitleCard as unknown as AnyComponent),
  QuoteCard: () =>
    import("@framekit/kit/remotion/QuoteCard").then((m) => m.QuoteCard as unknown as AnyComponent),
  BrowserFrame: () =>
    import("@framekit/kit/remotion/BrowserFrame").then(
      (m) => m.BrowserFrame as unknown as AnyComponent,
    ),
  PhoneFrame: () =>
    import("@framekit/kit/remotion/PhoneFrame").then(
      (m) => m.PhoneFrame as unknown as AnyComponent,
    ),
  TypingInput: () =>
    import("@framekit/kit/remotion/TypingInput").then(
      (m) => m.TypingInput as unknown as AnyComponent,
    ),
  AnimatedCursor: () =>
    import("@framekit/kit/remotion/AnimatedCursor").then(
      (m) => m.AnimatedCursor as unknown as AnyComponent,
    ),
  ToastPop: () =>
    import("@framekit/kit/remotion/ToastPop").then((m) => m.ToastPop as unknown as AnyComponent),
  CodeTyper: () =>
    import("@framekit/kit/remotion/CodeTyper").then((m) => m.CodeTyper as unknown as AnyComponent),
  StaggerList: () =>
    import("@framekit/kit/remotion/StaggerList").then(
      (m) => m.StaggerList as unknown as AnyComponent,
    ),
  GridReveal: () =>
    import("@framekit/kit/remotion/GridReveal").then(
      (m) => m.GridReveal as unknown as AnyComponent,
    ),
  Enter: () =>
    import("@framekit/kit/remotion/Enter").then((m) => m.Enter as unknown as AnyComponent),
  WipeTransition: () =>
    import("@framekit/kit/remotion/WipeTransition").then(
      (m) => m.WipeTransition as unknown as AnyComponent,
    ),
  SplitCompare: () =>
    import("@framekit/kit/remotion/SplitCompare").then(
      (m) => m.SplitCompare as unknown as AnyComponent,
    ),
  LogoReveal: () =>
    import("@framekit/kit/remotion/LogoReveal").then(
      (m) => m.LogoReveal as unknown as AnyComponent,
    ),
  LowerThird: () =>
    import("@framekit/kit/remotion/LowerThird").then(
      (m) => m.LowerThird as unknown as AnyComponent,
    ),
  ContributionHeatmap: () =>
    import("@framekit/kit/remotion/ContributionHeatmap").then(
      (m) => m.ContributionHeatmap as unknown as AnyComponent,
    ),
  AreaChart: () =>
    import("@framekit/kit/remotion/AreaChart").then((m) => m.AreaChart as unknown as AnyComponent),
  Sparkline: () =>
    import("@framekit/kit/remotion/Sparkline").then((m) => m.Sparkline as unknown as AnyComponent),
  RaceBarChart: () =>
    import("@framekit/kit/remotion/RaceBarChart").then(
      (m) => m.RaceBarChart as unknown as AnyComponent,
    ),
  FunnelChart: () =>
    import("@framekit/kit/remotion/FunnelChart").then(
      (m) => m.FunnelChart as unknown as AnyComponent,
    ),
  Leaderboard: () =>
    import("@framekit/kit/remotion/Leaderboard").then(
      (m) => m.Leaderboard as unknown as AnyComponent,
    ),
  MapPins: () =>
    import("@framekit/kit/remotion/MapPins").then((m) => m.MapPins as unknown as AnyComponent),
  Captions: () =>
    import("@framekit/kit/remotion/Captions").then((m) => m.Captions as unknown as AnyComponent),
  KineticHeadline: () =>
    import("@framekit/kit/remotion/KineticHeadline").then(
      (m) => m.KineticHeadline as unknown as AnyComponent,
    ),
  TickerMarquee: () =>
    import("@framekit/kit/remotion/TickerMarquee").then(
      (m) => m.TickerMarquee as unknown as AnyComponent,
    ),
  AudioWaveform: () =>
    import("@framekit/kit/remotion/AudioWaveform").then(
      (m) => m.AudioWaveform as unknown as AnyComponent,
    ),
  ChatConversation: () =>
    import("@framekit/kit/remotion/ChatConversation").then(
      (m) => m.ChatConversation as unknown as AnyComponent,
    ),
  TerminalTyper: () =>
    import("@framekit/kit/remotion/TerminalTyper").then(
      (m) => m.TerminalTyper as unknown as AnyComponent,
    ),
  NotificationStack: () =>
    import("@framekit/kit/remotion/NotificationStack").then(
      (m) => m.NotificationStack as unknown as AnyComponent,
    ),
  DashboardMockup: () =>
    import("@framekit/kit/remotion/DashboardMockup").then(
      (m) => m.DashboardMockup as unknown as AnyComponent,
    ),
  SocialPostCard: () =>
    import("@framekit/kit/remotion/SocialPostCard").then(
      (m) => m.SocialPostCard as unknown as AnyComponent,
    ),
  CameraZoom: () =>
    import("@framekit/kit/remotion/CameraZoom").then(
      (m) => m.CameraZoom as unknown as AnyComponent,
    ),
  SpotlightMask: () =>
    import("@framekit/kit/remotion/SpotlightMask").then(
      (m) => m.SpotlightMask as unknown as AnyComponent,
    ),
  SegmentedProgress: () =>
    import("@framekit/kit/remotion/SegmentedProgress").then(
      (m) => m.SegmentedProgress as unknown as AnyComponent,
    ),
  GradientBackdrop: () =>
    import("@framekit/kit/remotion/GradientBackdrop").then(
      (m) => m.GradientBackdrop as unknown as AnyComponent,
    ),
  DataNote: () =>
    import("@framekit/kit/remotion/DataNote").then((m) => m.DataNote as unknown as AnyComponent),
};

/** A template as the playground uses it: its component and its length for a set of props. */
export type LoadedTemplate = {
  component: AnyComponent;
  duration: (props: Record<string, unknown>) => number;
};

const asLoaded = (t: unknown) => t as LoadedTemplate;

/** Each template module, keyed by the template slug. */
export const TEMPLATE_LOADERS: Record<string, () => Promise<LoadedTemplate>> = {
  "product-launch": () =>
    import("@framekit/studio/templates/product-launch").then((m) => asLoaded(m.productLaunch)),
  "stats-recap": () =>
    import("@framekit/studio/templates/stats-recap").then((m) => asLoaded(m.statsRecap)),
  changelog: () =>
    import("@framekit/studio/templates/changelog").then((m) => asLoaded(m.changelog)),
  "testimonial-reel": () =>
    import("@framekit/studio/templates/testimonial-reel").then((m) => asLoaded(m.testimonialReel)),
  "year-in-review": () =>
    import("@framekit/studio/templates/year-in-review").then((m) => asLoaded(m.yearInReview)),
  "milestone-celebration": () =>
    import("@framekit/studio/templates/milestone-celebration").then((m) =>
      asLoaded(m.milestoneCelebration),
    ),
  audiogram: () =>
    import("@framekit/studio/templates/audiogram").then((m) => asLoaded(m.audiogram)),
  "speaker-announcement": () =>
    import("@framekit/studio/templates/speaker-announcement").then((m) =>
      asLoaded(m.speakerAnnouncement),
    ),
  "feature-spotlight": () =>
    import("@framekit/studio/templates/feature-spotlight").then((m) =>
      asLoaded(m.featureSpotlight),
    ),
  "ai-product-demo": () =>
    import("@framekit/studio/templates/ai-product-demo").then((m) => asLoaded(m.aiProductDemo)),
  "app-preview": () =>
    import("@framekit/studio/templates/app-preview").then((m) => asLoaded(m.appPreview)),
  "launch-day-kit": () =>
    import("@framekit/studio/templates/launch-day-kit").then((m) => asLoaded(m.launchDayKit)),
};
