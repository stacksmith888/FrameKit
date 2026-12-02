"use client";

import { ThemeProvider, type ThemePresetName } from "@framekit/kit/theme";
import * as V from "@framekit/kit/views";
import { DEMO_STAGE, demoBySlug, type AnyTiming, type DemoKit } from "@framekit/studio/demos";
import type { ComponentType } from "react";

/** Wraps a View so it ignores timing props and draws a fixed progress. */
function at<P extends { progress: number }>(View: ComponentType<P>, progress: number) {
  function Fixed(props: Omit<P, "progress"> & AnyTiming) {
    const { durationMs: _a, delayMs: _b, durationInFrames: _c, delayInFrames: _d, ...rest } = props;
    return <View {...(rest as unknown as P)} progress={progress} />;
  }
  return Fixed;
}

function viewKit(p: number): DemoKit {
  return {
    Counter: at(V.CounterView, p),
    BarChart: at(V.BarChartView, p),
    LineChart: at(V.LineChartView, p),
    ProgressRing: at(V.ProgressRingView, p),
    KpiCard: at(V.KpiCardView, p),
    ComparisonBars: at(V.ComparisonBarsView, p),
    WordReveal: at(V.WordRevealView, p),
    Typewriter: at(V.TypewriterView, p),
    HighlightSweep: at(V.HighlightSweepView, p),
    TitleCard: at(V.TitleCardView, p),
    QuoteCard: at(V.QuoteCardView, p),
  };
}

export function ViewStage({
  slug,
  progress,
  theme,
}: {
  slug: string;
  progress: number;
  theme: ThemePresetName;
}) {
  const demo = demoBySlug[slug]!;
  return (
    <div data-testid="view" style={{ width: DEMO_STAGE.width, height: DEMO_STAGE.height }}>
      <ThemeProvider theme={theme} className="flex h-full w-full items-center justify-center">
        {demo.render({ K: viewKit(progress), t: () => ({}) })}
      </ThemeProvider>
    </div>
  );
}
