# Live weather forecast

A vertical 7-day forecast for one city, fetched from the [Open-Meteo](https://open-meteo.com/)
forecast API while the video renders: today's high, sky and chance of rain, then the next six
days with their lows and highs on a shared scale. 1080×1920, 12 seconds.

The request runs in `calculateMetadata`, so the forecast is fixed before the first frame and
every frame shows the same data. The response is checked with Zod (`openMeteoSchema`).

**Components:** `AnimatedCounter` (today's high), `StaggerList` (the week), `Enter`. The weather
icons are drawn in SVG in `WeatherIcon.tsx`.

## When the API can't be reached

The render doesn't fail: after 10 seconds without an answer, or on a network or HTTP error, the
video shows a "Forecast unavailable" card in place of the forecast. To render without the
network, set `dataSource` to `"fixture"`: it uses `fixture.json`, a real Open-Meteo response for
Lisbon recorded on 3 December 2026, and the video says it's a recorded forecast and when it was
recorded. CI and the FrameKit gallery render it that way (`offlineProps` in the catalog).

## Data and license

- Open-Meteo needs no API key. **The free API is for non-commercial use only** (and under
  10,000 calls a day); for commercial use, take one of Open-Meteo's subscriptions or host it
  yourself. One video makes one call.
- The data is licensed CC BY 4.0: the video credits "Weather data by Open-Meteo.com (CC BY 4.0)".
  Keep that line.
- Only the city's coordinates are sent; nothing else leaves the machine.

## Change it

| Prop                    | What it does                                                      |
| ----------------------- | ----------------------------------------------------------------- |
| `city`                  | The name shown; it isn't sent to the API.                         |
| `latitude`, `longitude` | Where the forecast is for.                                        |
| `dataSource`            | `"live"` (the API) or `"fixture"` (the recorded Lisbon forecast). |
| `accent`, `theme`       | Sun and highlight color, FrameKit preset.                         |

Temperatures are in °C. Open-Meteo's `temperature_unit=fahrenheit` parameter in `forecastUrl()`
(schema.ts) switches them; the unit symbol on screen is a plain `°`.

## Render

```bash
pnpm examples:render live-weather-api                     # calls the API
pnpm examples:render live-weather-api --offline           # the recorded forecast
```

## Open in Studio

`pnpm dev:studio`, then **Examples / data-viz / live-weather-api-vertical**. The `example` export
in `index.tsx` is only for the FrameKit gallery.
