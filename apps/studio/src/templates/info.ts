// What lists and the playground need of each template: slug, ids, title, render script and
// poster frame. No schema or sample props (meta.ts adds them; each schema is also importable on
// its own: `@framekit/studio/templates/<slug>/schema`), and no docs copy (copy.ts), so the
// playground, which loads this in the browser, stays small.

export type TemplateInfo = {
  /** URL slug on the docs site. */
  slug: string;
  /** Composition id prefix: <id>-Vertical, <id>-Square, <id>-Landscape. */
  id: string;
  title: string;
  /** Name in the npm script and output files: `pnpm render:<script>` → out/<script>-*.mp4. */
  script: string;
  /** A representative moment, in seconds, used for thumbnails. */
  posterSeconds: number;
  /** The release it came in: the original four, or Pack 2. */
  pack?: "core" | "pack2";
  /** Still images the template also renders: the `<id>-Stills` composition, one frame each. */
  stills?: { width: number; height: number; count: number; use: string };
};

export const productLaunchInfo = {
  slug: "product-launch",
  posterSeconds: 9,
  id: "ProductLaunch",
  title: "Product launch",
  script: "launch",
} satisfies TemplateInfo;

export const statsRecapInfo = {
  slug: "stats-recap",
  posterSeconds: 8.5,
  id: "StatsRecap",
  title: "Stats recap",
  script: "stats",
} satisfies TemplateInfo;

export const changelogInfo = {
  slug: "changelog",
  posterSeconds: 7.5,
  id: "Changelog",
  title: "Changelog",
  script: "changelog",
} satisfies TemplateInfo;

export const testimonialReelInfo = {
  slug: "testimonial-reel",
  posterSeconds: 6.5,
  id: "TestimonialReel",
  title: "Testimonial reel",
  script: "testimonials",
} satisfies TemplateInfo;

export const yearInReviewInfo = {
  slug: "year-in-review",
  posterSeconds: 22,
  id: "YearInReview",
  title: "Year in review",
  script: "year",
  pack: "pack2",
} satisfies TemplateInfo;

export const milestoneCelebrationInfo = {
  slug: "milestone-celebration",
  posterSeconds: 3.6,
  id: "MilestoneCelebration",
  title: "Milestone celebration",
  script: "milestone",
  pack: "pack2",
} satisfies TemplateInfo;

export const audiogramInfo = {
  slug: "audiogram",
  posterSeconds: 5.2,
  id: "Audiogram",
  title: "Audiogram",
  script: "audiogram",
  pack: "pack2",
} satisfies TemplateInfo;

export const speakerAnnouncementInfo = {
  slug: "speaker-announcement",
  posterSeconds: 6.2,
  id: "SpeakerAnnouncement",
  title: "Speaker announcement",
  script: "speaker",
  pack: "pack2",
} satisfies TemplateInfo;

export const featureSpotlightInfo = {
  slug: "feature-spotlight",
  posterSeconds: 5.4,
  id: "FeatureSpotlight",
  title: "Feature spotlight",
  script: "feature",
  pack: "pack2",
} satisfies TemplateInfo;

export const aiProductDemoInfo = {
  slug: "ai-product-demo",
  posterSeconds: 4.4,
  id: "AIProductDemo",
  title: "AI product demo",
  script: "aidemo",
  pack: "pack2",
} satisfies TemplateInfo;

export const appPreviewInfo = {
  slug: "app-preview",
  posterSeconds: 4.6,
  id: "AppPreview",
  title: "App preview",
  script: "app",
  pack: "pack2",
} satisfies TemplateInfo;

export const launchDayKitInfo = {
  slug: "launch-day-kit",
  posterSeconds: 8.6,
  id: "LaunchDayKit",
  title: "Launch day kit",
  script: "launchkit",
  pack: "pack2",
  stills: { width: 1270, height: 760, count: 5, use: "Launch platform galleries, social cards" },
} satisfies TemplateInfo;

export const TEMPLATE_INFO = [
  productLaunchInfo,
  statsRecapInfo,
  changelogInfo,
  testimonialReelInfo,
  yearInReviewInfo,
  milestoneCelebrationInfo,
  audiogramInfo,
  speakerAnnouncementInfo,
  featureSpotlightInfo,
  aiProductDemoInfo,
  appPreviewInfo,
  launchDayKitInfo,
] as const satisfies readonly TemplateInfo[];

export const FORMAT_SIZES = [
  { name: "Vertical", width: 1080, height: 1920, use: "Reels, Shorts, TikTok, Stories" },
  { name: "Square", width: 1080, height: 1080, use: "LinkedIn, X, feeds" },
  { name: "Landscape", width: 1920, height: 1080, use: "YouTube, websites, decks" },
] as const;
