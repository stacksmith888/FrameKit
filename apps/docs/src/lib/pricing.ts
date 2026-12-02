// Pricing: the one place prices, seats and what each tier unlocks are defined. The pricing page,
// checkout, license creation, GitHub access and downloads all read from here. Prices are shown
// here and charged by the payment provider: keep them in sync with the provider's products.

export type TierId = "free" | "personal" | "pro" | "team";
export type PaidTierId = Exclude<TierId, "free">;
export const PAID_TIERS = ["personal", "pro", "team"] as const satisfies readonly PaidTierId[];

/** What a license of each paid tier grants. */
export type Entitlements = {
  /** Developers who may use the license (and GitHub seats). */
  seats: number;
  /** Pro components through the private registry. */
  proComponents: boolean;
  /** Video templates and theme presets: private repository (GitHub) and zip download. */
  templates: boolean;
};

export const ENTITLEMENTS: Record<PaidTierId, Entitlements> = {
  personal: { seats: 1, proComponents: true, templates: false },
  pro: { seats: 1, proComponents: true, templates: true },
  team: { seats: 10, proComponents: true, templates: true },
};

export const isPaidTier = (id: string): id is PaidTierId =>
  (PAID_TIERS as readonly string[]).includes(id);

export type Tier = {
  id: TierId;
  name: string;
  price: number;
  blurb: string;
  features: string[];
  highlighted?: boolean;
  /** Paid tiers check out through POST /api/checkout; free links to `href`. */
  cta: { label: string; href?: string };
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
    cta: { label: "Buy Personal" },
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
    cta: { label: "Buy Pro" },
  },
  {
    id: "team",
    name: "Team",
    price: 349,
    blurb: "Pro for your whole team.",
    features: ["Everything in Pro", "Up to 10 developers"],
    cta: { label: "Buy Team" },
  },
];

export const REMOTION_LICENSE_NOTE =
  "Using the Remotion half requires your own Remotion license: free for individuals and companies up to 3 people; larger companies need a Remotion Company License.";

export const REMOTION_PRICING_URL = "https://remotion.dev/pricing";
