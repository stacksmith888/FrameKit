# Podcast audiogram

A clip from a fictional podcast, The Slow Build, made for social feeds: the show's cover (drawn
in SVG), the episode, a waveform that moves with the audio, captions with the spoken word in a
pill, and the speaker's name. 1080×1080 and 1080×1920; the length follows the transcript
(18.1 s with the sample).

**Components:** `AudioWaveform`, `Captions`, `LowerThird`, `Enter`.

## Audio

No audio ships: there's no suitable public-domain clip of this conversation, so with
`audio: null` the example is silent and the waveform is drawn from the transcript's timings
(`samplesFromWords` from `@framekit/kit/core`): an illustration, not the real loudness. Set `audio`
to your clip, a file in `public/` (e.g. `"clip.mp3"`) or a URL, and it plays with `<Audio>`
from `@remotion/media` while `AudioWaveform` reads its real loudness. Transcribe the clip (e.g.
with Whisper) for `transcript`.

## Change it

| Prop              | What it does                                   |
| ----------------- | ---------------------------------------------- |
| `show`            | The show's name; the cover shows its initials. |
| `episode`         | The episode line.                              |
| `speaker`         | Name and role in the lower third.              |
| `audio`           | The clip, or `null` for silent.                |
| `transcript`      | The words and their times (ms), Whisper-style. |
| `accent`, `theme` | Cover and waveform color, FrameKit preset.     |

## Render

```bash
pnpm examples:render podcast-audiogram              # 1:1
pnpm examples:render podcast-audiogram --all-sizes  # and 9:16
```

## Open in Studio

`pnpm dev:studio`, then **Examples / social-captions / podcast-audiogram-square** (or
`-vertical`). The `example` export in `index.tsx` is only for the FrameKit gallery. The
Audiogram template (`/templates/audiogram` on the docs site) does a similar clip with props only.
