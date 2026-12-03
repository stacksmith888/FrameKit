# Channel intro

A 6.5-second, 1920×1080 intro for a fictional developer YouTube channel, "Build Log". Three short
lines land word by word over an editor-like backdrop, a circular wipe opens onto the brand, and
the logo pops in with the channel name and tagline.

**Components:** `KineticHeadline` (the opener, `effect="slam"`), `WipeTransition` (circle, from one
scene to the next: it takes any React content on both sides), `LogoReveal` (an inline SVG mark).

## Change it

Everything on screen comes from `props.json`:

| Prop                     | What it does                                                        |
| ------------------------ | ------------------------------------------------------------------- |
| `headline`               | The opener; `\n` starts a new line. Keep it to three short lines.   |
| `emphasis`               | Words of the headline drawn in the brand color.                     |
| `channelName`, `tagline` | Under the logo.                                                     |
| `accent`                 | Brand color (any CSS color); replaces the theme's primary color.    |
| `theme`                  | A FrameKit preset: `light`, `dark`, `midnight`, `sunset` or `mono`. |

The mark is `BuildLogMark` in `index.tsx`: replace the SVG with yours (or pass `logo="/my-logo.svg"`
to `LogoReveal` instead of children). The display font is Space Grotesk from Google Fonts,
loaded with `@remotion/google-fonts` and set as the theme's sans font, so every component uses it.
Timing is in seconds in `index.tsx` (`useSeconds()`); the whole intro is `SECONDS` long.

## Render

```bash
pnpm examples:render channel-intro                       # out/examples/channel-intro-landscape.mp4
pnpm examples:render channel-intro --props=./my-props.json
```

In your own Remotion project: copy this folder, register the composition (see "Open in Studio"
below) and run `npx remotion render channel-intro-landscape out/intro.mp4`.

## Open in Studio

`pnpm dev:studio`, then open **Examples / motion-graphics / channel-intro-landscape**. Edit the
props in the right panel; they are checked against `schema.ts`.

To use it in another project, register it like this:

```tsx
import { Composition } from "remotion";
import { ChannelIntro, calculateMetadata } from "./channel-intro";
import { channelIntroSchema } from "./channel-intro/schema";
import props from "./channel-intro/props.json";

<Composition
  id="channel-intro-landscape"
  component={ChannelIntro}
  schema={channelIntroSchema}
  defaultProps={props}
  calculateMetadata={calculateMetadata}
  durationInFrames={195}
  fps={30}
  width={1920}
  height={1080}
/>;
```

The `example` export at the bottom of `index.tsx` is only for the FrameKit gallery; delete it
(and the `../../types` import) in your project.
