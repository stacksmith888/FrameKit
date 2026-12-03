# Tips listicle

"3 tips for faster React apps" as a 30-second vertical clip: the title, then each tip in turn
with its number, a line of explanation and a line of code, a progress bar along the top that
fills tip by tip, captions of the voice-over at the bottom, and a recap of all three.
1080×1920.

The tips are real React advice: `React.memo` skips re-rendering a component whose props didn't
change, `React.lazy` with `Suspense` loads a component's code the first time it renders, and
virtualizing a long list renders only the rows on screen.

**Components:** `KineticHeadline` (title and tip titles), `StaggerList` (the recap), `Captions`,
`Enter`. The progress bar is `SegmentedProgress` in `index.tsx`.

## Audio

No audio ships: `narration` is a sample script with sample timings (about 29 s). Record it and
replace the timings with your recording's transcript, then add `<Audio>` from `@remotion/media`.

## Change it

| Prop                | What it does                                                                   |
| ------------------- | ------------------------------------------------------------------------------ |
| `title`, `emphasis` | The opening title and the words colored in it.                                 |
| `tips`              | 2 to 5 tips: `title`, `detail`, optional `code`. Each gets 7.5 s.              |
| `outro`             | The line under the recap.                                                      |
| `narration`         | The voice-over's words and times; it must end before the video does (checked). |
| `accent`, `theme`   | Highlight color and FrameKit preset.                                           |

The video is `4 + 7.5 × tips + 3.5` seconds long.

## Render

```bash
pnpm examples:render tips-listicle
```

## Open in Studio

`pnpm dev:studio`, then **Examples / social-captions / tips-listicle-vertical**. The `example`
export in `index.tsx` is only for the FrameKit gallery.
