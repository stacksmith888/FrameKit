// Pricing tiers. Payments are not processed here: each paid tier links to a hosted checkout
// (Lemon Squeezy, Stripe Payment Links, Gumroad, ...) configured with an env var.

export type TierId = "free" | "personal" | "pro" | "team";

export type Tier = {
  id: TierId;
  name: string;
  price: number;
  blurb: string;
  features: string[];
  highlighted?: boolean;
  cta: { label: string; href: string | null };
};

/**
 * Hosted checkout links, read at build time. Next inlines NEXT_PUBLIC_* only when referenced
 * literally, so each one is spelled out.
 */
export const CHECKOUT_URLS: Record<Exclude<TierId, "free">, string | undefined> = {
  personal: process.env.NEXT_PUBLIC_CHECKOUT_URL_PERSONAL || undefined,
  pro: process.env.NEXT_PUBLIC_CHECKOUT_URL_PRO || undefined,
  team: process.env.NEXT_PUBLIC_CHECKOUT_URL_TEAM || undefined,
};

export const TIERS: Tier[] = [
  {
    id: "free",
    name: "Free",
    price: 0,
    blurb: "Six components, MIT licensed.",
    features: [
      "AnimatedCounter, BarChart, WordReveal, Typewriter, BrowserFrame, StaggerList",
      "Web and video (Remotion) from the same code",
      "Install with the shadcn CLI",
      "MIT license",
    ],
    cta: { label: "Browse free components", href: "/components" },
  },
  {
    id: "personal",
    name: "Personal",
    price: 79,
    blurb: "Every component, for one developer.",
    features: [
      "All 24 components: charts, text, product mockups, layout, brand",
      "Web and video from the same code",
      "Unlimited personal and client projects",
      "1 developer",
    ],
    cta: { label: "Buy Personal", href: CHECKOUT_URLS.personal ?? null },
  },
  {
    id: "pro",
    name: "Pro",
    price: 149,
    blurb: "Components plus ready-made video templates.",
    features: [
      "Everything in Personal",
      "4 video templates: product launch, stats recap, changelog, testimonial reel",
      "Vertical, square and landscape renders",
      "5 theme presets",
      "1 developer",
    ],
    highlighted: true,
    cta: { label: "Buy Pro", href: CHECKOUT_URLS.pro ?? null },
  },
  {
    id: "team",
    name: "Team",
    price: 349,
    blurb: "Pro for your whole team.",
    features: ["Everything in Pro", "Up to 10 developers"],
    cta: { label: "Buy Team", href: CHECKOUT_URLS.team ?? null },
  },
];

export const REMOTION_LICENSE_NOTE =
  "Using the Remotion half requires your own Remotion license: free for individuals and companies up to 3 people; larger companies need a Remotion Company License.";

export const REMOTION_PRICING_URL = "https://remotion.dev/pricing";
