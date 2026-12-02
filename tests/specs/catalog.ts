// Component slugs and tiers under test. Keep in sync with apps/docs/src/lib/catalog.ts
// (the components spec fails if the gallery lists a component that is missing here).
export const COMPONENTS: Array<{ slug: string; tier: "free" | "pro" }> = [
  { slug: "counter", tier: "free" },
  { slug: "bar-chart", tier: "free" },
  { slug: "line-chart", tier: "pro" },
  { slug: "progress-ring", tier: "pro" },
  { slug: "kpi-card", tier: "pro" },
  { slug: "comparison-bars", tier: "pro" },
  { slug: "word-reveal", tier: "free" },
  { slug: "typewriter", tier: "free" },
  { slug: "highlight-sweep", tier: "pro" },
  { slug: "title-card", tier: "pro" },
  { slug: "quote-card", tier: "pro" },
];
