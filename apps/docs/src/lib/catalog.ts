// The component catalog: the index (catalog-index.ts) plus each component's copy for the docs
// pages, keyed by slug. Add a component to both.
import { catalogIndex, type CatalogIndexEntry } from "./catalog-index";

export { CATEGORIES, PACKS, type Category, type Pack, type Tier } from "./catalog-index";

/** A component's copy for its docs page, cards and snippets. */
export type CatalogCopy = {
  /** One-sentence pitch shown on cards and as the page intro. */
  summary: string;
  /** <title> for search, e.g. "Animated bar chart React component". */
  seoTitle: string;
  seoDescription: string;
  /** Optional setup code (data) shown above the component in snippets. */
  setup?: string;
  /** JSX usage; `{TIMING}` becomes the web (ms) or Remotion (frames) timing props. */
  usage: string;
  /** Other kit components the usage needs, imported alongside `name`. */
  also?: string[];
  /** Timing used in snippets. */
  seconds: number;
};

export type CatalogEntry = CatalogIndexEntry & CatalogCopy;

const copy: Record<string, CatalogCopy> = {
  counter: {
    summary:
      "A number that counts up (or down) to its value, with formatting, prefix and suffix and a width that never jumps.",
    seoTitle: "Animated Counter React Component | Remotion counter animation",
    seoDescription:
      "An animated number counter for React that counts up on scroll, and renders the same count-up to MP4 with Remotion. Free and MIT licensed.",
    usage: `<Counter from={0} to={128400} prefix="$" {TIMING} className="text-6xl font-bold" />`,
    seconds: 2,
  },
  "bar-chart": {
    summary:
      "Bars that grow in one after another with values counting up. Auto-scaled axis, vertical or horizontal.",
    seoTitle: "Animated Bar Chart React Component | Remotion bar chart",
    seoDescription:
      "An animated bar chart for React: bars grow in on scroll, auto-scaled and themeable. Render the same chart to video with Remotion. Free and MIT licensed.",
    setup: `const data = [
  { label: "Jan", value: 420 },
  { label: "Feb", value: 580 },
  { label: "Mar", value: 510 },
  { label: "Apr", value: 760 },
];`,
    usage: `<BarChart data={data} height={320} {TIMING} />`,
    seconds: 1.4,
  },
  "line-chart": {
    summary:
      "Lines that draw on from left to right, with smooth non-overshooting curves, gradient fills, dots and end labels.",
    seoTitle: "Animated Line Chart React Component | Remotion line chart draw-on",
    seoDescription:
      "A draw-on animated line chart for React with multiple series, smooth curves and gradient area fills. Renders identically to MP4 with Remotion.",
    setup: `const series = [
  { name: "Revenue", values: [42, 48, 46, 61, 72, 88] },
  { name: "Costs", values: [30, 33, 35, 36, 41, 45] },
];`,
    usage: `<LineChart labels={["Jan", "Feb", "Mar", "Apr", "May", "Jun"]} series={series} {TIMING} />`,
    seconds: 1.8,
  },
  "progress-ring": {
    summary:
      "A ring that fills to a value with a counting center label, or a donut whose slices sweep in with a legend.",
    seoTitle: "Animated Progress Ring & Donut Chart React | Remotion donut chart",
    seoDescription:
      "Animated circular progress ring and donut chart for React with counting center labels. Same component renders to video with Remotion.",
    usage: `<ProgressRing value={72} label="Quarterly goal" size={200} {TIMING} />`,
    seconds: 1.4,
  },
  "kpi-card": {
    summary:
      "A metric card: label, counting value, colored up/down delta and an optional sparkline that draws on.",
    seoTitle: "Animated KPI Card React Component | Remotion stats card",
    seoDescription:
      "Animated KPI / metric card for React dashboards and SaaS stats videos: counting value, up/down delta and sparkline. Works in Remotion too.",
    usage: `<KpiCard
  label="MRR"
  value={48200}
  prefix="$"
  delta={12.4}
  deltaLabel="vs May"
  sparkline={[31, 33, 32, 36, 39, 41, 44, 48]}
  {TIMING}
/>`,
    seconds: 1.6,
  },
  "comparison-bars": {
    summary:
      "Before-vs-after bars per metric with the percent change, for case studies and launch results.",
    seoTitle: "Animated Before and After Comparison Chart React | Remotion",
    seoDescription:
      "Animated before/after comparison bars for React with percent-change badges. Perfect for case studies; renders to MP4 with Remotion.",
    setup: `const items = [
  { label: "Launch video", before: 26, after: 4 },
  { label: "Stats recap", before: 9, after: 1 },
];`,
    usage: `<ComparisonBars items={items} suffix="h" lowerIsBetter {TIMING} />`,
    seconds: 1.8,
  },
  "word-reveal": {
    summary:
      "Text that rises, fades or un-blurs in word by word (or letter by letter), while screen readers hear the whole sentence.",
    seoTitle: "Word by Word Text Reveal Animation React | Remotion text animation",
    seoDescription:
      "Animate headings word by word or letter by letter in React, with rise, fade and blur effects. The same text animation renders in Remotion. Free.",
    usage: `<WordReveal as="h1" text="Ship your launch video before lunch." {TIMING} className="text-5xl font-bold" />`,
    seconds: 1.2,
  },
  typewriter: {
    summary:
      "Types text out with a caret and a natural, seeded keystroke rhythm. The block never reflows while typing.",
    seoTitle: "Typewriter Text Effect React Component | Remotion typewriter",
    seoDescription:
      "A typewriter text effect for React with a caret and human-like typing rhythm, deterministic so it renders frame-perfect in Remotion. Free.",
    usage: `<Typewriter text="npx shadcn add framekit/bar-chart" {TIMING} className="font-mono text-2xl" />`,
    seconds: 2,
  },
  "highlight-sweep": {
    summary:
      "A marker highlight (or underline) that sweeps across key phrases, continuing across line breaks.",
    seoTitle: "Animated Text Highlight React Component | Remotion highlight",
    seoDescription:
      "Sweep an animated marker highlight across key phrases in React text, across line breaks. Same effect in Remotion videos.",
    usage: `<HighlightSweep
  text="FrameKit cut our launch video time in half."
  highlight="in half"
  {TIMING}
/>`,
    seconds: 1,
  },
  "title-card": {
    summary:
      "Eyebrow, title words, accent rule and subtitle entering in sequence. Scales from one font size.",
    seoTitle: "Animated Title Card React Component | Remotion title card",
    seoDescription:
      "An animated title card for React pages and Remotion videos: eyebrow, word-by-word title, accent rule and subtitle in sequence.",
    usage: `<TitleCard
  eyebrow="Launch week"
  title="Charts that animate everywhere"
  subtitle="One React component, live on your site and rendered to MP4."
  {TIMING}
/>`,
    seconds: 1.6,
  },
  "quote-card": {
    summary:
      "A testimonial card: the quote fades in word by word, then the author with avatar or initials.",
    seoTitle: "Animated Testimonial Quote Card React | Remotion testimonial",
    seoDescription:
      "Animated testimonial quote card for React and Remotion: quote reveal, author, role and avatar. Ideal for testimonial reels.",
    usage: `<QuoteCard
  quote="We replaced three tools with one component library."
  name="Ada Park"
  role="CTO, Northwind"
  avatar="/avatars/ada.jpg"
  {TIMING}
/>`,
    seconds: 2.4,
  },
  "browser-frame": {
    summary:
      "A clean browser window that rises in around your product: pass live React children or a screenshot that scrolls.",
    seoTitle: "Animated Browser Mockup React Component | Remotion browser frame",
    seoDescription:
      "An animated browser window mockup for React that wraps a screenshot or live UI, with optional scroll. Render it to MP4 with Remotion for product videos. Free and MIT licensed.",
    usage: `<BrowserFrame url="app.acme.com" screenshot="/dashboard.png" scroll={0.4} {TIMING} />`,
    seconds: 1.2,
  },
  "phone-frame": {
    summary:
      "A modern phone with status bar and dynamic island that enters, then shows your app screen or a scrolling screenshot.",
    seoTitle: "Animated Phone Mockup React Component | Remotion iPhone frame",
    seoDescription:
      "An animated phone mockup for React: wrap a screenshot or live UI, scale with one prop, and render the same animation to video with Remotion.",
    usage: `<PhoneFrame width={300} screenshot="/app.png" scroll={0.5} {TIMING} />`,
    seconds: 1.2,
  },
  "typing-input": {
    summary:
      "A mock text field that focuses, types with a human rhythm and presses its button: search bars, signups, prompts.",
    seoTitle: "Animated Typing Input React Component | Remotion search bar typing",
    seoDescription:
      "A mock input that types text with a seeded human rhythm and clicks its button. For product demos on the web and in Remotion videos.",
    usage: `<TypingInput
  label="Work email"
  placeholder="you@company.com"
  text="ada@northwind.io"
  icon="mail"
  buttonLabel="Join waitlist"
  {TIMING}
/>`,
    seconds: 2.4,
  },
  "animated-cursor": {
    summary:
      "A cursor that glides between waypoints and clicks with a ripple. Drop it into any relative box, like a BrowserFrame.",
    seoTitle: "Animated Cursor React Component | Remotion mouse click animation",
    seoDescription:
      "Animate a mouse cursor along waypoints with click ripples over your UI, live in React and rendered frame by frame in Remotion.",
    also: ["BrowserFrame"],
    usage: `<BrowserFrame url="app.acme.com">
  <Dashboard />
  <AnimatedCursor
    waypoints={[
      { x: 60, y: 85 },
      { x: 12, y: 30, click: true, pause: 0.4 },
      { x: 90, y: 8, click: true },
    ]}
    {TIMING}
  />
</BrowserFrame>`,
    seconds: 3,
  },
  "toast-pop": {
    summary:
      "A notification toast that springs in from the top, bottom or side, with success, info, warning and error styles.",
    seoTitle: "Animated Toast Notification React Component | Remotion notification",
    seoDescription:
      "An animated toast notification for React with spring entrance, variants and an optional timer bar. Renders identically in Remotion videos.",
    usage: `<ToastPop title="Deploy finished" description="Production is live." showTimer {TIMING} />`,
    seconds: 1.6,
  },
  "code-typer": {
    summary:
      "Types syntax-highlighted code into an editor window. Colors follow the theme; the window never changes size.",
    seoTitle: "Animated Code Typing React Component | Remotion code animation",
    seoDescription:
      "Typewriter-style code animation with built-in syntax highlighting for TSX, JS, JSON, CSS and bash. Live in React, rendered to MP4 with Remotion.",
    setup: `const code = \`export const total = items.reduce((a, b) => a + b, 0);\`;`,
    usage: `<CodeTyper filename="total.ts" language="ts" code={code} {TIMING} />`,
    seconds: 3,
  },
  "stagger-list": {
    summary:
      "List items that enter one after another, with optional dot, check or number markers and eight entrance effects.",
    seoTitle: "Animated Stagger List React Component | Remotion list animation",
    seoDescription:
      "A staggered list animation for React: items rise, slide or fade in one by one with optional check markers. Same animation renders to MP4 with Remotion. Free and MIT licensed.",
    usage: `<StaggerList
  marker="check"
  items={["24 animated components", "Live on the web, rendered to MP4", "5 theme presets"]}
  {TIMING}
/>`,
    seconds: 1.4,
  },
  "grid-reveal": {
    summary:
      "Grid cells enter by rows, columns, diagonal, center-out or a seeded random order: feature grids and logo walls.",
    seoTitle: "Animated Grid Reveal React Component | Remotion grid animation",
    seoDescription:
      "Reveal a grid of cards in rows, diagonals or seeded random order, on scroll in React and frame by frame in Remotion.",
    usage: `<GridReveal columns={3} pattern="diagonal" items={cards} {TIMING} />`,
    seconds: 1.6,
  },
  enter: {
    summary:
      "A wrapper that fades, rises, slides, zooms, pops or un-blurs anything in, so any content can join the timeline.",
    seoTitle: "React Enter Animation Wrapper | Remotion fade and slide in",
    seoDescription:
      "Wrap any React content to fade, slide, zoom or blur it in on scroll, with the same entrance rendered deterministically in Remotion.",
    usage: `<Enter effect="rise" {TIMING}>
  <PricingCard />
</Enter>`,
    seconds: 0.8,
  },
  "wipe-transition": {
    summary:
      "Wipes from one piece of content to another in any direction, or as an expanding circle, with a glowing edge.",
    seoTitle: "Wipe Transition React Component | Remotion wipe transition",
    seoDescription:
      "A wipe transition between two React elements: directional or circular, with an accent edge. Use it on the web or between scenes in Remotion.",
    usage: `<WipeTransition from={<OldScreen />} to={<NewScreen />} direction="right" {TIMING} />`,
    seconds: 1,
  },
  "split-compare": {
    summary:
      "A before/after comparison whose divider sweeps across on its own, with labels that fade as each side is covered.",
    seoTitle: "Before After Slider React Component | Remotion split comparison",
    seoDescription:
      "An animated before/after comparison for React and Remotion. The divider sweeps through positions you choose, no dragging needed.",
    usage: `<SplitCompare before={<OldUI />} after={<NewUI />} positions={[1, 0.15, 0.5]} {TIMING} />`,
    seconds: 2.4,
  },
  "logo-reveal": {
    summary:
      "Your mark pops in with a ring burst, then the name types in letter by letter and the tagline follows.",
    seoTitle: "Logo Reveal Animation React Component | Remotion logo animation",
    seoDescription:
      "A logo reveal animation for React: mark pop, ring burst, letter-by-letter name and tagline. Render it as an intro or outro with Remotion.",
    usage: `<LogoReveal logo="/logo.svg" name="Acme" tagline="Ship faster" {TIMING} />`,
    seconds: 1.8,
  },
  "lower-third": {
    summary:
      "A broadcast-style name and role caption: accent bar, panel wipe, then text, with an optional exit.",
    seoTitle: "Lower Third React Component | Remotion lower third animation",
    seoDescription:
      "An animated lower third for React and Remotion: name, role and an accent bar that wipe in over video or slides.",
    usage: `<LowerThird name="Ada Park" role="CTO, Northwind" {TIMING} />`,
    seconds: 1.4,
  },
  "contribution-heatmap": {
    summary:
      "A calendar heatmap, one square per day and one column per week, that fills in with a sweep while the total counts up.",
    seoTitle: "Animated Calendar Heatmap React Component | Remotion contribution graph",
    seoDescription:
      "An animated calendar / contribution heatmap for React: daily counts, theme-colored levels, month labels and a counting total. Renders to MP4 with Remotion.",
    setup: `// One count per day from startDate, e.g. commits per day.
const values = [3, 0, 0, 5, 8, 2, 1, 0, 12, 4 /* … */];`,
    usage: `<ContributionHeatmap startDate="2026-01-01" values={values} unit="commits" period="in 2026" {TIMING} />`,
    seconds: 2.2,
  },
  "area-chart": {
    summary:
      "Stacked or overlapping areas that rise from the baseline (or draw on left to right), with a total label at the end.",
    seoTitle: "Animated Area Chart React Component | Remotion stacked area chart",
    seoDescription:
      "An animated stacked area chart for React with smooth curves, gradient fills and a legend. The same component renders to video with Remotion.",
    setup: `const series = [
  { name: "Free", values: [820, 960, 1180, 1390, 1580, 1750] },
  { name: "Pro", values: [210, 290, 380, 570, 700, 860] },
];`,
    usage: `<AreaChart labels={["Jan", "Mar", "May", "Jul", "Sep", "Nov"]} series={series} {TIMING} />`,
    seconds: 2,
  },
  sparkline: {
    summary:
      "A small trend line without axes for tables and stat cards, colored by its trend, with an end dot and optional min/max marks.",
    seoTitle: "Animated Sparkline React Component | Remotion sparkline",
    seoDescription:
      "An animated sparkline for React: a tiny draw-on trend line that colors itself by direction. Works in dashboards and in Remotion videos.",
    usage: `<Sparkline values={[31, 34, 33, 38, 41, 45, 48, 53, 58, 64]} trendColor {TIMING} />`,
    seconds: 1.4,
  },
  "race-bar-chart": {
    summary:
      "A bar chart race: the top bars of each period, values counting and bars gliding past each other as the ranking changes.",
    seoTitle: "Bar Chart Race React Component | Remotion bar chart race",
    seoDescription:
      "An animated bar chart race for React and Remotion: ranked bars overtake each other through the years, with counting values and the period shown large.",
    setup: `const series = [
  { name: "TypeScript", values: [21, 30, 38, 47] },
  { name: "Python", values: [41, 47, 49, 54] },
  { name: "Rust", values: [3, 7, 12, 21] },
];`,
    usage: `<RaceBarChart periods={["2020", "2022", "2024", "2026"]} series={series} suffix="%" {TIMING} />`,
    seconds: 5,
  },
  "funnel-chart": {
    summary:
      "A conversion funnel: centered stages that grow in from the top, with each stage's count and the conversion from the one before.",
    seoTitle: "Animated Funnel Chart React Component | Remotion conversion funnel",
    seoDescription:
      "An animated conversion funnel for React and Remotion: stage counts that count up and conversion rates between stages, for SaaS growth videos and dashboards.",
    usage: `<FunnelChart
  stages={[
    { label: "Visits", value: 48200 },
    { label: "Signups", value: 6240 },
    { label: "Paying", value: 612 },
  ]}
  {TIMING}
/>`,
    seconds: 2.2,
  },
  leaderboard: {
    summary:
      "A ranked list: rows slide in from the top while their values count up, with rank movement arrows, value bars and a highlighted entry.",
    seoTitle: "Animated Leaderboard React Component | Remotion leaderboard",
    seoDescription:
      "An animated leaderboard for React and Remotion: ranks, counting scores, up and down movement and a highlighted row, for community and sales videos.",
    usage: `<Leaderboard
  entries={[
    { name: "Ada Park", value: 1284, previousRank: 2 },
    { name: "Leo Brandt", value: 1190, previousRank: 1 },
    { name: "Sam Ito", value: 980 },
  ]}
  highlight="Ada Park"
  {TIMING}
/>`,
    seconds: 2,
  },
  "map-pins": {
    summary:
      "Pins that drop onto a world or regional map one after another, each with a single ripple and a label, and optional routes that draw between them.",
    seoTitle: "Animated Map Pins React Component | Remotion world map",
    seoDescription:
      "Animated map pins for React and Remotion: a world map from Natural Earth (public domain), pins by longitude and latitude, labels and drawn routes, with no map service.",
    setup: `const pins = [
  { label: "London", lon: -0.13, lat: 51.51, detail: "356 customers" },
  { label: "Tokyo", lon: 139.69, lat: 35.69, detail: "167 customers" },
];`,
    usage: `<MapPins pins={pins} routes={[{ from: 0, to: 1 }]} {TIMING} />`,
    seconds: 2.8,
  },
  captions: {
    summary:
      'Word-by-word captions from a timed transcript: lines break between words, pages turn on silence, and the word being spoken is highlighted, or typed out letter by letter with mode="char".',
    seoTitle: "Animated Captions React Component | Remotion word-by-word subtitles",
    seoDescription:
      "Word-by-word animated captions for React and Remotion from Whisper-style word timestamps: the active word highlighted, lines that never split a word, pages that turn on silence.",
    setup: `// Word timestamps, e.g. from Whisper (toCaptionWords() converts { text, startMs, endMs }).
const words = [
  { word: "We", startMs: 120, endMs: 260 },
  { word: "rebuilt", startMs: 260, endMs: 620 },
  { word: "the", startMs: 620, endMs: 720 },
  { word: "editor.", startMs: 720, endMs: 1120 },
];`,
    usage: `<Captions words={words} activeStyle="pill" />`,
    seconds: 6,
  },
  "kinetic-headline": {
    summary:
      "A headline with weight: words slam, rise from a mask or slide in one by one, and the words that matter light up with an underline.",
    seoTitle: "Kinetic Typography React Component | Remotion kinetic headline",
    seoDescription:
      "Kinetic typography for React and Remotion: headline words that slam, rise or slide in one by one, with emphasized words in color and an underline that draws in.",
    usage: `<KineticHeadline text={"Ship videos\\nas fast as code"} emphasis={["fast"]} effect="slam" {TIMING} />`,
    seconds: 1.8,
  },
  "ticker-marquee": {
    summary:
      "A ticker strip that scrolls items past in a seamless loop: the last frame matches the first, so it can repeat for as long as the video runs.",
    seoTitle: "Ticker Marquee React Component | Remotion news ticker loop",
    seoDescription:
      "A seamless looping ticker marquee for React and Remotion: items with values and up/down changes scroll past under a fixed LIVE tag, with no measuring and no timers.",
    usage: `<TickerMarquee label="Live" items={[{ text: "Signups", value: "1,284", change: 12.4 }]} loops={2} {TIMING} />`,
    seconds: 8,
  },
  "audio-waveform": {
    summary:
      "Bars that follow an audio track's loudness: live around the current moment for audiograms, or the whole track with the played part in color.",
    seoTitle: "Audio Waveform React Component | Remotion audiogram visualizer",
    seoDescription:
      "An audio waveform for React and Remotion: in Remotion it reads your audio file with @remotion/media-utils; on the web it draws a precomputed loudness array. Live or whole-track modes.",
    setup: `// Remotion: <AudioWaveform src={staticFile("episode.mp3")} /> computes the samples itself.
// Web: precompute loudness 0..1 per 1/30 s once (e.g. with the Web Audio API) and pass it in.
const samples = [0, 0.4, 0.9, 0.6, 0.2 /* … */];`,
    usage: `<AudioWaveform samples={samples} samplesPerSecond={30} />`,
    seconds: 8,
  },
  "chat-conversation": {
    summary:
      "A chat window for AI product demos: user messages pop in, the assistant shows a typing indicator, then its reply streams in word by word.",
    seoTitle: "AI Chat Animation React Component | Remotion streaming chat",
    seoDescription:
      "An animated AI chat for React and Remotion: user messages pop in, a typing indicator, then the assistant's reply streams word by word with a caret. Deterministic, no timers.",
    usage: `<ChatConversation messages={[{ role: "user", text: "Which plan grew?" }, { role: "assistant", text: "Team, up 38%." }]} {TIMING} />`,
    seconds: 7,
  },
  "terminal-typer": {
    summary:
      "A terminal for install and CLI demos: each command types out after the prompt, then its output prints line by line, with success and error lines in color.",
    seoTitle: "Terminal Typing Animation React Component | Remotion CLI demo",
    seoDescription:
      "An animated terminal for React and Remotion: commands type after the prompt, output appears line by line, success and error lines colored. For install and CLI demos.",
    usage: `<TerminalTyper steps={[{ command: "npx acme init", output: ["✓ Wrote acme.config.ts"] }]} {TIMING} />`,
    seconds: 5,
  },
  "notification-stack": {
    summary:
      "Notifications that arrive one after another: each new card lands on top, older ones move down, and past the visible count they tuck into a stack.",
    seoTitle: "Notification Stack Animation React Component | Remotion notifications",
    seoDescription:
      "Animated stacked notifications for React and Remotion: cards arrive one by one, push older ones down and tuck into a stack. Generic, with your own icons and sources.",
    usage: `<NotificationStack notifications={[{ app: "Billing", title: "New subscription", time: "now" }]} {TIMING} />`,
    seconds: 4,
  },
  "dashboard-mockup": {
    summary:
      "A generic SaaS dashboard (sidebar, header, metric tiles) whose panels are slots: drop in kit charts or any React content and they stagger in.",
    seoTitle: "Dashboard Mockup React Component | Remotion SaaS dashboard",
    seoDescription:
      "An animated SaaS dashboard mockup for React and Remotion with slot panels: put kit charts or any component inside. Sidebar, metric tiles and panels stagger in.",
    setup: `const panels = [
  <BarChart key="a" data={revenue} />,
  <LineChart key="b" series={signups} labels={months} />,
];`,
    usage: `<DashboardMockup title="Acme" nav={["Overview", "Revenue"]} panelTitles={["Revenue", "Signups"]} panels={panels} {TIMING} />`,
    seconds: 2.4,
  },
  "social-post-card": {
    summary:
      "A generic social media post card for testimonials and launch buzz: it rises in, reveals its text with #tags and @mentions highlighted, ticks up its counts and pops the like. No platform's branding.",
    seoTitle: "Social Post Card Animation React Component | Remotion testimonial post",
    seoDescription:
      "An animated, platform-neutral social post card for React and Remotion: text reveal with highlighted tags and mentions, counting replies, reposts and likes, and a like pop.",
    usage: `<SocialPostCard author="Mira Osei" handle="@mira" text="Shipped it! #buildinpublic" likes={1843} {TIMING} />`,
    seconds: 3,
  },
  "camera-zoom": {
    summary:
      "A camera over any content: it zooms and pans from region to region (zoom at an even rate, never past the content's edges), then back out.",
    seoTitle: "Camera Zoom and Pan React Component | Remotion zoom to region",
    seoDescription:
      "Zoom and pan over a screenshot or any React content in React and Remotion: list regions as fractions, the camera tours them smoothly and never shows past the edges.",
    usage: `<CameraZoom regions={[{ x: 0.1, y: 0.1, width: 0.4, height: 0.3 }]} {TIMING}>
  <img src="/screenshot.png" alt="" className="h-full w-full object-cover" />
</CameraZoom>`,
    seconds: 5,
  },
  "spotlight-mask": {
    summary:
      "A spotlight for walkthroughs: everything but one area dims, and the light glides from spot to spot with a caption for each.",
    seoTitle: "Spotlight Highlight React Component | Remotion product walkthrough",
    seoDescription:
      "Spotlight parts of a screenshot or any React content in React and Remotion: the rest dims, the light moves from spot to spot with captions. For feature walkthroughs.",
    usage: `<SpotlightMask spots={[{ x: 0.1, y: 0.1, width: 0.4, height: 0.3, label: "Revenue" }]} {TIMING}>
  <img src="/screenshot.png" alt="" className="h-full w-full object-cover" />
</SpotlightMask>`,
    seconds: 4.5,
  },
  "segmented-progress": {
    summary:
      "A story-style progress bar: one segment per tip, step or chapter, each filling while its part plays.",
    seoTitle: "Segmented Progress Bar React Component | Remotion story progress",
    seoDescription:
      "An Instagram-stories-style segmented progress bar for React and Remotion: segments fill one after another, equal or weighted. For listicles, tutorials and step-by-step videos.",
    usage: `<SegmentedProgress segments={5} {TIMING} className="w-full" />`,
    seconds: 6,
  },
  "gradient-backdrop": {
    summary:
      "A background of soft color fields drifting in slow circles, in theme colors or your own, with your content on top.",
    seoTitle: "Animated Gradient Background React Component | Remotion mesh gradient",
    seoDescription:
      "An animated gradient background for React and Remotion: soft color fields drift slowly behind your titles and captions. Theme colors or any CSS color, seamless loops.",
    usage: `<GradientBackdrop colors={["primary", "accent"]} {TIMING} className="rounded-xl p-16">
  <h2 className="text-5xl font-bold">Launch week</h2>
</GradientBackdrop>`,
    seconds: 10,
  },
  "data-note": {
    summary:
      "A small pill that says where the numbers come from, or that they are sample data, so a chart never passes made-up figures off as real.",
    seoTitle: "Data Source Label React Component | Remotion sample data badge",
    seoDescription:
      "A small animated label for charts and dashboards in React and Remotion: a data source or a clear 'Sample data' note that fades in beside your numbers.",
    usage: `<DataNote text="Sample data · fictional company" {TIMING} />`,
    seconds: 0.6,
  },
};

