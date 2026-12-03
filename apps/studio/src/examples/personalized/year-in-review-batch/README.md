# Year in review, per customer

"Your 2026 with Fernwood Coffee": a vertical year-in-review made for each customer of a
fictional coffee shop, one video per row of `customers.csv` (50 fictional customers). Each
video says hello by name, counts up the visits, shows the usual drink, the busiest month and
the points earned. 1080×1920, 18 seconds.

The customers and their numbers are **sample data**, and every video says so on screen.

**Components:** `KineticHeadline`, `AnimatedCounter`, `Enter`.

## How a row becomes a video

- `customers.csv` columns: `id`, `name`, `visits`, `favorite_drink`, `top_month` (a month
  name), `total_points`.
- `batch.ts` checks each row with the Zod `customerSchema`, names its video
  (`c001-amara-l.mp4`) and turns it into props: `{ customer: row }`, merged over `props.json`.
  It imports only zod, so the batch script can run it with Node directly.
- `props.json` holds the first customer, so the example opens in the studio like any other.

## Render every row

```bash
pnpm examples:batch year-in-review-batch                 # all 50 -> out/year-in-review-batch/
pnpm examples:batch year-in-review-batch --limit 10      # the first 10
pnpm examples:batch year-in-review-batch --concurrency 2 # two videos at a time
pnpm examples:batch year-in-review-batch --force         # render existing ones again
```

The script bundles the studio once, then for each row runs `selectComposition` and
`renderMedia` from `@remotion/renderer` with the row's props, writing
`out/year-in-review-batch/<slug>.mp4`. Videos that already exist are skipped; an invalid row is
reported (which column, what's wrong) and skipped; a failed render is recorded and the batch
carries on. `out/year-in-review-batch/manifest.json` lists every row: id, file, length, status
(`rendered`, `skipped`, `invalid`, `failed`) and error. At the end it prints the total time and
the average per video.

**Remotion license:** rendering many videos is an automation under Remotion's license. It's
free for individuals and companies up to 3 people; larger companies need a Remotion Company
License (https://remotion.dev/pricing).

## Render one

```bash
pnpm examples:render year-in-review-batch
```

## Open in Studio

`pnpm dev:studio`, then **Examples / personalized / year-in-review-batch-vertical**; edit
`customer` in the props panel to preview any row. The `example` export in `index.tsx` is only
for the FrameKit gallery. The Year in review template (`/templates/year-in-review` on the docs
site) does a single year-in-review with props only.
