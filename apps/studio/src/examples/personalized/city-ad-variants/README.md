# City ad variants

"Now delivering in <city>": a square ad for a fictional grocery delivery service, Bramblebox,
made for each city in `cities.json` (10 cities): a map around the city with a pin on it, a
local headline and the delivery fee. 1080×1080, 10 seconds.

The service and its prices are **fictional**, and every ad says so. The cities are real places
with their public coordinates.

**Components:** `MapPins` (the map, zoomed to a box around the city), `KineticHeadline`,
`Enter`.

## How an entry becomes an ad

- `cities.json` entries: `id`, `city`, `country`, `lat`, `lng`, `headline`, `deliveryFee`.
- `batch.ts` checks each entry with the Zod `citySchema`, names its video (`lisbon.mp4`) and
  turns it into props: `{ city: entry }`, merged over `props.json`.
- `props.json` holds the first city, so the example opens in the studio like any other.

## Render every city

```bash
pnpm examples:batch city-ad-variants                 # all 10 -> out/city-ad-variants/
pnpm examples:batch city-ad-variants --concurrency 2 # two at a time
pnpm examples:batch city-ad-variants --force         # render existing ones again
```

The batch script works as described in the year-in-review-batch README: it bundles once,
validates every row, skips existing videos, carries on past failures and writes
`out/city-ad-variants/manifest.json`.

**Remotion license:** rendering many videos is an automation under Remotion's license. It's
free for individuals and companies up to 3 people; larger companies need a Remotion Company
License (https://remotion.dev/pricing).

## Render one

```bash
pnpm examples:render city-ad-variants
```

## Open in Studio

`pnpm dev:studio`, then **Examples / personalized / city-ad-variants-square**. The `example`
export in `index.tsx` is only for the FrameKit gallery.
