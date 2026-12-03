# Kinetic quote

A public-domain quote set as kinetic typography, one line at a time, each line's words landing
while they are spoken. The timing comes from a word-level transcript, the same format Whisper
writes, so the video lines up with a narration. Running captions follow along at the bottom, and
a closing card sweeps a highlight over the key phrase and cites the source.

Renders in 1080×1920 (vertical) and 1920×1080 (landscape). The length follows the transcript:
18.7 seconds with the sample.

**Components:** `KineticHeadline` (`effect="mask"`, one per line), `Captions` (the transcript,
spoken word highlighted), `HighlightSweep` (the closing line).

**The quote:** Henry David Thoreau, _Walden_ (1854), chapter 2, "Where I Lived, and What I Lived
For". Public domain. It is cited on screen for the whole video.

**Audio:** the example is silent. The transcript's timings are a sample reading pace. To add a
voice, record (or license) a narration, transcribe it with word timestamps (for example
`@remotion/install-whisper-cpp` with `tokenLevelTimestamps: true`, then `toCaptions`), paste the
words into `transcript`, and add `<Audio src={staticFile("narration.mp3")} />` from
`@remotion/media` to `KineticQuote`.

## Change it

| Prop               | What it does                                                                                                                                                                                                    |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lines`            | The quote in on-screen lines, with words to `emphasize`. Together the lines must be exactly the transcript's words (punctuation and case aside): `schema.ts` checks this and names the first word that differs. |
| `transcript`       | `{ text, startMs, endMs }` per word. Each line stays up until the next one starts; the schema rejects a line shorter than 1.5 s.                                                                                |
| `closing`          | The last card's text and the phrases swept in the accent color.                                                                                                                                                 |
| `author`, `source` | The attribution, shown at the top and on the closing card.                                                                                                                                                      |
| `closingSeconds`   | How long the closing card stays.                                                                                                                                                                                |
| `accent`, `theme`  | Emphasis color and FrameKit preset.                                                                                                                                                                             |

The serif is Fraunces from Google Fonts (`@remotion/google-fonts/Fraunces`).

## Render

```bash
pnpm examples:render kinetic-quote --all-sizes   # vertical and landscape
```

## Open in Studio

`pnpm dev:studio`, then **Examples / motion-graphics / kinetic-quote-vertical** (or
`-landscape`). The `example` export in `index.tsx` is only for the FrameKit gallery.
