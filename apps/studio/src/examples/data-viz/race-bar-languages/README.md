# Language race

A bar chart race: ten fictional programming languages compete over ten years for the share of
new projects that use them. The top eight bars overtake each other year by year, then a closing
card names the leader and counts up its share. 1920×1080, 24 seconds with the sample props.

All of it is **sample data**: the languages are invented and so are the numbers, and the video
says so in a label that stays on screen the whole time (`dataNote`). Replace them with real
figures and a source before you publish anything that looks like a fact.

**Components:** `RaceBarChart` (the race), `KineticHeadline` (the leader), `AnimatedCounter`
(its share), `DataNote` (the sample-data label), `Enter` (the title).

## Change it

| Prop                | What it does                                                                       |
| ------------------- | ---------------------------------------------------------------------------------- |
| `periods`           | The steps of the race, e.g. years (2 to 20).                                       |
| `series`            | Each competitor: `name`, one value per period (checked), and an optional `color`.  |
| `top`               | How many bars are on screen.                                                       |
| `secondsPerPeriod`  | Time per step; the video is `1.5 + (periods − 1) × secondsPerPeriod + 4.5` s long. |
| `title`, `subtitle` | The header; `subtitle` says what the numbers measure.                              |
| `suffix`            | After every number, e.g. `%`.                                                      |
| `dataNote`          | The label in the corner: where the data comes from, or that it is sample data.     |
| `accent`, `theme`   | The highlight color and FrameKit preset.                                           |

The leader on the closing card is worked out from the data: the largest value in the last period.

## Render

```bash
pnpm examples:render race-bar-languages
```

## Open in Studio

`pnpm dev:studio`, then **Examples / data-viz / race-bar-languages-landscape**. The `example`
export in `index.tsx` is only for the FrameKit gallery.
