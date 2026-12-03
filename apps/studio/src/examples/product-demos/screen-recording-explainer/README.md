# Screen recording explainer

A 30-second product tour made from a screen recording. The recording plays in a window while
the camera zooms into the parts that matter (`CameraZoom`), then its last frame is held, dimmed
and lit up area by area with a label each (`SpotlightMask`). Captions of the voice-over run
throughout. 1920×1080.

The recording (`recording.mp4`, 1280×800, 14 s, silent) is a fictional analytics dashboard,
Tallyhouse, built from kit components in `RecordingSource.tsx` and rendered to MP4 once. It
plays with Remotion's `<OffthreadVideo>`; the held last frame is `<Freeze>` around it. The
numbers in it are sample data, labeled in the video.

**Components:** `CameraZoom`, `SpotlightMask`, `Captions`, `DataNote`, `TitleCard`,
`KineticHeadline`, `Enter`, plus Remotion's `OffthreadVideo` and `Freeze`.

## Use your own recording

1. Record your screen at 16:10 (e.g. 1280×800), at least 14 seconds, and save it here as
   `recording.mp4` (or set `recording` to its file name and add it to the example's `data` in
   the catalog). In your own project: put it in `public/` and use `staticFile(recording)`.
2. Set `zoom` and `spotlights`: each area is `x`, `y`, `width`, `height` as fractions of the
   recording (0 to 1), plus a `label`.
3. Replace `narration` with your voice-over's words and times. Whisper's word timestamps
   (`{ text, startMs, endMs }`) work as they are.

To regenerate the sample recording after changing `RecordingSource.tsx`:

```bash
pnpm --filter @framekit/studio exec remotion render screen-recording-explainer-recording \
  src/examples/product-demos/screen-recording-explainer/recording.mp4 --muted --crf=30
```

## Audio

No audio ships. The narration in `props.json` is a sample transcript with sample timings: record
it (about 24 s) or use a CC0 reading, then add `<Audio src={staticFile("voice.mp3")} />` from
`@remotion/media`.

## Render

```bash
pnpm examples:render screen-recording-explainer
```

## Open in Studio

`pnpm dev:studio`, then **Examples / product-demos / screen-recording-explainer-landscape** (and
`screen-recording-explainer-recording` for the source). The `example` export in `index.tsx` is
only for the FrameKit gallery.
