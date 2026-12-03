# FrameKit

Animated React components that run in two modes from the same code and props:

- **Web**: live in a Next.js/React page, animating on load or when scrolled into view.
- **Video**: rendered to MP4 with [Remotion](https://remotion.dev), frame by frame, deterministically.

It is aimed at SaaS and data content: animated charts, counters, text effects, product UI
mockups, transitions and brand pieces. All 45 components (24 core, 18 in [Pack 2](#pack-2) and 3 [from the examples](#from-the-examples)),
the 12 video templates and the automation tools (CLI and GitHub Action) are free (see
[License note](#license-note)).

## Install

### Web only (React / Next.js)

Every component installs with the [shadcn CLI](https://ui.shadcn.com/docs/cli), which copies
the source into your project. Run `npx shadcn init` first if the project has no `components.json`.

```sh
npx shadcn add https://<your-framekit-domain>/r/counter.json
```

Every component is an item, named by its slug (`counter`, `area-chart`, …; list:
`/r/registry.json`). Each pulls in `framekit-base` (core math, theme,
hooks, `framekit.css`) once; files that are already there and identical are skipped. Files go to
`components/framekit/`. Then add the theme to your global CSS after Tailwind v4:

```css
@import "tailwindcss";
@import "../components/framekit/framekit.css"; /* path relative to this CSS file */
```

```tsx
import { Counter } from "@/components/framekit/web/Counter";
import { ThemeProvider } from "@/components/framekit/theme/ThemeProvider";

<ThemeProvider theme="dark">
  <Counter from={0} to={128400} prefix="$" durationMs={2000} trigger="inView" />
</ThemeProvider>;
```

The `web/` files never import `remotion`. The item also adds the `remotion/` adapter and lists
`remotion` as a dependency; if you only need the web half you can delete the `remotion/` folder
and uninstall it.

### With Remotion (video)

Install `remotion` (and `@remotion/cli` for rendering) in your Remotion project, then use the
`remotion/` adapters with the same props, timed in frames:

```tsx
import { Counter } from "@/components/framekit/remotion/Counter";
<Counter from={0} to={128400} prefix="$" durationInFrames={60} delayInFrames={9} />;
```

Using the Remotion half requires your own Remotion license (see [License note](#license-note)).

## Components

| Category             | Component                   |
| -------------------- | --------------------------- |
| Data & charts        | AnimatedCounter (`Counter`) |
|                      | BarChart                    |
|                      | LineChart                   |
|                      | ProgressRing / Donut        |
|                      | KpiCard                     |
|                      | ComparisonBars              |
| Text & titles        | WordReveal                  |
|                      | Typewriter                  |
|                      | HighlightSweep              |
|                      | TitleCard                   |
|                      | QuoteCard                   |
| Product UI mockups   | BrowserFrame                |
|                      | PhoneFrame                  |
|                      | TypingInput                 |
|                      | AnimatedCursor              |
|                      | ToastPop                    |
|                      | CodeTyper                   |
| Layout & transitions | StaggerList                 |
|                      | GridReveal                  |
|                      | Enter                       |
|                      | WipeTransition              |
|                      | SplitCompare                |
| Brand                | LogoReveal                  |
|                      | LowerThird                  |

### Pack 2

Pack 2 (kit 0.2.0) adds 18 components and 8 templates for year-end, data, audio and product
videos, built the same way and free like the rest. Nothing in the core set changed. The docs site
has a What's new page (`/whats-new`), and its gallery and playground have a
Pack 2 filter. See [CHANGELOG.md](CHANGELOG.md).

| Category      | Component           | What it does                                                                              |
| ------------- | ------------------- | ----------------------------------------------------------------------------------------- |
| Data & charts | ContributionHeatmap | Calendar heatmap of daily counts that fills in while the total counts                     |
|               | AreaChart           | Stacked or overlapping areas rising from the baseline                                     |
|               | Sparkline           | Small trend line without axes, for cards and tables                                       |
|               | RaceBarChart        | Bars race through the periods, overtaking each other                                      |
|               | FunnelChart         | Stages grow in from the top with the conversion between them                              |
|               | Leaderboard         | Ranked rows with counting values, movement arrows and a highlight                         |
|               | MapPins             | Pins drop onto a world or regional map, with optional routes (Natural Earth data)         |
|               | Captions            | Word-by-word captions from a timed transcript, the spoken word highlighted                |
|               | KineticHeadline     | A headline whose words land one by one, emphasized words in color with an underline       |
|               | TickerMarquee       | A strip of items scrolling past in a seamless loop, with a fixed tag                      |
|               | AudioWaveform       | Bars that follow an audio track's loudness, live or as the whole track with a playhead    |
|               | ChatConversation    | A chat where user messages pop in and assistant replies type, then stream word by word    |
|               | TerminalTyper       | Commands type out in a terminal and print colored output                                  |
|               | NotificationStack   | Notifications arrive one by one, pushing older ones into a stack                          |
|               | DashboardMockup     | A generic app dashboard whose panels hold any content, e.g. kit charts                    |
|               | SocialPostCard      | A generic social post: text reveals, counts tick up, the like pops (no platform branding) |
|               | CameraZoom          | Zooms and pans over its content from region to region, never past the edges               |
|               | SpotlightMask       | Dims everything but one area and moves the light from spot to spot with captions          |

### From the examples

Three components first built for the [examples gallery](#examples-gallery), now in the kit, plus
Captions' `mode="char"` (typewriter captions) and the core helpers `cursorClickTimes`,
`samplesFromWords`, `boundsAround` and `parseCsv`.

| Category             | Component         | What it does                                                             |
| -------------------- | ----------------- | ------------------------------------------------------------------------ |
| Layout & transitions | SegmentedProgress | A story-style progress bar: one segment per part, filling while it plays |
|                      | GradientBackdrop  | Soft color fields drifting in slow circles behind its content            |
| Text & titles        | DataNote          | A small pill that names the data source or says "Sample data"            |

Components compose: put an `AnimatedCursor` inside a `BrowserFrame`, wrap anything in `Enter`,
or pass any React content as `StaggerList` / `GridReveal` items.

Every component is exported from both `@framekit/kit/web` and `@framekit/kit/remotion` under the
same name, with the same props (plus the timing props of its mode). The docs site has a page per
component at `/components/<slug>` with a live web demo, a Remotion Player demo, the props table
(generated from the TypeScript types) and copy-paste code.

## How a component is built

```
packages/kit/src/
  core/<name>.ts          pure (progress 0..1, props) => state. No React, DOM or Remotion.
  views/<Name>View.tsx    shared markup; draws ONE state for a given progress.
  web/<Name>.tsx          progress from useWebProgress() (requestAnimationFrame + IntersectionObserver)
  remotion/<Name>.tsx     progress from the current frame
```

`packages/kit/src/schemas/<name>.schema.ts` holds each component's Zod prop schema (exported from
`@framekit/kit/schemas`, which needs `zod` and `@remotion/zod-types`). A schema's `.default()`
values are the component's own defaults (a test renders each View both ways to prove it), and
`defaults` holds realistic sample props. Remotion Studio's "Props" folder edits every component
through these schemas, and the docs playground builds its controls from them.

Views never animate themselves: no CSS transitions or keyframes, no timers, no `Date.now()`, no
`Math.random()` (use `random(seed)` from `core/random`). Lint rules and the `purity` and
`boundaries` tests enforce this, including that `@framekit/kit/web` never imports `remotion`.

## Usage

```tsx
// Web
import { Counter } from "@framekit/kit/web";
<Counter from={0} to={128400} prefix="$" durationMs={2000} trigger="inView" />;

// Remotion
import { Counter, useSeconds } from "@framekit/kit/remotion";
const s = useSeconds();
<Counter from={0} to={128400} prefix="$" durationInFrames={s(2)} delayInFrames={s(0.3)} />;
```

Styles: Tailwind v4 plus CSS variables. In your CSS:

```css
@import "tailwindcss";
@import "@framekit/kit/framekit.css";
```

Wrap content in `<ThemeProvider theme="dark">` (presets: `light`, `dark`, `midnight`, `sunset`,
`mono`, or pass your own theme object). The same theme restyles web and video.

Fonts: themes use Inter and JetBrains Mono. On the web, load them with `next/font` using the
variables `--font-inter` and `--font-jetbrains-mono`; in Remotion, load them with
`@remotion/google-fonts` (see `apps/studio/src/fonts.ts`).

## Video templates

Twelve ready-made videos in `apps/studio/src/templates/`, built only from kit components. Each
takes one typed props object (a Zod schema, editable in Remotion Studio) and renders in three
formats at 30 fps: vertical 1080×1920, square 1080×1080 and landscape 1920×1080.

| Template             | Length           | Scenes                                                                                                                               | Render                     |
| -------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------- |
| ProductLaunch        | 30–45 s          | title → browser demo (typed prompt, cursor clicks, toast) → features → logo + CTA                                                    | `pnpm render:launch`       |
| StatsRecap           | 20–30 s          | month title → KPI cards → bar chart → line chart → close                                                                             | `pnpm render:stats`        |
| Changelog            | 20–40 s          | "What's new in vX.Y" → tagged change list → toast / phone highlights → outro                                                         | `pnpm render:changelog`    |
| TestimonialReel      | 15–30 s          | title → 2–3 quotes with highlighted phrases and a lower third → outro                                                                | `pnpm render:testimonials` |
| YearInReview         | 30–60 s          | year title → KPIs with sparklines → area chart → commit heatmap → highlights → thanks (Pack 2)                                       | `pnpm render:year`         |
| MilestoneCelebration | 12–25 s          | count-up with confetti → headline → map of places (optional) → thanks (Pack 2)                                                       | `pnpm render:milestone`    |
| Audiogram            | 8–60 s           | podcast clip: cover, waveform from the audio, word-by-word captions → listen CTA (Pack 2)                                            | `pnpm render:audiogram`    |
| SpeakerAnnouncement  | 15–20 s          | kinetic intro → speaker photo, lower third, talk title, topics ticker → date and place → sign-up CTA (Pack 2)                        | `pnpm render:speaker`      |
| FeatureSpotlight     | 15–25 s          | feature headline → spotlight on each part of the screenshot → camera tour with captions → CTA (Pack 2)                               | `pnpm render:feature`      |
| AIProductDemo        | 18–30 s          | headline → streaming chat → dashboard it built → terminal commands → CTA (Pack 2)                                                    | `pnpm render:aidemo`       |
| AppPreview           | 15–30 s          | app icon and tagline → phone screens with captions → notifications → user review → get-the-app CTA; vertical first (Pack 2)          | `pnpm render:app`          |
| LaunchDayKit         | ~30 s + 5 stills | launch headline → product → camera tour of the screenshot → features → testimonial → CTA, plus five 1270×760 gallery stills (Pack 2) | `pnpm render:launchkit`    |

Each render command writes `out/<name>-vertical.mp4`, `-square.mp4` and `-landscape.mp4`:

```sh
pnpm render:launch --format=vertical                     # one format only
pnpm render:stats --props=./my-stats.json                # your own props, checked by the schema
pnpm render:changelog --frames=0-59                      # a 2-second clip
FRAMEKIT_RENDER_CONCURRENCY=2 pnpm render:testimonials   # fewer parallel frames (low memory)
pnpm render:launchkit --format=none                      # only the five launch stills
```

`pnpm render:launchkit` also writes the five 1270×760 stills as `out/launchkit-still-1.png` to
`-5.png` (the `LaunchDayKit-Stills` composition, one frame per still).

AppPreview is made for social feeds and your own site. App stores set their own rules for preview
videos (sizes per device, length limits, what may appear on screen); check the current store
guidelines before uploading one there.

The video length follows the props (more changelog entries make a longer changelog). Sample props
use fake data for "Acme Analytics" and placeholder images in `apps/studio/public/templates/`
(regenerate with `pnpm --filter @framekit/studio gen:placeholders`). Image props take a URL, an
absolute path, or a path inside `public/`.

## Examples gallery

Finished sample videos in `apps/studio/src/examples/<category>/<id>/`, each with `index.tsx` (the
composition, using the kit through `@framekit/kit/remotion` as your own code would), `schema.ts`
(Zod), `props.json` (sample data) and a README. They are listed in
`apps/studio/src/examples/catalog.ts` and shown at `/examples` on the docs site: 18 examples in
five categories (motion graphics, data viz, product demos, social captions, personalized).
Brands, people and data in them are fictional, and invented numbers are labeled "Sample data"
in the videos. No audio ships; the examples that would have a voice-over list it as missing.

```bash
pnpm examples:render channel-intro              # out/examples/channel-intro-landscape.mp4
pnpm examples:render kinetic-quote --all-sizes  # every size it has
pnpm examples:render --category=data-viz --frames=0-59 --offline   # 2-second clips, as CI does
pnpm examples:media                             # re-render the gallery's posters and previews
pnpm examples:batch year-in-review-batch --limit 10   # one video per CSV row -> out/<id>/
```

`examples:batch` bundles once, validates every row with the example's Zod schema, renders each
with `@remotion/renderer`, skips videos already rendered (`--force` to redo), carries on past
failures, and writes `out/<id>/manifest.json`. Rendering many videos is an automation under
Remotion's license: free for individuals and companies up to 3 people; larger companies need a
Remotion Company License (https://remotion.dev/pricing). `live-weather-api` calls the free
Open-Meteo API (non-commercial use only); `--offline` uses its recorded response.

In Remotion Studio (`pnpm dev:studio`) they are under **Examples / &lt;category&gt;**.

## Automation (CLI)

`packages/cli` (`@framekit/cli`, command `framekit`) turns a GitHub release's notes into the
Changelog video in all three sizes, with your brand from `.framekit.json`, on your own machine or
CI runner, and a month's or a year's numbers (GitHub, Stripe, Plausible) into the Stats Recap or
Year in Review video (`framekit render stats`, `framekit render year --year 2026`). No key or
account is needed, and release notes and metrics never leave the machine. See
`packages/cli/README.md`.

```sh
pnpm --filter @framekit/studio build && pnpm --filter @framekit/cli build
node packages/cli/dist/bin.js render changelog --release v2.4.0   --notes-file packages/cli/test/fixtures/github-generated.md --bundle apps/studio/build
node packages/cli/dist/bin.js doctor
```

## Paid plans (switched off)

Everything is free. The store that sold Pro and Team licenses is still in the code, switched
off: `NEXT_PUBLIC_PAID_PLANS` (unset by default; see `apps/docs/src/lib/plans.ts`) turns it back
on. While it is off, every item is free in the registry and the playground, the templates zip is
public (`/downloads/framekit-templates.zip`), and the paid pages and endpoints (`/pricing`,
`/account`, checkout, webhooks, license, private registry) answer 404 and are not linked.

With it on: prices, seats and entitlements are in `apps/docs/src/lib/pricing.ts`; selling goes
through [Polar](https://polar.sh) (merchant of record) behind a `PaymentProvider` interface
(`apps/docs/src/server/payments/`); a signed webhook creates the license and emails the key,
which unlocks the private registry, GitHub access and `/account`. The site's copy is written for
the free site, so review it before turning paid plans back on.

**Data** (paid plans only) is stored in Postgres through Drizzle, with migrations committed in `apps/docs/drizzle/`.
Development, tests and CI use an embedded Postgres (PGlite) when `DATABASE_URL` is unset, so a
fresh clone needs no database server.

## Docs site

`apps/docs` is the marketing and docs site: landing page, `/components/<slug>`,
`/templates/<slug>` (Player preview, props schema, render commands), `/examples/<id>` (Player
preview, full source, render commands), `/try`, `/automation`,
`/license`, sitemap, robots and Open Graph images, plus the store (switched off; see
[Paid plans](#paid-plans-switched-off)). Every environment variable is listed, with what it does, in
[`apps/docs/.env.example`](apps/docs/.env.example); copy it to `apps/docs/.env.local` for
development. Without any of them the site runs locally with an embedded database and emails
saved to `apps/docs/.dev-emails/`.

The waitlist form ("Get updates") posts to `/api/waitlist`. Providers implement one `add(entry)`
method in `apps/docs/src/lib/waitlist.ts`; add your own there. On serverless hosts the file
provider does not persist, so use `webhook` (or a custom provider) in production.

### Playground

`/playground` (code in `apps/docs/src/playground`) previews every component and template on the
web and in the Remotion Player, side by side, with controls generated from the Zod schemas. It
exports Web / Remotion / props JSON / install / render code (`codegen.ts`) and keeps a share link
in the address bar (`?s=`, `share.ts`). Each item's code is loaded only when it is selected.

- **Gating** lives in `gating.ts`. Only with paid plans on: Pro items can be previewed and
  edited, but their code is never generated in the browser, and their video preview carries a
  "FrameKit Pro preview" watermark. With them off (the default), every item is unlocked.
- **Analytics** in `analytics.ts` are typed and do nothing until you call `setAnalyticsSink()`.
  The events are `playground_open`, `item_select`, `prop_change` (throttled per prop),
  `view_change`, `code_copy`, `share_click` and `unlock_click`. They carry ids and choices,
  never prop values.

## Development

Requires Node 22+ and pnpm 11.

```sh
pnpm install
pnpm dev:docs          # docs site at http://localhost:3000 (web demo + Remotion Player)
pnpm dev:studio        # Remotion Studio: component demos + the 15 template compositions
pnpm render:launch     # out/launch-{vertical,square,landscape}.mp4 (also render:stats,
                       # render:changelog, render:testimonials; see Video templates)
pnpm render:counter    # renders out/counter.mp4
# Each component demo is also a Studio composition (folder "Components"), e.g.:
pnpm --filter @framekit/studio exec remotion render BarChart ../../out/bar-chart.mp4

pnpm check             # typecheck, lint, format check, unit tests, build
pnpm test:visual       # Playwright snapshots (needs `pnpm build` and, once,
                       # `pnpm --filter @framekit/tests install:browsers`)
```

Playwright serves the docs on port 3917 (override with `FRAMEKIT_TEST_PORT`). Snapshot baselines
are per platform. CI (`.github/workflows/ci.yml`) runs typecheck, lint, format check, unit tests,
the build, the Playwright suite and a 2-second render of each template. Linux baselines that are
missing are written on the first CI run and uploaded as the `linux-snapshots` artifact; commit them
to `tests/specs/__snapshots__/`.

## License note

Using the Remotion half requires your own Remotion license: free for individuals and companies up
to 3 people; larger companies need a Remotion Company License. See https://remotion.dev/pricing.

Everything is free to use in unlimited personal and client projects; six components, the CLI and
the GitHub Action are MIT. What you make belongs to you; FrameKit itself may not be resold or
redistributed as a kit, template pack or library. The full text in plain language is at `/license` on the docs site.
