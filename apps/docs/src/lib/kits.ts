import type { DemoKit } from "@framekit/studio/demos";
import * as W from "@framekit/kit/web";

/** Web adapters as a demo kit: the docs run every demo live with these. */
export const webKit: DemoKit = {
  Counter: W.Counter,
  BarChart: W.BarChart,
  LineChart: W.LineChart,
  ProgressRing: W.ProgressRing,
  KpiCard: W.KpiCard,
  ComparisonBars: W.ComparisonBars,
  WordReveal: W.WordReveal,
  Typewriter: W.Typewriter,
  HighlightSweep: W.HighlightSweep,
  TitleCard: W.TitleCard,
  QuoteCard: W.QuoteCard,
};
