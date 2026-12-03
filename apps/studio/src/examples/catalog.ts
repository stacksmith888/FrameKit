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
  /**
   * Files in the example's folder it loads while rendering (a CSV, a recording). They are copied
   * to public/example-data/<id>/ in the studio and the docs site (scripts/example-data.mjs).
   */
  data?: readonly string[];
  /**
   * Props merged over props.json wherever the example must not depend on the network: CI
   * renders, the gallery's posters and previews, and the docs Player.
   */
  offlineProps?: Readonly<Record<string, unknown>>;
  /** Templates it is built from or close to, by slug: linked both ways on the docs site. */
  templates?: readonly string[];
  /**
   * Personalized examples: one video per row of `rows` (a CSV or JSON file in the example's
   * folder), rendered by pnpm examples:batch <id>. The example's batch.ts says how a row becomes
   * props.
   */
  batch?: { rows: string };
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
  {
    id: "race-bar-languages",
    title: "Language race",
    category: "data-viz",
    description:
      "Ten fictional languages race through ten years of sample data in a bar chart race.",
    sizes: ["landscape"],
    seconds: 24,
    components: ["RaceBarChart", "KineticHeadline", "AnimatedCounter", "DataNote", "Enter"],
    tags: ["bar chart race", "chart", "ranking", "json"],
    seoTitle: "Remotion bar chart race example: ten years of rankings from JSON",
    posterSeconds: 13.5,
    preview: [6, 11],
    remix: { item: "race-bar-chart", label: "Remix the RaceBarChart" },
  },
  {
    id: "spreadsheet-kpis",
    title: "Spreadsheet KPIs",
    category: "data-viz",
    description:
      "A metrics review read from a CSV export: KPI cards, an area chart and trend lines.",
    sizes: ["landscape", "vertical"],
    seconds: 20,
    components: ["KpiCard", "AreaChart", "Sparkline", "DataNote", "Enter"],
    tags: ["csv", "kpi", "dashboard", "spreadsheet", "metrics"],
    seoTitle: "Remotion CSV data video example: KPI cards and charts from a spreadsheet",
    posterSeconds: 14,
    preview: [0.5, 5.5],
    remix: { item: "kpi-card", label: "Remix the KpiCard" },
    data: ["metrics.csv"],
  },
  {
    id: "users-map",
    title: "Users map",
    category: "data-viz",
    description:
      "Pins drop on a world map city by city, routes arc from home and a counter adds up.",
    sizes: ["landscape"],
    seconds: 15,
    components: ["MapPins", "AnimatedCounter", "DataNote", "Enter"],
    tags: ["map", "pins", "geo", "lat/lng", "json"],
    seoTitle: "Remotion map example: animated pins and routes from latitude and longitude",
    posterSeconds: 12,
    preview: [0.5, 5.5],
    remix: { item: "map-pins", label: "Remix the MapPins" },
  },
  {
    id: "live-weather-api",
    title: "Live weather forecast",
    category: "data-viz",
    description: "A vertical 7-day forecast fetched from the free Open-Meteo API while it renders.",
    sizes: ["vertical"],
    seconds: 12,
    components: ["AnimatedCounter", "StaggerList", "Enter"],
    tags: ["api", "weather", "fetch", "calculateMetadata", "vertical"],
    seoTitle: "Remotion API data example: a live weather forecast video with calculateMetadata",
    posterSeconds: 8,
    preview: [0, 5],
    remix: { item: "stagger-list", label: "Remix the StaggerList" },
    offlineProps: { dataSource: "fixture" },
  },
  {
    id: "saas-launch",
    title: "SaaS launch",
    category: "product-demos",
    description:
      "A launch video for a fictional notes app: hook, live search in a browser, features, logo.",
    sizes: ["landscape", "square"],
    seconds: 32.5,
    components: [
      "BrowserFrame",
      "AnimatedCursor",
      "TypingInput",
      "StaggerList",
      "LogoReveal",
      "KineticHeadline",
      "Enter",
    ],
    tags: ["launch", "saas", "browser mockup", "cursor", "product video"],
    seoTitle: "Remotion SaaS launch video example: browser mockup, cursor and typing",
    posterSeconds: 14,
    preview: [5, 10],
    remix: { item: "product-launch", label: "Remix the Product launch template" },
    templates: ["product-launch"],
  },
  {
    id: "screen-recording-explainer",
    title: "Screen recording explainer",
    category: "product-demos",
    description: "A product tour over a screen recording: camera zooms, spotlights and captions.",
    sizes: ["landscape"],
    seconds: 30,
    components: [
      "CameraZoom",
      "SpotlightMask",
      "Captions",
      "DataNote",
      "TitleCard",
      "KineticHeadline",
      "Enter",
    ],
    tags: ["screen recording", "OffthreadVideo", "zoom", "tutorial", "captions"],
    seoTitle: "Remotion screen recording example: zoom, spotlight and captions over a video",
    posterSeconds: 19,
    preview: [6, 11],
    remix: { item: "camera-zoom", label: "Remix the CameraZoom" },
    data: ["recording.mp4"],
    missingAudio:
      "The voice-over (about 24 s, read in the narration's timing): CC0 or your own recording.",
  },
  {
    id: "ai-assistant-demo",
    title: "AI assistant demo",
    category: "product-demos",
    description:
      "An analytics assistant answers questions in a streamed chat, then from the terminal.",
    sizes: ["landscape"],
    seconds: 30,
    components: [
      "DashboardMockup",
      "ChatConversation",
      "TerminalTyper",
      "LineChart",
      "BarChart",
      "KineticHeadline",
      "TitleCard",
      "Enter",
    ],
    tags: ["ai", "chat", "assistant", "dashboard", "terminal"],
    seoTitle: "Remotion AI product demo example: dashboard, streamed chat and terminal",
    posterSeconds: 15,
    preview: [5, 10],
    remix: { item: "ai-product-demo", label: "Remix the AI product demo template" },
    templates: ["ai-product-demo"],
  },
  {
    id: "mobile-app-preview",
    title: "Mobile app preview",
    category: "product-demos",
    description:
      "A vertical promo for a fictional habit tracker: taps, a zoom on the streak, captions.",
    sizes: ["vertical"],
    seconds: 20,
    components: ["PhoneFrame", "CameraZoom", "Captions", "KineticHeadline", "BarChart", "Enter"],
    tags: ["mobile", "app", "phone mockup", "vertical", "captions"],
    seoTitle: "Remotion mobile app promo example: phone mockup, zoom and captions",
    posterSeconds: 9,
    preview: [3, 8],
    remix: { item: "app-preview", label: "Remix the App preview template" },
    templates: ["app-preview"],
    missingAudio:
      "The voice-over (about 16 s, read in the narration's timing): CC0 or your own recording.",
  },
  {
    id: "captions-word-by-word",
    title: "Word-by-word captions",
    category: "social-captions",
    description: "Vertical captions from Whisper-style timestamps, the spoken word in a pill.",
    sizes: ["vertical"],
    seconds: 23.4,
    components: ["Captions", "GradientBackdrop", "Enter"],
    tags: ["captions", "whisper", "tiktok", "reels", "shorts", "subtitles"],
    seoTitle: "Remotion word-by-word captions example: TikTok-style subtitles from Whisper JSON",
    posterSeconds: 6,
    preview: [0, 5],
    remix: { item: "captions", label: "Remix the Captions" },
    missingAudio:
      "The voice-over (about 22 s, read in the transcript's timing): CC0 or your own recording.",
  },
  {
    id: "captions-char-by-char",
    title: "Typewriter captions",
    category: "social-captions",
    description: "The same transcript typed out letter by letter as it's spoken, with a caret.",
    sizes: ["vertical"],
    seconds: 23.4,
    components: ["Captions", "GradientBackdrop", "Enter"],
    tags: ["captions", "typewriter", "whisper", "vertical", "subtitles"],
    seoTitle: "Remotion typewriter captions example: character-by-character subtitles",
    posterSeconds: 6,
    preview: [0, 5],
    remix: { item: "captions", label: "Remix the Captions" },
    missingAudio:
      "The voice-over (about 22 s, read in the transcript's timing): CC0 or your own recording.",
  },
  {
    id: "tips-listicle",
    title: "Tips listicle",
    category: "social-captions",
    description:
      "“3 tips for faster React apps” as a vertical clip with a progress bar and captions.",
    sizes: ["vertical"],
    seconds: 30,
    components: ["KineticHeadline", "SegmentedProgress", "StaggerList", "Captions", "Enter"],
    tags: ["listicle", "tips", "react", "vertical", "captions"],
    seoTitle: "Remotion listicle example: a vertical tips video with captions and progress bar",
    posterSeconds: 7,
    preview: [4, 9],
    remix: { item: "kinetic-headline", label: "Remix the KineticHeadline" },
    missingAudio:
      "The voice-over (about 29 s, read in the narration's timing): CC0 or your own recording.",
  },
  {
    id: "podcast-audiogram",
    title: "Podcast audiogram",
    category: "social-captions",
    description: "A podcast clip for feeds: cover, a moving waveform, the speaker and captions.",
    sizes: ["square", "vertical"],
    seconds: 18.1,
    components: ["AudioWaveform", "Captions", "LowerThird", "Enter"],
    tags: ["podcast", "audiogram", "waveform", "captions"],
    seoTitle: "Remotion audiogram example: podcast clip with waveform and captions",
    posterSeconds: 5,
    preview: [0.5, 5.5],
    remix: { item: "audiogram", label: "Remix the Audiogram template" },
    templates: ["audiogram"],
    missingAudio:
      "The podcast clip itself (about 17 s, in the transcript's timing): set `audio` to your own recording or a CC0 one.",
  },
  {
    id: "year-in-review-batch",
    title: "Year in review, per customer",
    category: "personalized",
    description:
      "“Your 2026 with Fernwood Coffee”: one vertical video per row of a 50-customer CSV.",
    sizes: ["vertical"],
    seconds: 18,
    components: ["KineticHeadline", "AnimatedCounter", "Enter"],
    tags: ["personalized", "batch", "csv", "year in review", "wrapped"],
    seoTitle: "Personalized video with Remotion: batch render a year in review from a CSV",
    posterSeconds: 6,
    preview: [3, 8],
    remix: { item: "year-in-review", label: "Remix the Year in review template" },
    templates: ["year-in-review"],
    batch: { rows: "customers.csv" },
  },
  {
    id: "city-ad-variants",
    title: "City ad variants",
    category: "personalized",
    description:
      "“Now delivering in <city>”: ten square ads from a JSON file, each with a map pin.",
    sizes: ["square"],
    seconds: 10,
    components: ["MapPins", "KineticHeadline", "Enter"],
    tags: ["personalized", "batch", "json", "ads", "map", "localized"],
    seoTitle: "Remotion localized ads example: batch render city variants from JSON",
    posterSeconds: 6,
    preview: [0.5, 5.5],
    remix: { item: "map-pins", label: "Remix the MapPins" },
    batch: { rows: "cities.json" },
  },
];

/** Where an example's data files are served from, under public/. */
export const exampleDataPath = (id: string, file: string) => `example-data/${id}/${file}`;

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
