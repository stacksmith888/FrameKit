export type Tier = "free" | "pro";
export type Category = "Data & charts" | "Text & titles";

export type CatalogEntry = {
  /** URL and registry slug. */
  slug: string;
  /** Exported component name. */
  name: string;
  /** Display name. */
  title: string;
  category: Category;
  tier: Tier;
  /** One-sentence pitch shown on cards and as the page intro. */
  summary: string;
  /** <title> for search, e.g. "Animated bar chart React component". */
  seoTitle: string;
  seoDescription: string;
  /** Optional setup code (data) shown above the component in snippets. */
  setup?: string;
  /** JSX usage; `{TIMING}` becomes the web (ms) or Remotion (frames) timing props. */
  usage: string;
  /** Timing used in snippets. */
  seconds: number;
};

export const CATEGORIES: Category[] = ["Data & charts", "Text & titles"];

export const catalog: CatalogEntry[] = [
  {
    slug: "counter",
    name: "Counter",
    title: "AnimatedCounter",
    category: "Data & charts",
    tier: "free",
    summary:
      "A number that counts up (or down) to its value, with formatting, prefix and suffix and a width that never jumps.",
    seoTitle: "Animated Counter React Component | Remotion counter animation",
    seoDescription:
      "An animated number counter for React that counts up on scroll, and renders the same count-up to MP4 with Remotion. Free and MIT licensed.",
    usage: `<Counter from={0} to={128400} prefix="$" {TIMING} className="text-6xl font-bold" />`,
    seconds: 2,
  },
  {
    slug: "bar-chart",
    name: "BarChart",
    title: "BarChart",
    category: "Data & charts",
    tier: "free",
    summary:
      "Bars that grow in one after another with values counting up. Auto-scaled axis, vertical or horizontal.",
    seoTitle: "Animated Bar Chart React Component | Remotion bar chart",
    seoDescription:
      "An animated bar chart for React: bars grow in on scroll, auto-scaled and themeable. Render the same chart to video with Remotion. Free and MIT licensed.",
    setup: `const data = [
  { label: "Jan", value: 420 },
  { label: "Feb", value: 580 },
  { label: "Mar", value: 510 },
  { label: "Apr", value: 760 },
];`,
    usage: `<BarChart data={data} height={320} {TIMING} />`,
    seconds: 1.4,
  },
  {
    slug: "line-chart",
    name: "LineChart",
    title: "LineChart",
    category: "Data & charts",
    tier: "pro",
    summary:
      "Lines that draw on from left to right, with smooth non-overshooting curves, gradient fills, dots and end labels.",
    seoTitle: "Animated Line Chart React Component | Remotion line chart draw-on",
    seoDescription:
      "A draw-on animated line chart for React with multiple series, smooth curves and gradient area fills. Renders identically to MP4 with Remotion.",
    setup: `const series = [
  { name: "Revenue", values: [42, 48, 46, 61, 72, 88] },
  { name: "Costs", values: [30, 33, 35, 36, 41, 45] },
];`,
    usage: `<LineChart labels={["Jan", "Feb", "Mar", "Apr", "May", "Jun"]} series={series} {TIMING} />`,
    seconds: 1.8,
  },
  {
    slug: "progress-ring",
    name: "ProgressRing",
    title: "ProgressRing / Donut",
    category: "Data & charts",
    tier: "pro",
    summary:
      "A ring that fills to a value with a counting center label, or a donut whose slices sweep in with a legend.",
    seoTitle: "Animated Progress Ring & Donut Chart React | Remotion donut chart",
    seoDescription:
      "Animated circular progress ring and donut chart for React with counting center labels. Same component renders to video with Remotion.",
    usage: `<ProgressRing value={72} label="Quarterly goal" size={200} {TIMING} />`,
    seconds: 1.4,
  },
  {
    slug: "kpi-card",
    name: "KpiCard",
    title: "KpiCard",
    category: "Data & charts",
    tier: "pro",
    summary:
      "A metric card: label, counting value, colored up/down delta and an optional sparkline that draws on.",
    seoTitle: "Animated KPI Card React Component | Remotion stats card",
    seoDescription:
      "Animated KPI / metric card for React dashboards and SaaS stats videos: counting value, up/down delta and sparkline. Works in Remotion too.",
    usage: `<KpiCard
  label="MRR"
  value={48200}
  prefix="$"
  delta={12.4}
  deltaLabel="vs May"
  sparkline={[31, 33, 32, 36, 39, 41, 44, 48]}
  {TIMING}
/>`,
    seconds: 1.6,
  },
  {
    slug: "comparison-bars",
    name: "ComparisonBars",
    title: "ComparisonBars",
    category: "Data & charts",
    tier: "pro",
    summary:
      "Before-vs-after bars per metric with the percent change, for case studies and launch results.",
    seoTitle: "Animated Before and After Comparison Chart React | Remotion",
    seoDescription:
      "Animated before/after comparison bars for React with percent-change badges. Perfect for case studies; renders to MP4 with Remotion.",
    setup: `const items = [
  { label: "Launch video", before: 26, after: 4 },
  { label: "Stats recap", before: 9, after: 1 },
];`,
    usage: `<ComparisonBars items={items} suffix="h" lowerIsBetter {TIMING} />`,
    seconds: 1.8,
  },
  {
    slug: "word-reveal",
    name: "WordReveal",
    title: "WordReveal",
    category: "Text & titles",
    tier: "free",
    summary:
      "Text that rises, fades or un-blurs in word by word (or letter by letter), while screen readers hear the whole sentence.",
    seoTitle: "Word by Word Text Reveal Animation React | Remotion text animation",
    seoDescription:
      "Animate headings word by word or letter by letter in React, with rise, fade and blur effects. The same text animation renders in Remotion. Free.",
    usage: `<WordReveal as="h1" text="Ship your launch video before lunch." {TIMING} className="text-5xl font-bold" />`,
    seconds: 1.2,
  },
  {
    slug: "typewriter",
    name: "Typewriter",
    title: "Typewriter",
    category: "Text & titles",
    tier: "free",
    summary:
      "Types text out with a caret and a natural, seeded keystroke rhythm. The block never reflows while typing.",
    seoTitle: "Typewriter Text Effect React Component | Remotion typewriter",
    seoDescription:
      "A typewriter text effect for React with a caret and human-like typing rhythm, deterministic so it renders frame-perfect in Remotion. Free.",
    usage: `<Typewriter text="npx shadcn add framekit/bar-chart" {TIMING} className="font-mono text-2xl" />`,
    seconds: 2,
  },
  {
    slug: "highlight-sweep",
    name: "HighlightSweep",
    title: "HighlightSweep",
    category: "Text & titles",
    tier: "pro",
    summary:
      "A marker highlight (or underline) that sweeps across key phrases, continuing across line breaks.",
    seoTitle: "Animated Text Highlight React Component | Remotion highlight",
    seoDescription:
      "Sweep an animated marker highlight across key phrases in React text, across line breaks. Same effect in Remotion videos.",
    usage: `<HighlightSweep
  text="FrameKit cut our launch video time in half."
  highlight="in half"
  {TIMING}
/>`,
    seconds: 1,
  },
  {
    slug: "title-card",
    name: "TitleCard",
    title: "TitleCard",
    category: "Text & titles",
    tier: "pro",
    summary:
      "Eyebrow, title words, accent rule and subtitle entering in sequence. Scales from one font size.",
    seoTitle: "Animated Title Card React Component | Remotion title card",
    seoDescription:
      "An animated title card for React pages and Remotion videos: eyebrow, word-by-word title, accent rule and subtitle in sequence.",
    usage: `<TitleCard
  eyebrow="Launch week"
  title="Charts that animate everywhere"
  subtitle="One React component, live on your site and rendered to MP4."
  {TIMING}
/>`,
    seconds: 1.6,
  },
  {
    slug: "quote-card",
    name: "QuoteCard",
    title: "QuoteCard",
    category: "Text & titles",
    tier: "pro",
    summary:
      "A testimonial card: the quote fades in word by word, then the author with avatar or initials.",
    seoTitle: "Animated Testimonial Quote Card React | Remotion testimonial",
    seoDescription:
      "Animated testimonial quote card for React and Remotion: quote reveal, author, role and avatar. Ideal for testimonial reels.",
    usage: `<QuoteCard
  quote="We replaced three tools with one component library."
  name="Ada Park"
  role="CTO, Northwind"
  avatar="/avatars/ada.jpg"
  {TIMING}
/>`,
    seconds: 2.4,
  },
];

export const catalogBySlug = Object.fromEntries(catalog.map((c) => [c.slug, c])) as Record<
  string,
  CatalogEntry
>;

/** Builds the copy-paste snippet for one mode. */
export function snippet(entry: CatalogEntry, mode: "web" | "remotion"): string {
  const timing =
    mode === "web"
      ? `durationMs={${Math.round(entry.seconds * 1000)}}`
      : `durationInFrames={${Math.round(entry.seconds * 30)}}`;
  const usage = entry.usage.replace("{TIMING}", timing);
  const body = usage.includes("\n")
    ? `  return (\n${usage
        .split("\n")
        .map((l) => `    ${l}`)
        .join("\n")}\n  );`
    : `  return ${usage};`;
  const fn = mode === "web" ? "Example" : "ExampleScene";
  return [
    `import { ${entry.name} } from "@framekit/kit/${mode}";`,
    "",
    ...(entry.setup ? [entry.setup, ""] : []),
    `export function ${fn}() {`,
    body,
    "}",
  ].join("\n");
}
