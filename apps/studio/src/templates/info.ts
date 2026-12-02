// What the docs site shows of each template, without its schema or sample props: light enough
// for a page that lists templates but loads a template's schema only when it is opened (the
// playground). meta.ts adds the schema and sample props. Each schema is also importable on its
// own: `@framekit/studio/templates/<slug>/schema`.

export type TemplateInfo = {
  /** URL slug on the docs site. */
  slug: string;
  /** Composition id prefix: <id>-Vertical, <id>-Square, <id>-Landscape. */
  id: string;
  title: string;
  description: string;
  /** Name in the npm script and output files: `pnpm render:<script>` → out/<script>-*.mp4. */
  script: string;
  /** Intended length range in seconds; the exact length follows the props. */
  seconds: readonly [number, number];
  /** The scenes, in order, for the docs page. */
  outline: string[];
  /** A representative moment, in seconds, used for thumbnails. */
  posterSeconds: number;
  /** SEO title for the docs page. */
  seoTitle: string;
};

export const productLaunchInfo = {
  slug: "product-launch",
  posterSeconds: 9,
  id: "ProductLaunch",
  title: "Product launch",
  description:
    "A launch video for a SaaS product: title card, a browser demo with a typed prompt, cursor clicks and a toast, a feature list, and a logo outro with a call to action.",
  script: "launch",
  seconds: [30, 45],
  outline: [
    "TitleCard with eyebrow, title and subtitle",
    "BrowserFrame with your screenshot; a TypingInput prompt, AnimatedCursor clicks and a ToastPop",
    "StaggerList of features",
    "LogoReveal, headline, call-to-action button and URL",
  ],
  seoTitle: "Product launch video template for React and Remotion",
} satisfies TemplateInfo;

export const statsRecapInfo = {
  slug: "stats-recap",
  posterSeconds: 8.5,
  id: "StatsRecap",
  title: "Stats recap",
  description:
    "A monthly metrics video for customers, investors or the team: animated KPI cards, a bar chart, a line chart and a branded close.",
  script: "stats",
  seconds: [20, 30],
  outline: [
    'TitleCard: "<period> in numbers"',
    "2–4 KpiCards with deltas and sparklines",
    "BarChart (horizontal in the vertical format)",
    "LineChart with up to 3 series",
    "LogoReveal and closing line",
  ],
  seoTitle: "Monthly stats recap video template (Remotion, React)",
} satisfies TemplateInfo;

export const changelogInfo = {
  slug: "changelog",
  posterSeconds: 7.5,
  id: "Changelog",
  title: "Changelog",
  description:
    'A release video: "What\'s new in vX.Y", a staggered list of tagged changes, highlight scenes with a toast or a phone screen, and an outro.',
  script: "changelog",
  seconds: [20, 40],
  outline: [
    'TitleCard: "What\'s new in v<version>"',
    "StaggerList of changes tagged New, Improved or Fixed",
    "1–3 highlights, each with a ToastPop or a PhoneFrame",
    "LogoReveal, HighlightSweep headline and URL",
  ],
  seoTitle: "Changelog video template for React and Remotion",
} satisfies TemplateInfo;

export const testimonialReelInfo = {
  slug: "testimonial-reel",
  posterSeconds: 6.5,
  id: "TestimonialReel",
  title: "Testimonial reel",
  description:
    "Two or three customer quotes, each with highlighted key phrases and a lower third with the company and result, bookended by a title and a logo outro.",
  script: "testimonials",
  seconds: [15, 30],
  outline: [
    "TitleCard",
    "2–3 QuoteCards with HighlightSweep phrases and a LowerThird",
    "LogoReveal, headline and URL",
  ],
  seoTitle: "Testimonial video template for React and Remotion",
} satisfies TemplateInfo;

export const TEMPLATE_INFO = [
  productLaunchInfo,
  statsRecapInfo,
  changelogInfo,
  testimonialReelInfo,
] as const satisfies readonly TemplateInfo[];

export const FORMAT_SIZES = [
  { name: "Vertical", width: 1080, height: 1920, use: "Reels, Shorts, TikTok, Stories" },
  { name: "Square", width: 1080, height: 1080, use: "LinkedIn, X, feeds" },
  { name: "Landscape", width: 1920, height: 1080, use: "YouTube, websites, decks" },
] as const;
