// The examples gallery: finished sample videos built from FrameKit components, each in
// src/examples/<category>/<id>/ (index.tsx, schema.ts, props.json, README.md).
//
// Plain data with no imports, so the docs site and the Node scripts (scripts/*.mjs, which run it
// with Node's TypeScript type stripping) can read it without Remotion.

export const EXAMPLE_CATEGORIES = [
  {
    id: "motion-graphics",
    title: "Motion graphics and kinetic typography",
    short: "Motion graphics",
    description: "Channel intros, kinetic type, lower thirds and countdowns.",
    keyword: "Remotion kinetic typography example",
  },
  {
    id: "data-viz",
    title: "Data visualizations and charts",
    short: "Data viz",
    description: "Animated charts from JSON, a CSV file or a live API.",
    keyword: "Remotion data visualization example",
  },
  {
    id: "product-demos",
    title: "Product demos and launch videos",
    short: "Product demos",
    description: "Launch videos and feature explainers with mockups, cursors and zooms.",
    keyword: "Remotion product demo example",
  },
  {
    id: "social-captions",
    title: "Short-form social with animated captions",
    short: "Social captions",
    description: "Vertical clips with word-by-word captions for Reels, Shorts and TikTok.",
    keyword: "Remotion captions example",
  },
  {
    id: "personalized",
    title: "Personalized videos at scale",
    short: "Personalized",
    description: "One video per row of a CSV or JSON file, rendered in a batch.",
    keyword: "personalized video Remotion batch render",
  },
] as const;

export type ExampleCategory = (typeof EXAMPLE_CATEGORIES)[number]["id"];

/** Video sizes, all at 30 fps. */
export const EXAMPLE_SIZES = {
  landscape: { width: 1920, height: 1080, ratio: "16:9", use: "YouTube, websites, slides" },
  vertical: { width: 1080, height: 1920, ratio: "9:16", use: "Reels, Shorts, TikTok, Stories" },
  square: { width: 1080, height: 1080, ratio: "1:1", use: "Feeds (LinkedIn, Instagram, X)" },
} as const;

export type ExampleSize = keyof typeof EXAMPLE_SIZES;

export const EXAMPLE_FPS = 30;

export type ExampleEntry = {
  /** Folder name, URL slug (/examples/<id>) and the start of its composition ids. */
  id: string;
  title: string;
  category: ExampleCategory;
  /** One line for cards and search results. */
  description: string;
  /** The sizes it is designed for; the first is the default. */
  sizes: readonly ExampleSize[];
  /** Length with the sample props, in seconds (checked against the composition by tests). */
  seconds: number;
  /** Kit components it uses, by export name from @framekit/kit/remotion. */
  components: readonly string[];
  tags: readonly string[];
  /** Page title, written for searches like "Remotion kinetic typography example". */
  seoTitle: string;
  /** The moment the poster still is taken, in seconds. */
  posterSeconds: number;
  /**
   * The few seconds the gallery card's silent hover preview shows: [start, end] in seconds, in
   * the card's size (landscape when the example has it, otherwise its first size).
   */
  preview: readonly [number, number];
  /** A playground item close enough to remix this example from. */
  remix?: { item: string; label: string };
  /** Audio the example would use but doesn't ship (no suitable CC0 file): for the owner to add. */
  missingAudio?: string;
};

export const EXAMPLES: readonly ExampleEntry[] = [
  {
    id: "channel-intro",
    title: "Channel intro",
    category: "motion-graphics",
    description: "A 6.5-second intro for a fictional dev channel: kinetic words, a wipe, the logo.",
    sizes: ["landscape"],
    seconds: 6.5,
    components: ["KineticHeadline", "WipeTransition", "LogoReveal"],
    tags: ["intro", "youtube", "logo", "kinetic type"],
    seoTitle: "YouTube channel intro in Remotion: kinetic typography and logo reveal example",
    posterSeconds: 5.5,
    preview: [0.5, 5.5],
    remix: { item: "logo-reveal", label: "Remix the LogoReveal" },
  },
  {
    id: "kinetic-quote",
    title: "Kinetic quote",
    category: "motion-graphics",
    description: "A public-domain quote from Walden set as kinetic type, timed to a transcript.",
    sizes: ["vertical", "landscape"],
    seconds: 18.7,
    components: ["KineticHeadline", "Captions", "HighlightSweep"],
    tags: ["quote", "kinetic type", "transcript", "typography"],
    seoTitle: "Remotion kinetic typography example: a quote timed to a transcript",
    posterSeconds: 17,
    preview: [0, 5],
    remix: { item: "kinetic-headline", label: "Remix the KineticHeadline" },
    missingAudio:
      "A narration of the Walden quote (about 15 s, read in the transcript's timing), CC0 or your own recording.",
  },
  {
    id: "interview-lower-thirds",
    title: "Interview lower thirds",
    category: "motion-graphics",
    description: "Three speakers' lower thirds appear in turn over interview footage.",
    sizes: ["landscape"],
    seconds: 20,
    components: ["LowerThird", "Enter"],
    tags: ["interview", "lower third", "podcast", "broadcast"],
    seoTitle: "Remotion lower thirds example: interview name titles timed from props",
    posterSeconds: 3,
    preview: [0.5, 5.5],
    remix: { item: "lower-third", label: "Remix the LowerThird" },
  },
  {
    id: "event-countdown",
    title: "Event countdown",
    category: "motion-graphics",
    description: "A square “launch in 10…1” teaser with the date, a ticker and a call to action.",
    sizes: ["square"],
    seconds: 12,
    components: ["AnimatedCounter", "TitleCard", "TickerMarquee", "KineticHeadline"],
    tags: ["countdown", "launch", "event", "teaser"],
    seoTitle: "Remotion countdown example: animated launch teaser with date and CTA",
    posterSeconds: 4.6,
    preview: [2, 7],
    remix: { item: "counter", label: "Remix the AnimatedCounter" },
  },
];

export function getExample(id: string): ExampleEntry | undefined {
  return EXAMPLES.find((e) => e.id === id);
}

/** Composition id of an example in one size, e.g. "kinetic-quote-vertical". */
export function compositionId(id: string, size: ExampleSize): string {
  return `${id}-${size}`;
}

/** Where the example's files are, relative to src/examples/. */
export function examplePath(e: Pick<ExampleEntry, "id" | "category">): string {
  return `${e.category}/${e.id}`;
}
