# Mobile app preview

A vertical promo for a fictional habit tracker, Dewdrop: on a phone, the day's habits tick off
and the streak goes up, the camera moves in on the streak, then the week's chart. Headlines
change above the phone and captions of the voice-over run below it. 1080×1920, 20 seconds.

Everything sits inside the safe area of Reels, Shorts and TikTok: nothing in the top 250 px or
the bottom 420 px, where the apps draw their own buttons and text. Headlines stay at least
1.5 s (the schema checks).

The two app screens are drawn in code (`Screens.tsx`), so they follow the props: the habits,
the streak and the week.

**Components:** `PhoneFrame`, `CameraZoom`, `Captions`, `KineticHeadline`, `BarChart`, `Enter`.

## Change it

| Prop         | What it does                                                        |
| ------------ | ------------------------------------------------------------------- |
| `app`        | Name, URL and the small print under the phone.                      |
| `headlines`  | Each line and when it starts (seconds); each needs 1.5 s or more.   |
| `habits`     | The habits on the Today screen (2 to 5); they tick off in order.    |
| `streakDays` | The streak after today's habits are done.                           |
| `week`       | Habits done each day, for the chart.                                |
| `narration`  | The voice-over's words and times (Whisper-style), for the captions. |

To show your real app, pass screenshots: `<PhoneFrame screenshot="..." />`.

## Audio

No audio ships. The narration is a sample transcript with sample timings: record it (about
16 s) or use a CC0 reading, and add it with `<Audio>` from `@remotion/media`.

## Render

```bash
pnpm examples:render mobile-app-preview
```

## Open in Studio

`pnpm dev:studio`, then **Examples / product-demos / mobile-app-preview-vertical**. The `example`
export in `index.tsx` is only for the FrameKit gallery. The
App preview template (`/templates/app-preview` on the docs site) does a similar video with props only.
