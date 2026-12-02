// Realistic props per component, shared by unit tests.
import type { BarChartViewProps } from "../views/BarChartView.js";
import type { ComparisonBarsViewProps } from "../views/ComparisonBarsView.js";
import type { CounterViewProps } from "../views/CounterView.js";
import type { HighlightSweepViewProps } from "../views/HighlightSweepView.js";
import type { KpiCardViewProps } from "../views/KpiCardView.js";
import type { LineChartViewProps } from "../views/LineChartView.js";
import type { ProgressRingViewProps } from "../views/ProgressRingView.js";
import type { QuoteCardViewProps } from "../views/QuoteCardView.js";
import type { TitleCardViewProps } from "../views/TitleCardView.js";
import type { TypewriterViewProps } from "../views/TypewriterView.js";
import type { WordRevealViewProps } from "../views/WordRevealView.js";

export const fixtures = {
  Counter: { from: 0, to: 12840, prefix: "$" } satisfies CounterViewProps,
  BarChart: {
    data: [
      { label: "Jan", value: 120 },
      { label: "Feb", value: 180 },
      { label: "Mar", value: 150 },
      { label: "Apr", value: 240 },
    ],
  } satisfies BarChartViewProps,
  LineChart: {
    labels: ["Q1", "Q2", "Q3", "Q4"],
    series: [
      { name: "Revenue", values: [12, 18, 15, 27] },
      { name: "Costs", values: [8, 9, 11, 10] },
    ],
  } satisfies LineChartViewProps,
  ProgressRing: { value: 72, label: "Goal" } satisfies ProgressRingViewProps,
  KpiCard: {
    label: "MRR",
    value: 48200,
    prefix: "$",
    delta: 12.4,
    deltaLabel: "vs last month",
    sparkline: [3, 4, 3.5, 5, 6, 5.8, 7],
  } satisfies KpiCardViewProps,
  ComparisonBars: {
    items: [
      { label: "Build time (s)", before: 92, after: 31 },
      { label: "Deploys / week", before: 4, after: 19 },
    ],
  } satisfies ComparisonBarsViewProps,
  WordReveal: { text: "Ship your launch video today" } satisfies WordRevealViewProps,
  Typewriter: { text: "pnpm add @framekit/kit" } satisfies TypewriterViewProps,
  HighlightSweep: {
    text: "FrameKit cut our video time in half.",
    highlight: "in half",
  } satisfies HighlightSweepViewProps,
  TitleCard: {
    eyebrow: "Launch week",
    title: "Meet FrameKit 2.0",
    subtitle: "Charts that animate on the web and in video.",
  } satisfies TitleCardViewProps,
  QuoteCard: {
    quote: "We replaced three tools with one component library.",
    name: "Ada Park",
    role: "CTO, Northwind",
  } satisfies QuoteCardViewProps,
};

export type FixtureName = keyof typeof fixtures;
