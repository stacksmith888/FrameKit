// The component catalog's index: what lists and the playground need (slug, names, category,
// tier). The copy for the docs pages (pitch, SEO text, usage) is in catalog.ts, so the
// playground, which loads this in the browser, doesn't download it.
export type Tier = "free" | "pro";
export type Category =
  "Data & charts" | "Text & titles" | "Product UI mockups" | "Layout & transitions" | "Brand";

export type CatalogIndexEntry = {
  /** URL and registry slug. */
  slug: string;
  /** Exported component name. */
  name: string;
  /** Display name. */
  title: string;
  category: Category;
  tier: Tier;
};

export const CATEGORIES: Category[] = [
  "Data & charts",
  "Text & titles",
  "Product UI mockups",
  "Layout & transitions",
  "Brand",
];

export const catalogIndex: CatalogIndexEntry[] = [
  {
    slug: "counter",
    name: "Counter",
    title: "AnimatedCounter",
    category: "Data & charts",
    tier: "free",
  },
  {
    slug: "bar-chart",
    name: "BarChart",
    title: "BarChart",
    category: "Data & charts",
    tier: "free",
  },
  {
    slug: "line-chart",
    name: "LineChart",
    title: "LineChart",
    category: "Data & charts",
    tier: "pro",
  },
  {
    slug: "progress-ring",
    name: "ProgressRing",
    title: "ProgressRing / Donut",
    category: "Data & charts",
    tier: "pro",
  },
  {
    slug: "kpi-card",
    name: "KpiCard",
    title: "KpiCard",
    category: "Data & charts",
    tier: "pro",
  },
  {
    slug: "comparison-bars",
    name: "ComparisonBars",
    title: "ComparisonBars",
    category: "Data & charts",
    tier: "pro",
  },
  {
    slug: "word-reveal",
    name: "WordReveal",
    title: "WordReveal",
    category: "Text & titles",
    tier: "free",
  },
  {
    slug: "typewriter",
    name: "Typewriter",
    title: "Typewriter",
    category: "Text & titles",
    tier: "free",
  },
  {
    slug: "highlight-sweep",
    name: "HighlightSweep",
    title: "HighlightSweep",
    category: "Text & titles",
    tier: "pro",
  },
  {
    slug: "title-card",
    name: "TitleCard",
    title: "TitleCard",
    category: "Text & titles",
    tier: "pro",
  },
  {
    slug: "quote-card",
    name: "QuoteCard",
    title: "QuoteCard",
    category: "Text & titles",
    tier: "pro",
  },
  {
    slug: "browser-frame",
    name: "BrowserFrame",
    title: "BrowserFrame",
    category: "Product UI mockups",
    tier: "free",
  },
  {
    slug: "phone-frame",
    name: "PhoneFrame",
    title: "PhoneFrame",
    category: "Product UI mockups",
    tier: "pro",
  },
  {
    slug: "typing-input",
    name: "TypingInput",
    title: "TypingInput",
    category: "Product UI mockups",
    tier: "pro",
  },
  {
    slug: "animated-cursor",
    name: "AnimatedCursor",
    title: "AnimatedCursor",
    category: "Product UI mockups",
    tier: "pro",
  },
  {
    slug: "toast-pop",
    name: "ToastPop",
    title: "ToastPop",
    category: "Product UI mockups",
    tier: "pro",
  },
  {
    slug: "code-typer",
    name: "CodeTyper",
    title: "CodeTyper",
    category: "Product UI mockups",
    tier: "pro",
  },
  {
    slug: "stagger-list",
    name: "StaggerList",
    title: "StaggerList",
    category: "Layout & transitions",
    tier: "free",
  },
  {
    slug: "grid-reveal",
    name: "GridReveal",
    title: "GridReveal",
    category: "Layout & transitions",
    tier: "pro",
  },
  {
    slug: "enter",
    name: "Enter",
    title: "Enter",
    category: "Layout & transitions",
    tier: "pro",
  },
  {
    slug: "wipe-transition",
    name: "WipeTransition",
    title: "WipeTransition",
    category: "Layout & transitions",
    tier: "pro",
  },
  {
    slug: "split-compare",
    name: "SplitCompare",
    title: "SplitCompare",
    category: "Layout & transitions",
    tier: "pro",
  },
  {
    slug: "logo-reveal",
    name: "LogoReveal",
    title: "LogoReveal",
    category: "Brand",
    tier: "pro",
  },
  {
    slug: "lower-third",
    name: "LowerThird",
    title: "LowerThird",
    category: "Brand",
    tier: "pro",
  },
];
