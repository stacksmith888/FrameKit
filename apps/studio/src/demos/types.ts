import type {
  BarChartViewProps,
  ComparisonBarsViewProps,
  CounterViewProps,
  HighlightSweepViewProps,
  KpiCardViewProps,
  LineChartViewProps,
  ProgressRingViewProps,
  QuoteCardViewProps,
  TitleCardViewProps,
  TypewriterViewProps,
  WordRevealViewProps,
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
};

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
