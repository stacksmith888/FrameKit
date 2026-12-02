# FrameKit

Animated React components that run in two modes from the same code and props:

- **Web**: live in a Next.js/React page, animating on load or when scrolled into view.
- **Video**: rendered to MP4 with [Remotion](https://remotion.dev), frame by frame, deterministically.

> Status: Phase 2. Data and text components are done; mockups, layout, brand components,
> templates, registry and the marketing site come in later phases.

## Components

| Component                   | Tier |     | Component      | Tier |
| --------------------------- | ---- | --- | -------------- | ---- |
| AnimatedCounter (`Counter`) | Free |     | WordReveal     | Free |
| BarChart                    | Free |     | Typewriter     | Free |
| LineChart                   | Pro  |     | HighlightSweep | Pro  |
| ProgressRing / Donut        | Pro  |     | TitleCard      | Pro  |
| KpiCard                     | Pro  |     | QuoteCard      | Pro  |
| ComparisonBars              | Pro  |     |                |      |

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

## Development

Requires Node 22+ and pnpm 11.

```sh
pnpm install
pnpm dev:docs          # docs site at http://localhost:3000 (web demo + Remotion Player)
pnpm dev:studio        # Remotion Studio
pnpm render:counter    # renders out/counter.mp4
# Each component demo is also a Studio composition (folder "Components"), e.g.:
pnpm --filter @framekit/studio exec remotion render BarChart ../../out/bar-chart.mp4

pnpm check             # typecheck, lint, format check, unit tests, build
pnpm test:visual       # Playwright snapshots (needs `pnpm build` and, once,
                       # `pnpm --filter @framekit/tests install:browsers`)
```

Playwright serves the docs on port 3917 (override with `FRAMEKIT_TEST_PORT`). Snapshot baselines
are per platform; generate the Linux ones in CI with `pnpm test:visual:update`.

## License note

Using the Remotion half requires your own Remotion license: free for individuals and companies of
up to 3 people; larger companies need a Remotion Company License. See
https://remotion.dev/pricing.
