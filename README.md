# FrameKit

Animated React components that run in two modes from the same code and props:

- **Web**: live in a Next.js/React page, animating on load or when scrolled into view.
- **Video**: rendered to MP4 with [Remotion](https://remotion.dev), frame by frame, deterministically.

It is aimed at SaaS and data content: animated charts, counters, text effects, product UI
mockups, transitions and brand pieces. 6 components are free (MIT); 18 more components and 4
video templates come with a paid license (see [Pricing](#pricing-and-pro-access)).

## Install

### Web only (React / Next.js)

The free components install with the [shadcn CLI](https://ui.shadcn.com/docs/cli), which copies
the source into your project. Run `npx shadcn init` first if the project has no `components.json`.

```sh
npx shadcn add https://<your-framekit-domain>/r/counter.json
```

Free items: `counter`, `bar-chart`, `word-reveal`, `typewriter`, `browser-frame`,
`stagger-list` (list: `/r/registry.json`). Each pulls in `framekit-base` (core math, theme,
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

| Category             | Component                   | Tier |
| -------------------- | --------------------------- | ---- |
| Data & charts        | AnimatedCounter (`Counter`) | Free |
|                      | BarChart                    | Free |
|                      | LineChart                   | Pro  |
|                      | ProgressRing / Donut        | Pro  |
|                      | KpiCard                     | Pro  |
|                      | ComparisonBars              | Pro  |
| Text & titles        | WordReveal                  | Free |
|                      | Typewriter                  | Free |
|                      | HighlightSweep              | Pro  |
|                      | TitleCard                   | Pro  |
|                      | QuoteCard                   | Pro  |
| Product UI mockups   | BrowserFrame                | Free |
|                      | PhoneFrame                  | Pro  |
|                      | TypingInput                 | Pro  |
|                      | AnimatedCursor              | Pro  |
|                      | ToastPop                    | Pro  |
|                      | CodeTyper                   | Pro  |
| Layout & transitions | StaggerList                 | Free |
|                      | GridReveal                  | Pro  |
|                      | Enter                       | Pro  |
|                      | WipeTransition              | Pro  |
|                      | SplitCompare                | Pro  |
| Brand                | LogoReveal                  | Pro  |
|                      | LowerThird                  | Pro  |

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

## Video templates (Pro)

Four ready-made videos in `apps/studio/src/templates/`, built only from kit components. Each
takes one typed props object (a Zod schema, editable in Remotion Studio) and renders in three
formats at 30 fps: vertical 1080×1920, square 1080×1080 and landscape 1920×1080.

| Template        | Length  | Scenes                                                                            | Render                     |
| --------------- | ------- | --------------------------------------------------------------------------------- | -------------------------- |
| ProductLaunch   | 30–45 s | title → browser demo (typed prompt, cursor clicks, toast) → features → logo + CTA | `pnpm render:launch`       |
| StatsRecap      | 20–30 s | month title → KPI cards → bar chart → line chart → close                          | `pnpm render:stats`        |
| Changelog       | 20–40 s | "What's new in vX.Y" → tagged change list → toast / phone highlights → outro      | `pnpm render:changelog`    |
| TestimonialReel | 15–30 s | title → 2–3 quotes with highlighted phrases and a lower third → outro             | `pnpm render:testimonials` |

Each render command writes `out/<name>-vertical.mp4`, `-square.mp4` and `-landscape.mp4`:

```sh
pnpm render:launch --format=vertical                     # one format only
pnpm render:stats --props=./my-stats.json                # your own props, checked by the schema
pnpm render:changelog --frames=0-59                      # a 2-second clip
FRAMEKIT_RENDER_CONCURRENCY=2 pnpm render:testimonials   # fewer parallel frames (low memory)
```

The video length follows the props (more changelog entries make a longer changelog). Sample props
use fake data for "Acme Analytics" and placeholder images in `apps/studio/public/templates/`
(regenerate with `pnpm --filter @framekit/studio gen:placeholders`). Image props take a URL, an
absolute path, or a path inside `public/`.

## Pricing and Pro access

| Tier     | Price | What you get                                                |
| -------- | ----- | ----------------------------------------------------------- |
| Free     | $0    | 6 components, MIT                                           |
| Personal | $79   | all 24 components                                           |
| Pro      | $149  | all 24 components + the 4 video templates + 5 theme presets |
| Team     | $349  | everything in Pro, for up to 10 developers                  |

Payments are handled by an external checkout; this repo only links to it. Set the checkout
links as environment variables for the docs site (buttons fall back to the waitlist when unset):

```sh
NEXT_PUBLIC_CHECKOUT_URL_PERSONAL=https://...
NEXT_PUBLIC_CHECKOUT_URL_PRO=https://...
NEXT_PUBLIC_CHECKOUT_URL_TEAM=https://...
```

**Pro access is a private GitHub repository.** After each purchase, invite the buyer's GitHub
account to the private FrameKit repo by hand, as a collaborator with read access. The repo
holds the source of every component and template. Pro registry items are built by
`pnpm --filter @framekit/docs gen:registry` into `apps/docs/.registry/pro-out/r/`, which is
git-ignored and never copied to `public/`, so they are not served by the docs site. Buyers can
install Pro items from a local checkout with a relative path (absolute Windows paths are not
accepted), e.g. `npx shadcn add ../framekit/apps/docs/.registry/pro-out/r/line-chart.json`, or
use `packages/kit` directly. Pro items depend on `framekit-base` from the public site
(`NEXT_PUBLIC_SITE_URL` at build time). The registry build fails if a free item would include Pro code.

## Docs site

`apps/docs` is the marketing and docs site: landing page, `/components/<slug>`,
`/templates/<slug>` (Player preview, props schema, render commands), `/pricing`, `/license`,
sitemap, robots and Open Graph images. Environment variables:

| Variable                           | Default                 | Purpose                                                                |
| ---------------------------------- | ----------------------- | ---------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`             | `http://localhost:3000` | Canonical URLs, sitemap, registry dependency URLs                      |
| `NEXT_PUBLIC_CHECKOUT_URL_*`       | unset                   | Checkout links (see above)                                             |
| `WAITLIST_PROVIDER`                | `json`                  | `json` (file) or `webhook`                                             |
| `WAITLIST_FILE`                    | `data/waitlist.json`    | File for the `json` provider (dev)                                     |
| `WAITLIST_WEBHOOK_URL` / `_SECRET` | unset                   | POST target for the `webhook` provider (secret sent as a bearer token) |

### Playground

`/playground` (code in `apps/docs/src/playground`) previews every component and template on the
web and in the Remotion Player, side by side, with controls generated from the Zod schemas. It
exports Web / Remotion / props JSON / install / render code (`codegen.ts`) and keeps a share link
in the address bar (`?s=`, `share.ts`). Each item's code is loaded only when it is selected.

- **Gating** lives in `gating.ts`. Pro items can be previewed and edited, but their code is never
  generated in the browser, and their video preview carries a "FrameKit Pro preview" watermark.
- **Analytics** in `analytics.ts` are typed and do nothing until you call `setAnalyticsSink()`.
  The events are `playground_open`, `item_select`, `prop_change` (throttled per prop),
  `view_change`, `code_copy`, `share_click` and `unlock_click`. They carry ids and choices,
  never prop values.

The waitlist form posts to `/api/waitlist`. Providers implement one `add(entry)` method in
`apps/docs/src/lib/waitlist.ts`; add your own there. On serverless hosts the file provider does
not persist, so use `webhook` (or a custom provider) in production.

## Development

Requires Node 22+ and pnpm 11.

```sh
pnpm install
pnpm dev:docs          # docs site at http://localhost:3000 (web demo + Remotion Player)
pnpm dev:studio        # Remotion Studio: component demos + the 12 template compositions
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

The free components are MIT. Paid licenses allow unlimited personal and client projects; what you
make belongs to you; FrameKit itself may not be resold or redistributed as a kit, template pack or
library. The full text in plain language is at `/license` on the docs site.
