# Event countdown

A square teaser for a launch or event: "Launch in" with the date, a big countdown that ticks
from 10 to 1 (one number per second, in a ring that drains each second), a ticker of what's
coming along the bottom, and a closing card with the call to action. 1080×1080, 12 seconds with
the sample props. "Tidepool" is a fictional product.

**Components:** `AnimatedCounter` (the countdown), `TitleCard` (brand, headline and date),
`TickerMarquee` (the "Coming" strip), `KineticHeadline` (the closing line).

How the countdown steps: `AnimatedCounter` counts linearly from `countFrom + 0.499` down to `0.5`
over `countFrom` seconds with no decimals, so each whole number shows for exactly one second.

## Change it

| Prop                        | What it does                                                                     |
| --------------------------- | -------------------------------------------------------------------------------- |
| `brand`, `headline`, `date` | The title card at the top; `date` is shown as written.                           |
| `countFrom`                 | Where the countdown starts (3 to 30); the video is `countFrom + 2` seconds long. |
| `finalHeadline`, `cta`      | The closing card and its button (label and URL).                                 |
| `ticker`                    | The items scrolling along the bottom.                                            |
| `accent`, `theme`           | Ring and button color, and FrameKit preset.                                      |

## Render

```bash
pnpm examples:render event-countdown
```

## Open in Studio

`pnpm dev:studio`, then **Examples / motion-graphics / event-countdown-square**. The `example`
export in `index.tsx` is only for the FrameKit gallery.