export const catalog: CatalogEntry[] = catalogIndex.map((entry) => {
  const c = copy[entry.slug];
  if (!c) throw new Error(`catalog: no copy for ${entry.slug}`);
  return { ...entry, ...c };
});

for (const slug of Object.keys(copy)) {
  if (!catalogIndex.some((e) => e.slug === slug)) {
    throw new Error(`catalog: copy for ${slug}, which is not in catalog-index.ts`);
  }
}

export const catalogBySlug = Object.fromEntries(catalog.map((c) => [c.slug, c])) as Record<
  string,
  CatalogEntry
>;

/** Builds the copy-paste snippet for one mode. */
export function snippet(entry: CatalogEntry, mode: "web" | "remotion"): string {
  const timing =
    mode === "web"
      ? `durationMs={${Math.round(entry.seconds * 1000)}}`
      : `durationInFrames={${Math.round(entry.seconds * 30)}}`;
  const usage = entry.usage.replace("{TIMING}", timing);
  const body = usage.includes("\n")
    ? `  return (\n${usage
        .split("\n")
        .map((l) => `    ${l}`)
        .join("\n")}\n  );`
    : `  return ${usage};`;
  const fn = mode === "web" ? "Example" : "ExampleScene";
  return [
    `import { ${[entry.name, ...(entry.also ?? [])].join(", ")} } from "@framekit/kit/${mode}";`,
    "",
    ...(entry.setup ? [entry.setup, ""] : []),
    `export function ${fn}() {`,
    body,
    "}",
  ].join("\n");
}
