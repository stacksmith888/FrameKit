# Interview lower thirds

Name titles for an interview or podcast video: each speaker's lower third slides in at the time
set in the props, stays up while they talk, then slides away. A small show and episode tag sits
in the corner throughout. 1920×1080, 20 seconds with the sample props.

**Components:** `LowerThird` (one per speaker, left or right), `Enter` (wraps the show tag: it
fades and rises in any content).

**Footage:** set `footage` to your video (a URL, or a file in the studio's `public/` folder) and
it plays full frame with `<OffthreadVideo>`. Without it, a drawn placeholder set stands in: a
lit wall, soft lights and a figure, with a new camera angle just before each speaker's title.
Nothing in it is real footage.

## Change it

| Prop              | What it does                                                                                                                                                                |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `speakers`        | `name`, `role`, `fromSeconds`, `toSeconds` and the `side` of the frame the title sits on. Titles must not overlap and must stay up at least 2.5 s (checked by `schema.ts`). |
| `show`            | The corner tag: show name and episode.                                                                                                                                      |
| `durationSeconds` | Length of the video (match it to your footage).                                                                                                                             |
| `footage`         | Your interview video; empty for the placeholder.                                                                                                                            |
| `accent`, `theme` | The title bar color and FrameKit preset.                                                                                                                                    |

The speakers in the sample are fictional.

## Render

```bash
pnpm examples:render interview-lower-thirds
```

To put the titles over footage in another editor instead, render them on a transparent
background: remove the placeholder and render ProRes 4444 with an alpha channel
(`--codec=prores --prores-profile=4444 --pixel-format=yuva444p10le`).

## Open in Studio

`pnpm dev:studio`, then **Examples / motion-graphics / interview-lower-thirds-landscape**. The
`example` export in `index.tsx` is only for the FrameKit gallery.
