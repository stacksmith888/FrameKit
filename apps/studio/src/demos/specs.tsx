import type { Demo } from "./types";

// Demos are written once against a component set `K` and timing helper `t`, so the very same
// code runs live on the docs site, in the Remotion Player, in Studio and in visual tests.
// Sizes are pixels on a 1280×720 stage.

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

export const demos: Demo[] = [
  {
    slug: "counter",
    component: "Counter",
    durationInFrames: 90,
    render: ({ K, t }) => (
      <div className="flex flex-col items-center gap-4">
        <div className="text-[34px] font-medium text-fk-muted">Monthly recurring revenue</div>
        <K.Counter
          from={0}
          to={128400}
          prefix="$"
          {...t(2, 0.2)}
          className="text-[150px] leading-none font-bold tracking-tight"
        />
      </div>
    ),
  },
  {
    slug: "bar-chart",
    component: "BarChart",
    durationInFrames: 90,
    render: ({ K, t }) => (
      <div className="flex w-[960px] flex-col gap-6">
        <div className="text-[30px] font-semibold">New signups by month</div>
        <K.BarChart
          data={months.map((label, i) => ({ label, value: [420, 580, 510, 760, 890, 1140][i]! }))}
          height={440}
          {...t(2, 0.1)}
          className="text-[22px]"
        />
      </div>
    ),
  },
  {
    slug: "line-chart",
    component: "LineChart",
    durationInFrames: 100,
    render: ({ K, t }) => (
      <div className="flex w-[1040px] flex-col gap-4">
        <div className="text-[30px] font-semibold">Revenue vs. costs ($k)</div>
        <K.LineChart
          labels={["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"]}
          series={[
            { name: "Revenue", values: [42, 48, 46, 61, 72, 70, 88, 104] },
            { name: "Costs", values: [30, 33, 35, 36, 41, 43, 45, 47] },
          ]}
          height={470}
          {...t(2.4, 0.1)}
          className="text-[22px]"
        />
      </div>
    ),
  },
  {
    slug: "progress-ring",
    component: "ProgressRing",
    durationInFrames: 90,
    render: ({ K, t }) => (
      <div className="flex items-center gap-28">
        <K.ProgressRing value={72} label="Quarterly goal" size={300} {...t(1.8, 0.1)} />
        <K.ProgressRing
          segments={[
            { label: "Pro", value: 540 },
            { label: "Team", value: 310 },
            { label: "Personal", value: 220 },
          ]}
          label="customers"
          size={300}
          thickness={44}
          {...t(2, 0.3)}
          className="text-[26px]"
        />
      </div>
    ),
  },
  {
    slug: "kpi-card",
    component: "KpiCard",
    durationInFrames: 100,
    render: ({ K, t }) => (
      <div className="grid grid-cols-3 gap-8 text-[24px]">
        <K.KpiCard
          label="MRR"
          value={48200}
          prefix="$"
          delta={12.4}
          deltaLabel="vs May"
          sparkline={[31, 33, 32, 36, 39, 41, 44, 48]}
          {...t(2, 0)}
        />
        <K.KpiCard
          label="Active users"
          value={18930}
          delta={8.1}
          deltaLabel="vs May"
          sparkline={[12, 13, 15, 14, 16, 17, 18, 19]}
          {...t(2, 0.25)}
        />
        <K.KpiCard
          label="Churn"
          value={2.1}
          decimals={1}
          suffix="%"
          delta={-0.4}
          deltaSuffix=" pts"
          invertDelta
          deltaLabel="vs May"
          sparkline={[3.1, 2.9, 2.8, 2.7, 2.6, 2.4, 2.3, 2.1]}
          {...t(2, 0.5)}
        />
      </div>
    ),
  },
  {
    slug: "comparison-bars",
    component: "ComparisonBars",
    durationInFrames: 100,
    render: ({ K, t }) => (
      <div className="flex w-[880px] flex-col gap-6">
        <div className="text-[30px] font-semibold">Before and after FrameKit</div>
        <K.ComparisonBars
          beforeLabel="Hand-made in After Effects"
          afterLabel="With FrameKit"
          suffix="h"
          lowerIsBetter
          items={[
            { label: "Launch video", before: 26, after: 4 },
            { label: "Monthly stats recap", before: 9, after: 1 },
            { label: "Changelog clip", before: 6, after: 1 },
          ]}
          {...t(2.6, 0.1)}
          className="text-[24px]"
        />
      </div>
    ),
  },
  {
    slug: "word-reveal",
    component: "WordReveal",
    durationInFrames: 75,
    render: ({ K, t }) => (
      <K.WordReveal
        as="h2"
        text="Ship your launch video before lunch."
        {...t(1.6, 0.1)}
        className="m-0 max-w-[1000px] text-center text-[84px] leading-[1.05] font-bold tracking-tight"
      />
    ),
  },
  {
    slug: "typewriter",
    component: "Typewriter",
    durationInFrames: 105,
    render: ({ K, t }) => (
      <div className="w-[1000px] rounded-fk border border-fk-border bg-fk-surface p-10 font-fk-mono text-[40px]">
        <span className="text-fk-muted">$ </span>
        <K.Typewriter as="span" text="npx shadcn add framekit/bar-chart" {...t(2.6, 0.2)} />
      </div>
    ),
  },
  {
    slug: "highlight-sweep",
    component: "HighlightSweep",
    durationInFrames: 75,
    render: ({ K, t }) => (
      <K.HighlightSweep
        text="FrameKit cut our launch video time in half and our edit rounds to zero."
        highlight={["in half", "to zero"]}
        {...t(1.8, 0.2)}
        className="m-0 max-w-[1000px] text-center text-[60px] leading-[1.2] font-semibold tracking-tight"
      />
    ),
  },
  {
    slug: "title-card",
    component: "TitleCard",
    durationInFrames: 90,
    render: ({ K, t }) => (
      <K.TitleCard
        eyebrow="Launch week · Day 1"
        title="Charts that animate everywhere"
        subtitle="One React component, live on your site and rendered to MP4."
        {...t(2.2, 0.1)}
        className="max-w-[1100px] text-[34px]"
      />
    ),
  },
  {
    slug: "quote-card",
    component: "QuoteCard",
    durationInFrames: 120,
    render: ({ K, t }) => (
      <K.QuoteCard
        quote="We replaced three tools with one component library. Our launch video took an afternoon."
        name="Ada Park"
        role="CTO, Northwind"
        {...t(3, 0.1)}
        className="text-[28px]"
      />
    ),
  },
];

export const demoBySlug = Object.fromEntries(demos.map((d) => [d.slug, d])) as Record<string, Demo>;
