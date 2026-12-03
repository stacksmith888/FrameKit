import { sampleSpeechEnvelope } from "@framekit/kit/schemas/audioWaveform.schema";
import { SAMPLE_TRANSCRIPT } from "@framekit/kit/schemas/captions.schema";
import { sampleDailyCounts } from "@framekit/kit/schemas/contributionHeatmap.schema";
import { MockCard, MockDashboard, MockFeed } from "./mocks";
import type { Demo } from "./types";

// Demos are written once against a component set `K` and timing helper `t`, so the very same
// code runs live on the docs site, in the Remotion Player, in Studio and in visual tests.
// Sizes are pixels on a 1280×720 stage.

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
const SPEECH = sampleSpeechEnvelope(8);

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
  {
    slug: "browser-frame",
    component: "BrowserFrame",
    durationInFrames: 90,
    render: ({ K, t }) => (
      <K.BrowserFrame
        url="app.acme.com/overview"
        {...t(1.4, 0.1)}
        className="w-[960px] text-[18px]"
      >
        <MockDashboard />
      </K.BrowserFrame>
    ),
  },
  {
    slug: "phone-frame",
    component: "PhoneFrame",
    durationInFrames: 90,
    render: ({ K, t }) => (
      <div className="flex items-center gap-20">
        <K.PhoneFrame width={290} {...t(1.4, 0.1)}>
          <MockFeed />
        </K.PhoneFrame>
        <div className="flex w-[480px] flex-col gap-3">
          <div className="text-[22px] font-semibold text-fk-primary">Mobile app</div>
          <div className="text-[52px] leading-tight font-bold tracking-tight">
            Your revenue, in your pocket.
          </div>
        </div>
      </div>
    ),
  },
  {
    slug: "typing-input",
    component: "TypingInput",
    durationInFrames: 105,
    render: ({ K, t }) => (
      <div className="flex w-[820px] flex-col gap-8">
        <div className="text-[44px] font-bold tracking-tight">Get early access</div>
        <K.TypingInput
          label="Work email"
          placeholder="you@company.com"
          text="ada@northwind.io"
          icon="mail"
          buttonLabel="Join waitlist"
          {...t(3, 0.1)}
          className="text-[30px]"
        />
      </div>
    ),
  },
  {
    slug: "animated-cursor",
    component: "AnimatedCursor",
    durationInFrames: 120,
    render: ({ K, t }) => (
      <K.BrowserFrame url="app.acme.com/overview" {...t(0.6)} className="w-[960px] text-[18px]">
        <MockDashboard />
        <K.AnimatedCursor
          waypoints={[
            { x: 58, y: 88 },
            { x: 12, y: 30, click: true, pause: 0.4 },
            { x: 90, y: 8.5, click: true },
          ]}
          size={34}
          {...t(3.2, 0.5)}
        />
      </K.BrowserFrame>
    ),
  },
  {
    slug: "toast-pop",
    component: "ToastPop",
    durationInFrames: 90,
    render: ({ K, t }) => (
      <div className="flex w-[560px] flex-col gap-6 text-[24px]">
        <K.ToastPop
          title="Deploy finished"
          description="framekit.dev is live on production."
          showTimer
          {...t(2.4, 0.1)}
        />
        <K.ToastPop
          variant="info"
          title="3 new signups"
          description="Northwind, Globex and Initech joined."
          {...t(2.4, 0.5)}
        />
        <K.ToastPop
          variant="warning"
          title="Usage at 92%"
          description="Upgrade to keep rendering this month."
          {...t(2.4, 0.9)}
        />
      </div>
    ),
  },
  {
    slug: "code-typer",
    component: "CodeTyper",
    durationInFrames: 150,
    render: ({ K, t }) => (
      <K.CodeTyper
        filename="Launch.tsx"
        language="tsx"
        code={`import { BarChart } from "@framekit/kit/remotion";

// Same component, rendered frame by frame.
export const Launch = () => (
  <BarChart data={signups} durationInFrames={60} />
);`}
        {...t(4.4, 0.1)}
        className="w-[980px] text-[26px]"
      />
    ),
  },
  {
    slug: "stagger-list",
    component: "StaggerList",
    durationInFrames: 90,
    render: ({ K, t }) => (
      <div className="flex w-[760px] flex-col gap-8">
        <div className="text-[44px] font-bold tracking-tight">What&apos;s in the box</div>
        <K.StaggerList
          marker="check"
          items={[
            "24 animated components",
            "Live on the web, rendered to MP4",
            "5 theme presets with CSS variables",
            "4 ready-made video templates",
          ]}
          gap="0.7em"
          {...t(1.8, 0.2)}
          className="text-[32px]"
        />
      </div>
    ),
  },
  {
    slug: "grid-reveal",
    component: "GridReveal",
    durationInFrames: 90,
    render: ({ K, t }) => (
      <K.GridReveal
        columns={4}
        pattern="diagonal"
        items={["Charts", "Counters", "Text", "Mockups", "Cursor", "Code", "Layout", "Brand"].map(
          (l, i) => (
            <div
              key={l}
              className="flex h-[200px] flex-col justify-end rounded-fk border border-fk-border bg-fk-surface p-6"
            >
              <span
                className="mb-auto h-12 w-12 rounded-xl"
                style={{ background: `var(--fk-chart-${(i % 5) + 1})` }}
              />
              <span className="text-[28px] font-semibold">{l}</span>
            </div>
          ),
        )}
        gap="24px"
        {...t(1.8, 0.1)}
        className="w-[1100px]"
      />
    ),
  },
  {
    slug: "enter",
    component: "Enter",
    durationInFrames: 75,
    render: ({ K, t }) => (
      <div className="grid grid-cols-4 gap-6 text-[26px] font-semibold">
        {(["rise", "zoom", "blur", "slide-left"] as const).map((effect, i) => (
          <K.Enter key={effect} effect={effect} {...t(0.9, 0.15 + i * 0.25)}>
            <div className="flex h-[220px] w-[240px] flex-col items-center justify-center gap-3 rounded-fk border border-fk-border bg-fk-surface">
              <span
                className="h-14 w-14 rounded-full"
                style={{ background: `var(--fk-chart-${i + 1})` }}
              />
              {effect}
            </div>
          </K.Enter>
        ))}
      </div>
    ),
  },
  {
    slug: "wipe-transition",
    component: "WipeTransition",
    durationInFrames: 75,
    render: ({ K, t }) => (
      <K.WipeTransition
        from={<MockCard variant="old" />}
        to={<MockCard variant="new" />}
        direction="right"
        {...t(1.4, 0.4)}
        className="h-[520px] w-[1000px] rounded-fk border border-fk-border"
      />
    ),
  },
  {
    slug: "split-compare",
    component: "SplitCompare",
    durationInFrames: 120,
    render: ({ K, t }) => (
      <K.SplitCompare
        before={<MockCard variant="old" />}
        after={<MockCard variant="new" />}
        {...t(3.6, 0.2)}
        className="h-[520px] w-[1000px] rounded-fk border border-fk-border text-[22px]"
      />
    ),
  },
  {
    slug: "logo-reveal",
    component: "LogoReveal",
    durationInFrames: 75,
    render: ({ K, t }) => (
      <K.LogoReveal
        name="FrameKit"
        tagline="Animate once. Ship everywhere."
        {...t(2, 0.1)}
        className="text-[40px]"
      >
        <svg viewBox="0 0 48 48" className="h-[3.5em] w-[3.5em]">
          <rect width="48" height="48" rx="12" fill="var(--fk-primary)" />
          <path
            d="M15 34V14h18M15 24h13"
            stroke="var(--fk-primary-foreground)"
            strokeWidth="5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </K.LogoReveal>
    ),
  },
  {
    slug: "lower-third",
    component: "LowerThird",
    durationInFrames: 75,
    render: ({ K, t }) => (
      <div className="relative h-full w-full bg-[linear-gradient(135deg,var(--fk-surface),var(--fk-background))]">
        <K.LowerThird
          name="Ada Park"
          role="CTO, Northwind"
          {...t(1.4, 0.2)}
          className="absolute bottom-[90px] left-[90px] text-[30px]"
        />
      </div>
    ),
  },
  {
    slug: "contribution-heatmap",
    component: "ContributionHeatmap",
    durationInFrames: 105,
    render: ({ K, t }) => (
      <K.ContributionHeatmap
        startDate="2026-01-01"
        values={sampleDailyCounts()}
        unit="commits"
        period="in 2026"
        {...t(2.6, 0.1)}
        className="text-[17px]"
      />
    ),
  },
  {
    slug: "area-chart",
    component: "AreaChart",
    durationInFrames: 100,
    render: ({ K, t }) => (
      <div className="flex w-[1040px] flex-col gap-4">
        <div className="text-[30px] font-semibold">Active workspaces by plan</div>
        <K.AreaChart
          labels={[
            "Jan",
            "Feb",
            "Mar",
            "Apr",
            "May",
            "Jun",
            "Jul",
            "Aug",
            "Sep",
            "Oct",
            "Nov",
            "Dec",
          ]}
          series={[
            {
              name: "Free",
              values: [820, 910, 960, 1100, 1180, 1240, 1310, 1390, 1500, 1580, 1660, 1750],
            },
            { name: "Pro", values: [210, 240, 290, 330, 380, 450, 500, 570, 640, 700, 790, 860] },
            { name: "Team", values: [40, 55, 70, 90, 120, 150, 170, 210, 240, 290, 330, 380] },
          ]}
          height={470}
          {...t(2.4, 0.1)}
          className="text-[22px]"
        />
      </div>
    ),
  },
  {
    slug: "sparkline",
    component: "Sparkline",
    durationInFrames: 75,
    render: ({ K, t }) => (
      <div className="grid w-[1000px] grid-cols-2 gap-6 text-[26px]">
        {[
          {
            label: "Weekly signups",
            value: "1,284",
            values: [31, 34, 33, 38, 41, 39, 45, 48, 47, 53, 58, 64],
          },
          {
            label: "p95 latency",
            value: "182 ms",
            values: [260, 248, 251, 230, 236, 214, 205, 199, 201, 190, 186, 182],
            invert: true,
          },
          {
            label: "Churn",
            value: "2.1%",
            values: [2.4, 2.6, 2.5, 2.7, 2.6, 2.9, 3.1, 2.8, 2.9, 3.2, 3.3, 3.4],
            invert: true,
          },
          {
            label: "Open issues",
            value: "47",
            values: [52, 49, 50, 47, 48, 46, 47, 45, 48, 47, 46, 47],
            invert: true,
          },
        ].map((m, i) => (
          <div
            key={m.label}
            className="flex items-center justify-between gap-6 rounded-fk border border-fk-border bg-fk-surface p-[1.1em]"
          >
            <div className="flex flex-col gap-1">
              <div className="text-[0.75em] font-medium text-fk-muted">{m.label}</div>
              <div className="text-[1.5em] leading-none font-bold tracking-tight">{m.value}</div>
            </div>
            <K.Sparkline
              values={m.values}
              trendColor
              invert={m.invert}
              width="9em"
              height="3em"
              {...t(1.4, 0.1 + i * 0.15)}
            />
          </div>
        ))}
      </div>
    ),
  },
  {
    slug: "race-bar-chart",
    component: "RaceBarChart",
    durationInFrames: 210,
    render: ({ K, t }) => (
      <div className="flex w-[1040px] flex-col gap-5">
        <div className="text-[30px] font-semibold">Share of new projects by language</div>
        <K.RaceBarChart
          periods={["2019", "2020", "2021", "2022", "2023", "2024", "2025", "2026"]}
          series={[
            { name: "TypeScript", values: [21, 25, 30, 34, 38, 41, 44, 47] },
            { name: "Python", values: [41, 44, 47, 48, 49, 51, 52, 54] },
            { name: "Rust", values: [3, 5, 7, 9, 12, 14, 17, 21] },
            { name: "Go", values: [8, 9, 10, 12, 13, 14, 14, 15] },
            { name: "Java", values: [41, 40, 37, 34, 31, 30, 29, 28] },
            { name: "PHP", values: [26, 24, 21, 19, 18, 17, 15, 14] },
          ]}
          top={6}
          suffix="%"
          {...t(6, 0.2)}
          className="text-[24px]"
        />
      </div>
    ),
  },
  {
    slug: "funnel-chart",
    component: "FunnelChart",
    durationInFrames: 90,
    render: ({ K, t }) => (
      <div className="flex w-[960px] flex-col gap-6">
        <div className="text-[30px] font-semibold">From visit to paying customer</div>
        <K.FunnelChart
          stages={[
            { label: "Site visits", value: 48200 },
            { label: "Signups", value: 6240 },
            { label: "Activated", value: 3910 },
            { label: "Trials", value: 1480 },
            { label: "Paying", value: 612 },
          ]}
          multicolor
          {...t(2.2, 0.1)}
          className="text-[26px]"
        />
      </div>
    ),
  },
  {
    slug: "leaderboard",
    component: "Leaderboard",
    durationInFrames: 75,
    render: ({ K, t }) => (
      <div className="flex w-[760px] flex-col gap-6">
        <div className="text-[30px] font-semibold">Top contributors this month</div>
        <K.Leaderboard
          entries={[
            { name: "Ada Park", detail: "Berlin", value: 1284, previousRank: 2 },
            { name: "Leo Brandt", detail: "Lisbon", value: 1190, previousRank: 1 },
            { name: "Mira Osei", detail: "Accra", value: 1045, previousRank: 5 },
            { name: "Sam Ito", detail: "Osaka", value: 980, previousRank: 3 },
            { name: "Noor Haddad", detail: "Amman", value: 902, previousRank: 4 },
          ]}
          highlight="Mira Osei"
          suffix=" pts"
          {...t(2, 0.1)}
          className="text-[26px]"
        />
      </div>
    ),
  },
  {
    slug: "map-pins",
    component: "MapPins",
    durationInFrames: 120,
    render: ({ K, t }) => (
      <K.MapPins
        pins={[
          { label: "San Francisco", lon: -122.42, lat: 37.77, detail: "HQ" },
          { label: "New York", lon: -74.01, lat: 40.71, detail: "412 customers" },
          { label: "São Paulo", lon: -46.63, lat: -23.55, detail: "128 customers" },
          { label: "London", lon: -0.13, lat: 51.51, detail: "356 customers" },
          { label: "Lagos", lon: 3.38, lat: 6.52, detail: "74 customers" },
          { label: "Bangalore", lon: 77.59, lat: 12.97, detail: "203 customers" },
          { label: "Tokyo", lon: 139.69, lat: 35.69, detail: "167 customers" },
          { label: "Sydney", lon: 151.21, lat: -33.87, detail: "98 customers" },
        ]}
        routes={[
          { from: 0, to: 1 },
          { from: 0, to: 3 },
          { from: 0, to: 6 },
        ]}
        {...t(3, 0.1)}
        className="w-[1160px] text-[18px]"
      />
    ),
  },
  {
    slug: "captions",
    component: "Captions",
    durationInFrames: 200,
    render: ({ K, t }) => (
      <div className="flex w-[1100px] flex-col items-center gap-8">
        <div className="text-[22px] font-semibold tracking-[0.12em] text-fk-muted uppercase">
          Release notes · v4.0
        </div>
        <K.Captions words={SAMPLE_TRANSCRIPT} {...t(6, 0)} className="text-[60px]" />
      </div>
    ),
  },
  {
    slug: "kinetic-headline",
    component: "KineticHeadline",
    durationInFrames: 75,
    render: ({ K, t }) => (
      <K.KineticHeadline
        text={"Ship videos\nas fast as code"}
        emphasis={["fast"]}
        {...t(1.8, 0.2)}
        className="text-center text-[112px]"
      />
    ),
  },
  {
    slug: "ticker-marquee",
    component: "TickerMarquee",
    durationInFrames: 240,
    render: ({ K, t }) => (
      <div className="w-[1180px]">
        <K.TickerMarquee
          label="Live"
          items={[
            { text: "Signups today", value: "1,284", change: 12.4 },
            { text: "Active teams", value: "8,930", change: 3.1 },
            { text: "Churn", value: "1.8%", change: -0.4 },
            { text: "p95 latency", value: "182 ms", change: -6.2 },
            { text: "MRR", value: "$128.4k", change: 4.7 },
          ]}
          {...t(8, 0)}
          className="text-[30px]"
        />
      </div>
    ),
  },
  {
    slug: "audio-waveform",
    component: "AudioWaveform",
    durationInFrames: 240,
    render: ({ K, t }) => (
      <div className="flex w-[1000px] flex-col items-center gap-14">
        <K.AudioWaveform samples={SPEECH} bars={56} {...t(8, 0)} height="220px" />
        <K.AudioWaveform
          samples={SPEECH}
          mode="track"
          bars={90}
          shape="bars"
          {...t(8, 0)}
          height="70px"
        />
      </div>
    ),
  },
  {
    slug: "chat-conversation",
    component: "ChatConversation",
    durationInFrames: 240,
    render: ({ K, t }) => (
      <K.ChatConversation
        title="Acme Assistant"
        subtitle="Answers from your workspace"
        messages={[
          { role: "user", text: "Which plans grew fastest last quarter?" },
          {
            role: "assistant",
            text: "Team grew fastest: +38% in seats, mostly from accounts that started on Pro in January.",
          },
          { role: "user", text: "Draft a note for the sales team." },
          {
            role: "assistant",
            text: "Done. I shared “Q3 Team growth” in #sales with the chart and three accounts to call first.",
          },
        ]}
        height="440px"
        {...t(7, 0.1)}
        className="w-[760px] text-[24px]"
      />
    ),
  },
  {
    slug: "terminal-typer",
    component: "TerminalTyper",
    durationInFrames: 165,
    render: ({ K, t }) => (
      <K.TerminalTyper
        title="~/acme"
        steps={[
          {
            command: "npx acme init",
            output: ["✓ Found a Next.js app", "✓ Wrote acme.config.ts", "✓ Added 3 scripts"],
          },
          {
            command: "npm run acme:deploy",
            output: ["Building…", "✓ Deployed to acme.app/demo in 4.2s"],
          },
        ]}
        height="330px"
        {...t(5, 0.1)}
        className="w-[880px] text-[24px]"
      />
    ),
  },
  {
    slug: "notification-stack",
    component: "NotificationStack",
    durationInFrames: 135,
    render: ({ K, t }) => (
      <K.NotificationStack
        notifications={[
          {
            app: "Billing",
            title: "New subscription",
            body: "Northwind upgraded to Team",
            time: "now",
            icon: "$",
          },
          {
            app: "Deploys",
            title: "Production is live",
            body: "v4.2 shipped in 3m 12s",
            time: "now",
            icon: "▲",
          },
          {
            app: "Support",
            title: "Ticket resolved",
            body: "“Export to CSV” answered in 4 min",
            time: "now",
            icon: "✓",
          },
          {
            app: "Growth",
            title: "Signups +32% today",
            body: "Best day this quarter",
            time: "now",
            icon: "↗",
          },
        ]}
        {...t(4, 0.1)}
        className="w-[620px] text-[24px]"
      />
    ),
  },
  {
    slug: "dashboard-mockup",
    component: "DashboardMockup",
    durationInFrames: 90,
    render: ({ K, t }) => (
      <K.DashboardMockup
        title="Acme"
        nav={["Overview", "Revenue", "Customers", "Reports", "Settings"]}
        metrics={[
          { label: "MRR", value: "$128.4k", change: 4.7 },
          { label: "Active teams", value: "8,930", change: 3.1 },
          { label: "Churn", value: "1.8%", change: -0.4 },
        ]}
        panelTitles={["Revenue by month", "Signups"]}
        panels={[
          <K.BarChart
            key="bars"
            data={months.map((label, i) => ({ label, value: [42, 51, 58, 66, 74, 88][i]! }))}
            height="100%"
            {...t(1.4, 1)}
            className="text-[14px]"
          />,
          <K.LineChart
            key="line"
            series={[{ name: "Signups", values: [120, 180, 160, 240, 310, 380] }]}
            labels={months}
            height="100%"
            {...t(1.6, 1.1)}
            className="text-[14px]"
          />,
        ]}
        {...t(2.4, 0.1)}
        className="w-[1140px] text-[18px]"
      />
    ),
  },
  {
    slug: "social-post-card",
    component: "SocialPostCard",
    durationInFrames: 100,
    render: ({ K, t }) => (
      <K.SocialPostCard
        author="Mira Osei"
        handle="@mira"
        verified
        time="2h"
        text="We moved our weekly report to @acme and it now writes itself. Two hours back every Monday. #buildinpublic acme.dev/reports"
        replies={48}
        reposts={212}
        likes={1843}
        {...t(3, 0.1)}
        className="w-[680px] text-[26px]"
      />
    ),
  },
  {
    slug: "camera-zoom",
    component: "CameraZoom",
    durationInFrames: 165,
    render: ({ K, t }) => (
      <K.CameraZoom
        regions={[
          { x: 0.175, y: 0.085, width: 0.28, height: 0.17, label: "MRR" },
          { x: 0.55, y: 0.3, width: 0.44, height: 0.66, label: "Growth" },
        ]}
        {...t(5.2, 0.1)}
        className="w-[1040px] rounded-[18px] border border-fk-border"
      >
        <MockDashboard />
      </K.CameraZoom>
    ),
  },
  {
    slug: "spotlight-mask",
    component: "SpotlightMask",
    durationInFrames: 150,
    render: ({ K, t }) => (
      <K.SpotlightMask
        spots={[
          { x: 0.18, y: 0.09, width: 0.27, height: 0.15, label: "Live revenue" },
          { x: 0.18, y: 0.26, width: 0.8, height: 0.7, label: "Growth, month by month" },
        ]}
        {...t(4.5, 0.1)}
        className="w-[1040px] rounded-[18px] border border-fk-border text-[22px]"
      >
        <MockDashboard />
      </K.SpotlightMask>
    ),
  },
  {
    slug: "segmented-progress",
    component: "SegmentedProgress",
    durationInFrames: 210,
    render: ({ K, t }) => (
      <div className="flex w-[900px] flex-col gap-12">
        <K.SegmentedProgress segments={5} thickness={10} gap={14} {...t(6, 0.3)} />
        <div className="flex flex-col gap-3">
          <div className="text-[28px] font-semibold tracking-[0.12em] text-fk-primary uppercase">
            Five tips
          </div>
          <div className="text-[56px] leading-tight font-bold tracking-tight">
            Faster code reviews, one tip at a time
          </div>
        </div>
      </div>
    ),
  },
  {
    slug: "gradient-backdrop",
    component: "GradientBackdrop",
    durationInFrames: 300,
    render: ({ K, t }) => (
      <K.GradientBackdrop
        colors={["primary", "accent", "chart-3"]}
        intensity={0.7}
        {...t(10)}
        className="flex h-[560px] w-[1000px] flex-col items-center justify-center gap-4 rounded-[28px] border border-fk-border"
      >
        <div className="text-[72px] font-bold tracking-tight">Launch week</div>
        <div className="text-[30px] text-fk-muted">Five days, five new features</div>
      </K.GradientBackdrop>
    ),
  },
  {
    slug: "data-note",
    component: "DataNote",
    durationInFrames: 90,
    render: ({ K, t }) => (
      <div className="flex w-[960px] flex-col gap-6">
        <div className="flex items-center justify-between gap-6">
          <div className="text-[30px] font-semibold">New signups by month</div>
          <K.DataNote
            text="Sample data · fictional company"
            {...t(0.6, 0.2)}
            className="text-[22px]"
          />
        </div>
        <K.BarChart
          data={months.map((label, i) => ({ label, value: [420, 580, 510, 760, 890, 1140][i]! }))}
          height={380}
          {...t(1.4, 0.4)}
          className="text-[22px]"
        />
      </div>
    ),
  },
];

export const demoBySlug = Object.fromEntries(demos.map((d) => [d.slug, d])) as Record<string, Demo>;
