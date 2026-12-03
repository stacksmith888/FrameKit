// Realistic props per component, shared by unit tests.
import type { AnimatedCursorViewProps } from "../views/AnimatedCursorView.js";
import type { BrowserFrameViewProps } from "../views/BrowserFrameView.js";
import type { CodeTyperViewProps } from "../views/CodeTyperView.js";
import type { EnterViewProps } from "../views/EnterView.js";
import type { GridRevealViewProps } from "../views/GridRevealView.js";
import type { LogoRevealViewProps } from "../views/LogoRevealView.js";
import type { LowerThirdViewProps } from "../views/LowerThirdView.js";
import type { ContributionHeatmapViewProps } from "../views/ContributionHeatmapView.js";
import type { AreaChartViewProps } from "../views/AreaChartView.js";
import type { SparklineViewProps } from "../views/SparklineView.js";
import type { PhoneFrameViewProps } from "../views/PhoneFrameView.js";
import type { SplitCompareViewProps } from "../views/SplitCompareView.js";
import type { StaggerListViewProps } from "../views/StaggerListView.js";
import type { ToastPopViewProps } from "../views/ToastPopView.js";
import type { TypingInputViewProps } from "../views/TypingInputView.js";
import type { WipeTransitionViewProps } from "../views/WipeTransitionView.js";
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
  BrowserFrame: {
    url: "app.acme.com",
    screenshot: "/dashboard.png",
    screenshotAlt: "Acme dashboard",
    scroll: 0.4,
  } satisfies BrowserFrameViewProps,
  PhoneFrame: {
    screenshot: "/app.png",
    screenshotAlt: "Acme app",
    time: "9:41",
  } satisfies PhoneFrameViewProps,
  TypingInput: {
    label: "Work email",
    placeholder: "you@company.com",
    text: "ada@northwind.io",
    icon: "mail",
    buttonLabel: "Join",
  } satisfies TypingInputViewProps,
  AnimatedCursor: {
    waypoints: [
      { x: 10, y: 20 },
      { x: 60, y: 40, click: true },
      { x: 80, y: 70 },
    ],
  } satisfies AnimatedCursorViewProps,
  ToastPop: {
    title: "Deploy finished",
    description: "Production is live.",
    variant: "success",
    showTimer: true,
  } satisfies ToastPopViewProps,
  CodeTyper: {
    filename: "sum.ts",
    language: "ts",
    code: "// add numbers\nexport const sum = (a: number, b: number) => a + b;",
  } satisfies CodeTyperViewProps,
  StaggerList: {
    items: ["Fast", "Typed", "Deterministic"],
    marker: "check",
  } satisfies StaggerListViewProps,
  GridReveal: {
    items: ["A", "B", "C", "D", "E", "F"],
    columns: 3,
    pattern: "random",
    seed: 7,
  } satisfies GridRevealViewProps,
  Enter: { effect: "zoom", children: "Hello" } satisfies EnterViewProps,
  WipeTransition: {
    from: "Old screen",
    to: "New screen",
    direction: "right",
  } satisfies WipeTransitionViewProps,
  SplitCompare: { before: "Old UI", after: "New UI" } satisfies SplitCompareViewProps,
  LogoReveal: {
    logo: "/logo.svg",
    name: "Acme",
    tagline: "Ship faster",
  } satisfies LogoRevealViewProps,
  LowerThird: { name: "Ada Park", role: "CTO, Northwind" } satisfies LowerThirdViewProps,
  ContributionHeatmap: {
    // Four weeks from Thursday 2026-01-01.
    startDate: "2026-01-01",
    values: [3, 0, 0, 0, 5, 8, 2, 1, 0, 12, 4, 0, 0, 0, 6, 9, 3, 7, 1, 0, 0, 2, 4, 6, 8, 10, 0, 0],
    unit: "commits",
  } satisfies ContributionHeatmapViewProps,
  AreaChart: {
    labels: ["Q1", "Q2", "Q3", "Q4"],
    series: [
      { name: "Pro", values: [12, 18, 15, 27] },
      { name: "Team", values: [4, 6, 9, 12] },
    ],
  } satisfies AreaChartViewProps,
  Sparkline: { values: [3, 5, 4, 8, 12, 11, 16] } satisfies SparklineViewProps,
};

export type FixtureName = keyof typeof fixtures;
