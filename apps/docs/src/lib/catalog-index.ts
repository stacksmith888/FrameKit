// The component catalog's index: what lists and the playground need (slug, names, category,
// tier). The copy for the docs pages (pitch, SEO text, usage) is in catalog.ts, so the
// playground, which loads this in the browser, doesn't download it.
import { PAID_PLANS } from "./plans";

export type Tier = "free" | "pro";
/** Which release a component came in: the original 24, or Pack 2 (all free). */
export type Pack = "core" | "pack2";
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
  /** "free", or "pro" when paid plans are on and the component is in the paid tier. */
  tier: Tier;
  pack: Pack;
};

export const PACKS: Array<{ id: Pack; label: string }> = [
  { id: "core", label: "Core" },
  { id: "pack2", label: "Pack 2" },
];

export const CATEGORIES: Category[] = [
  "Data & charts",
  "Text & titles",
  "Product UI mockups",
  "Layout & transitions",
  "Brand",
];

/** Each component with the tier it has when paid plans are on (lib/plans.ts). */
const declared: Array<Omit<CatalogIndexEntry, "pack"> & { pack?: Pack }> = [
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
  // Pack 2: free in every plan.
  {
    slug: "contribution-heatmap",
    name: "ContributionHeatmap",
    title: "ContributionHeatmap",
    category: "Data & charts",
    tier: "free",
    pack: "pack2",
  },
  {
    slug: "area-chart",
    name: "AreaChart",
    title: "AreaChart",
    category: "Data & charts",
    tier: "free",
    pack: "pack2",
  },
  {
    slug: "sparkline",
    name: "Sparkline",
    title: "Sparkline",
    category: "Data & charts",
    tier: "free",
    pack: "pack2",
  },
  {
    slug: "race-bar-chart",
    name: "RaceBarChart",
    title: "RaceBarChart",
    category: "Data & charts",
    tier: "free",
    pack: "pack2",
  },
  {
    slug: "funnel-chart",
    name: "FunnelChart",
    title: "FunnelChart",
    category: "Data & charts",
    tier: "free",
    pack: "pack2",
  },
  {
    slug: "leaderboard",
    name: "Leaderboard",
    title: "Leaderboard",
    category: "Data & charts",
    tier: "free",
    pack: "pack2",
  },
  {
    slug: "map-pins",
    name: "MapPins",
    title: "MapPins",
    category: "Data & charts",
    tier: "free",
    pack: "pack2",
  },
  {
    slug: "captions",
    name: "Captions",
    title: "Captions",
    category: "Text & titles",
    tier: "free",
    pack: "pack2",
  },
  {
    slug: "kinetic-headline",
    name: "KineticHeadline",
    title: "KineticHeadline",
    category: "Text & titles",
    tier: "free",
    pack: "pack2",
  },
  {
    slug: "ticker-marquee",
    name: "TickerMarquee",
    title: "TickerMarquee",
    category: "Text & titles",
    tier: "free",
    pack: "pack2",
  },
  {
    slug: "audio-waveform",
    name: "AudioWaveform",
    title: "AudioWaveform",
    category: "Data & charts",
    tier: "free",
    pack: "pack2",
  },
  {
    slug: "chat-conversation",
    name: "ChatConversation",
    title: "ChatConversation",
    category: "Product UI mockups",
    tier: "free",
    pack: "pack2",
  },
  {
    slug: "terminal-typer",
    name: "TerminalTyper",
    title: "TerminalTyper",
    category: "Product UI mockups",
    tier: "free",
    pack: "pack2",
  },
  {
    slug: "notification-stack",
    name: "NotificationStack",
    title: "NotificationStack",
    category: "Product UI mockups",
    tier: "free",
    pack: "pack2",
  },
  {
    slug: "dashboard-mockup",
    name: "DashboardMockup",
    title: "DashboardMockup",
    category: "Product UI mockups",
    tier: "free",
    pack: "pack2",
  },
  {
    slug: "social-post-card",
    name: "SocialPostCard",
    title: "SocialPostCard",
    category: "Product UI mockups",
    tier: "free",
    pack: "pack2",
  },
  {
    slug: "camera-zoom",
    name: "CameraZoom",
    title: "CameraZoom",
    category: "Layout & transitions",
    tier: "free",
    pack: "pack2",
  },
  {
    slug: "spotlight-mask",
    name: "SpotlightMask",
    title: "SpotlightMask",
    category: "Layout & transitions",
    tier: "free",
    pack: "pack2",
  },
  {
    slug: "segmented-progress",
    name: "SegmentedProgress",
    title: "SegmentedProgress",
    category: "Layout & transitions",
    tier: "free",
  },
  {
    slug: "gradient-backdrop",
    name: "GradientBackdrop",
    title: "GradientBackdrop",
    category: "Layout & transitions",
    tier: "free",
  },
  {
    slug: "data-note",
    name: "DataNote",
    title: "DataNote",
    category: "Text & titles",
    tier: "free",
  },
];

/** Without paid plans, every component is free. */
export const catalogIndex: CatalogIndexEntry[] = declared.map((e) => ({
  ...e,
  pack: e.pack ?? "core",
  tier: PAID_PLANS ? e.tier : "free",
}));

/** How many components are in the paid tier when paid plans are on (tests). */
export const DECLARED_PRO = declared.filter((e) => e.tier === "pro").length;
