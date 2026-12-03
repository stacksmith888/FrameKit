# Examples gallery: report

Status on 2026-12-03, after phase 5. The gallery is at `/examples`; the sources are in
`apps/studio/src/examples/<category>/<id>/`, listed in `apps/studio/src/examples/catalog.ts`.

## The 18 examples

| Category        | Example                           | Sizes      | Length |
| --------------- | --------------------------------- | ---------- | ------ |
| Motion graphics | channel-intro                     | 16:9       | 6.5 s  |
| Motion graphics | kinetic-quote                     | 9:16, 16:9 | 18.7 s |
| Motion graphics | interview-lower-thirds            | 16:9       | 20 s   |
| Motion graphics | event-countdown                   | 1:1        | 12 s   |
| Data viz        | race-bar-languages                | 16:9       | 24 s   |
| Data viz        | spreadsheet-kpis (reads a CSV)    | 16:9, 9:16 | 20 s   |
| Data viz        | users-map                         | 16:9       | 15 s   |
| Data viz        | live-weather-api (Open-Meteo)     | 9:16       | 12 s   |
| Product demos   | saas-launch                       | 16:9, 1:1  | 32.5 s |
| Product demos   | screen-recording-explainer        | 16:9       | 30 s   |
| Product demos   | ai-assistant-demo                 | 16:9       | 30 s   |
| Product demos   | mobile-app-preview                | 9:16       | 20 s   |
| Social captions | captions-word-by-word             | 9:16       | 23.4 s |
| Social captions | captions-char-by-char             | 9:16       | 23.4 s |
| Social captions | tips-listicle                     | 9:16       | 30 s   |
| Social captions | podcast-audiogram                 | 1:1, 9:16  | 18.1 s |
| Personalized    | year-in-review-batch (50-row CSV) | 9:16       | 18 s   |
| Personalized    | city-ad-variants (10-city JSON)   | 1:1        | 10 s   |

Every brand is fictional, and every invented figure is labelled "Sample data".

## Batch run

Run: `pnpm examples:batch year-in-review-batch --limit 10` on a Windows 10 desktop with the
default concurrency, after the bundle step.

| Rows | Rendered | Skipped | Invalid | Failed | Total   | Per video (18 s, 1080×1920) |
| ---- | -------- | ------- | ------- | ------ | ------- | --------------------------- |
| 10   | 10       | 0       | 0       | 0      | 213.3 s | 21.3 s                      |

The run writes `out/year-in-review-batch/manifest.json`. It lists each row's file, length,
status and any error. A second run skips videos that already exist; pass `--force` to render
them again.

## Lighthouse

Lighthouse 12 against the production build (`next start`), with the mobile preset (the default)
and the desktop preset. Each figure is the range over three runs.

| Page                           | Mobile performance | Desktop performance | Accessibility |
| ------------------------------ | ------------------ | ------------------- | ------------- |
| /examples                      | 94                 | 100                 | 100           |
| /examples/spreadsheet-kpis     | 91–92              | 100                 | 100           |
| /examples/year-in-review-batch | 90–91              | 100                 | 100           |

Mobile LCP is 2.8–3.0 s and CLS is 0 on all three pages.

The sections below the player on example pages no longer use `content-visibility: auto`.
On the batch page, that caused Lighthouse's contrast check to measure text against the dark
code-block background, which scored 97.

## SEO and links

- Every example page has its own `seoTitle`, a description, a canonical URL and an OG image.
  The sitemap lists `/examples` and all 18 example pages.
- The gallery is linked from the main nav and the home page.
- Component pages link the examples that use them, and template pages link their examples
  ("Used in examples"). Example pages link back to their components and template.
- All 81 internal links found on the example pages return 200.

## Kit candidates: promoted

All eight example-local pieces are now in the kit, and the examples use the kit versions:

| Was (example)                         | Now (kit)                                 | Used by                                                                     |
| ------------------------------------- | ----------------------------------------- | --------------------------------------------------------------------------- |
| CharCaptions (captions-char-by-char)  | `Captions` `mode="char"`, `align="start"` | captions-char-by-char                                                       |
| SegmentedProgress (tips-listicle)     | `SegmentedProgress` component             | tips-listicle                                                               |
| GradientBackdrop (captions examples)  | `GradientBackdrop` component              | captions-word-by-word, captions-char-by-char                                |
| "Sample data" chip (four examples)    | `DataNote` component                      | race-bar-languages, spreadsheet-kpis, users-map, screen-recording-explainer |
| click times from `cursorTimeline`     | `cursorClickTimes()` in core              | saas-launch, ProductLaunch template                                         |
| `envelopeFromTranscript` (two copies) | `samplesFromWords()` in core              | podcast-audiogram, Audiogram template                                       |
| `mapBoxAround`                        | `boundsAround()` in core                  | city-ad-variants                                                            |
| `parseCsv` (two copies)               | `parseCsv()` in core                      | spreadsheet-kpis, the batch runner                                          |

`samplesFromWords` took the Audiogram template's version (a bump per syllable), so the template's
output is unchanged; the podcast-audiogram example's waveform changed slightly and its media were
re-rendered.

## Missing audio (no CC0 source; these examples are silent)

| Example                    | Missing                             |
| -------------------------- | ----------------------------------- |
| kinetic-quote              | the narration of the quote          |
| screen-recording-explainer | a voice-over, about 24 s            |
| mobile-app-preview         | a voice-over, about 16 s            |
| captions-word-by-word      | the narration, about 22 s           |
| captions-char-by-char      | the narration, about 22 s           |
| tips-listicle              | a voice-over, about 29 s            |
| podcast-audiogram          | the podcast clip, about 17 s (prop) |

## Notes

- live-weather-api calls Open-Meteo. Its free tier is for non-commercial use only, and its data
  is CC BY 4.0. The gallery and CI use a recorded response, so they make no API call.
- Rendering many videos counts as automation under Remotion's license. Individuals and
  companies of up to 3 people can do it free; larger companies need a Remotion Company License.
  The batch page and the README both say so.
