# Typewriter captions

The same transcript as [captions-word-by-word](../captions-word-by-word/), typed out
character by character: each word's letters appear across the time it's spoken, the current
word in the accent color, with a caret that blinks while nobody speaks. Monospace (JetBrains
Mono), left-aligned, over a drifting gradient. 1080×1920; 23.4 s with the sample.

It's the kit's `Captions` with `mode="char"`, so both examples break lines the same way. Words
keep their full width while they type (the untyped letters are invisible), so lines never
reflow.

**Components:** `Captions` (`mode="char"`, `align="start"`), `GradientBackdrop`, `Enter`, and
`toCaptionWords` from `@framekit/kit/core`.
Fonts: JetBrains Mono from Google Fonts (`@remotion/google-fonts`).

## Audio

No audio ships, as in captions-word-by-word: add your recording with `<Audio>` from
`@remotion/media` and use its transcript.

## Change it

Same props as captions-word-by-word: `transcript`, `channel`, `note`, `accent` (the typing word
and the caret) and `gradient`.

## Render

```bash
pnpm examples:render captions-char-by-char
```

## Open in Studio

`pnpm dev:studio`, then **Examples / social-captions / captions-char-by-char-vertical**. The
`example` export in `index.tsx` is only for the FrameKit gallery.
