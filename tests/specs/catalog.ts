// Component slugs and tiers under test. Keep in sync with apps/docs/src/lib/catalog.ts
// (the components spec fails if the gallery lists a component that is missing here).

/** The build under test has paid plans (NEXT_PUBLIC_PAID_PLANS=on; apps/docs src/lib/plans.ts). */
export const PAID_PLANS = process.env.NEXT_PUBLIC_PAID_PLANS === "on";

/** Each component with its tier when paid plans are on. */
const DECLARED: Array<{ slug: string; tier: "free" | "pro"; pack?: "pack2" }> = [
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
  { slug: "browser-frame", tier: "free" },
  { slug: "phone-frame", tier: "pro" },
  { slug: "typing-input", tier: "pro" },
  { slug: "animated-cursor", tier: "pro" },
  { slug: "toast-pop", tier: "pro" },
  { slug: "code-typer", tier: "pro" },
  { slug: "stagger-list", tier: "free" },
  { slug: "grid-reveal", tier: "pro" },
  { slug: "enter", tier: "pro" },
  { slug: "wipe-transition", tier: "pro" },
  { slug: "split-compare", tier: "pro" },
  { slug: "logo-reveal", tier: "pro" },
  { slug: "lower-third", tier: "pro" },
  // Pack 2 (free in every plan).
  { slug: "contribution-heatmap", tier: "free", pack: "pack2" },
  { slug: "area-chart", tier: "free", pack: "pack2" },
  { slug: "sparkline", tier: "free", pack: "pack2" },
  { slug: "race-bar-chart", tier: "free", pack: "pack2" },
  { slug: "funnel-chart", tier: "free", pack: "pack2" },
  { slug: "leaderboard", tier: "free", pack: "pack2" },
  { slug: "map-pins", tier: "free", pack: "pack2" },
  { slug: "captions", tier: "free", pack: "pack2" },
  { slug: "kinetic-headline", tier: "free", pack: "pack2" },
  { slug: "ticker-marquee", tier: "free", pack: "pack2" },
  { slug: "audio-waveform", tier: "free", pack: "pack2" },
  { slug: "chat-conversation", tier: "free", pack: "pack2" },
  { slug: "terminal-typer", tier: "free", pack: "pack2" },
  { slug: "notification-stack", tier: "free", pack: "pack2" },
  { slug: "dashboard-mockup", tier: "free", pack: "pack2" },
  { slug: "social-post-card", tier: "free", pack: "pack2" },
  { slug: "camera-zoom", tier: "free", pack: "pack2" },
  { slug: "spotlight-mask", tier: "free", pack: "pack2" },
  // From the examples gallery.
  { slug: "segmented-progress", tier: "free" },
  { slug: "gradient-backdrop", tier: "free" },
  { slug: "data-note", tier: "free" },
];

/** The tiers of the build under test: without paid plans, every component is free. */
export const COMPONENTS = PAID_PLANS
  ? DECLARED
  : DECLARED.map((c) => ({ ...c, tier: "free" as const }));
