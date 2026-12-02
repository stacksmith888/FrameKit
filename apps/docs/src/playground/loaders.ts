// Generated list of per-item dynamic imports. Each component and template is its own chunk, and
// so is each one's schema, so the playground downloads only the code and the definition of the
// item being viewed (Pro code included: see the gating notes in gating.ts). Bundlers can only
// split explicit import() calls, hence the list.
import type { ComponentName, PropsSpec } from "@framekit/kit/schemas";
import type { ComponentType } from "react";
import type { z } from "zod";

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
};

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
};
