# Users map

Where a fictional app's users are: pins drop onto a world map city by city, routes arc out from
the home city, a counter adds up the users as the pins land, and the top city is called out at
the end. 1920×1080, 15 seconds. Every place comes from `props.json` as a name, `lat`, `lng` and a
user count.

"Ferrylane" is fictional and the user counts are **sample data**, labeled as such in the video.
The cities are real places with their real coordinates.

**Components:** `MapPins` (map, pins and routes), `AnimatedCounter` (the total), `DataNote`
(the sample-data label), `Enter`.

## Change it

| Prop              | What it does                                                                          |
| ----------------- | ------------------------------------------------------------------------------------- |
| `cities`          | Each pin: `name`, `lat` (−90 to 90), `lng` (−180 to 180), `users`. The first is home. |
| `routesTo`        | Draw a route from home to these cities, by position in `cities` (from 0).             |
| `app`, `title`    | The header.                                                                           |
| `dataNote`        | The label in the corner: the source, or that it's sample data.                        |
| `accent`, `theme` | Pin color and FrameKit preset.                                                        |

The total and the top city are worked out from `cities`. `MapPins` takes `lon`; the example maps
`lng` to it.

## Render

```bash
pnpm examples:render users-map
```

## Open in Studio

`pnpm dev:studio`, then **Examples / data-viz / users-map-landscape**. The `example` export in
`index.tsx` is only for the FrameKit gallery.
