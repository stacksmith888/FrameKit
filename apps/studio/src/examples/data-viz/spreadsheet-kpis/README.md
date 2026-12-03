# Spreadsheet KPIs

A metrics review made from a spreadsheet export: `metrics.csv` in this folder, one row per
month. The CSV is fetched and parsed in `calculateMetadata`, before the first frame renders, and
every number on screen comes from it: three KPI cards for the last month against the one before
(revenue, active users, churn), then revenue by plan over the year as a stacked area chart with
two trend lines. 1920×1080 and 1080×1920, 20 seconds.

"Brightloom" is a fictional company and the CSV is **sample data**, labeled as such in the video.

**Components:** `KpiCard`, `AreaChart`, `Sparkline`, `DataNote` (the sample-data label), `Enter`.

## Use your own spreadsheet

Export a CSV with these columns (any order; extra columns are ignored):

| Column                                                  | Meaning                               |
| ------------------------------------------------------- | ------------------------------------- |
| `month`                                                 | The label on the chart's x-axis.      |
| `revenue_starter`, `revenue_team`, `revenue_enterprise` | Revenue per plan that month.          |
| `active_users`, `signups`                               | Counts.                               |
| `churn_pct`                                             | Monthly churn in percent, e.g. `2.4`. |

Every row is checked with the Zod `metricsRowSchema` in `schema.ts`; a bad value stops the render
with the line and column, e.g. `CSV line 5, signups: Invalid input`. `parseCsv` from
`@framekit/kit/core` reads plain exports (quoted fields included).

Where the file is read from: the FrameKit studio copies this folder's data files to
`public/example-data/spreadsheet-kpis/` (`scripts/example-data.mjs`) and the example fetches
`staticFile("example-data/spreadsheet-kpis/" + csvFile)`. In your own project, put the CSV in
`public/` and fetch `staticFile(csvFile)`, or pass `rows` directly in the props to skip the file.

## Change it

| Prop               | What it does                                                   |
| ------------------ | -------------------------------------------------------------- |
| `csvFile`          | The CSV's file name.                                           |
| `company`, `title` | The header.                                                    |
| `currency`         | Before money values, e.g. `$` or `€`.                          |
| `dataNote`         | The label in the corner: the source, or that it's sample data. |
| `accent`, `theme`  | The primary color and FrameKit preset.                         |

## Render

```bash
pnpm examples:render spreadsheet-kpis              # 16:9
pnpm examples:render spreadsheet-kpis --all-sizes  # and 9:16
```

## Open in Studio

`pnpm dev:studio`, then **Examples / data-viz / spreadsheet-kpis-landscape** (or `-vertical`).
The `example` export in `index.tsx` is only for the FrameKit gallery.
