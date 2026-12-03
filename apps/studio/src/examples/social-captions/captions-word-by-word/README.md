# Word-by-word captions

A vertical clip of captions only: the transcript plays three short lines at a time, in capitals,
with the word being spoken in a pill, over a slowly drifting gradient. The kind of captions
Reels, Shorts and TikTok viewers watch with the sound off. 1080×1920; the length follows the
transcript (23.4 s with the sample).

The transcript is Whisper-style JSON in `props.json`: one `{ text, startMs, endMs }` per word,
the shape `@remotion/openai-whisper` and `@remotion/install-whisper-cpp` give you (their
`toCaptions()` output). `toCaptionWords()` from `@framekit/kit/core` turns it into the kit's
caption words. The text is an original sample monologue, and the screen says so; no emoji.

**Components:** `Captions` (`activeStyle="pill"`), `Enter`. The background is
`GradientBackdrop` in `index.tsx`.

## Audio

No audio ships: the transcript's timings are a sample reading pace. Record it (about 22 s) or
transcribe your own clip, put it in `public/`, and add `<Audio src={staticFile("clip.mp3")} />`
from `@remotion/media`. Keep the word times from that recording's transcript.

## Change it

| Prop         | What it does                                                  |
| ------------ | ------------------------------------------------------------- |
| `transcript` | The words and their times (checked: times only move forward). |
| `channel`    | The account name at the top.                                  |
| `note`       | Small print under it (empty to hide).                         |
| `accent`     | The pill's color.                                             |
| `gradient`   | The three background colors.                                  |

Safe area: nothing in the top 250 px or the bottom 420 px, where the apps draw their UI.

## Render

```bash
pnpm examples:render captions-word-by-word
```

## Open in Studio

`pnpm dev:studio`, then **Examples / social-captions / captions-word-by-word-vertical**. The
`example` export in `index.tsx` is only for the FrameKit gallery.
