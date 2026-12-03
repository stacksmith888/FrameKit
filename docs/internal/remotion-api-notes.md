# Remotion API notes for Pack 2

Read from remotion.dev/docs on 2026-12-03 (we use Remotion 4.0.548). Re-check a page before
relying on anything marked unverified.

## Audio (`@remotion/media-utils`, `@remotion/media`)

- `useAudioData(src, { sampleRate?, requestInit? }?)` → `MediaUtilsAudioData | null` (null until
  loaded; wraps delayRender). `src` is a URL or `staticFile()`; remote needs CORS. Throws if the
  file has no audio track. Only works inside a Remotion component.
- `visualizeAudioWaveform({ audioData, frame, fps, numberOfSamples, windowInSeconds, channel?,
dataOffsetInSeconds?, normalize? })` → `number[]` in -1..1 (voice). Throws unless
  `windowInSeconds * audioData.sampleRate >= numberOfSamples`.
- `visualizeAudio({ audioData, frame, fps, numberOfSamples, smoothing?, optimizeFor? })` →
  `number[]` in 0..1, low frequencies first (music). `numberOfSamples` must be a power of two.
- `getWaveformPortion({ audioData, startTimeInSeconds, durationInSeconds, numberOfSamples,
channel?, outputRange?, normalize? })` → `{ index, amplitude }[]`. Works outside Remotion.
- `createSmoothSvgPath({ points })` → SVG `d` string.
- Playback: `<Audio src volume? trimBefore? from? durationInFrames? loop? muted? />` from
  `@remotion/media` is the recommended component (`<Html5Audio>` from `remotion` is the older
  one). `startFrom` is not a prop of the new `<Audio>`; use `trimBefore` (frames).

## Captions (`@remotion/captions`)

- Caption objects: `{ text, startMs, endMs, timestampMs, confidence }` (from examples; the
  type page returned 404, so treat the exact type as unverified). Whisper output (`toCaptions`
  from `@remotion/install-whisper-cpp`, with `tokenLevelTimestamps: true`) has a leading space
  in `text` for each word after the first: `" just"`.
- `createTikTokStyleCaptions({ captions, combineTokensWithinMilliseconds,
breakOnSilenceAfterMilliseconds? })` → `{ pages }`, page `{ text, startMs, durationMs, tokens:
{ text, fromMs, toMs }[] }`; render with `white-space: pre`.
- `parseSrt({ input })` / `parseVtt` → `{ captions }`.
- Our Captions component accepts `{ word, startMs, endMs }[]` and Whisper-style
  `{ text, startMs, endMs }[]` (trimming the leading space), without depending on the package.

## Fonts

- `loadFont(style?, { weights?, subsets? })` from `@remotion/google-fonts/<Font>` →
  `{ fontFamily, fonts, unicodeRanges, waitUntilDone() }`. Without options 4.0 loads every
  weight and subset: always pass `weights` and `subsets` (required from 5.0).

## Stills

- `renderStill({ composition, serveUrl, output?, inputProps?, frame? (0), imageFormat? ("png"),
scale?, jpegQuality? })`. No width/height option: register a `<Still id component width
height />` composition for a fixed size (e.g. 1270×760), or a `<Composition>` whose
  `calculateMetadata` returns `{ width, height }`.
