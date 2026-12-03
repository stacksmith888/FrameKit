# Adding a component or a template

Every file and registration step a new item needs, traced from LineChart and StatsRecap
(December 2026). Follow it top to bottom; most steps are enforced by a test, noted in brackets,
and `apps/docs/src/lib/completeness.test.ts` checks that every catalog item is registered
everywhere.

Names used below, for a component called `FooChart`: slug `foo-chart`, camel `fooChart`.

## Component

### Kit (`packages/kit/src`)

1. **Core** `core/fooChart.ts`: `FooChartProps` (JSDoc on every prop, ending in
   ``Default `x`.``: the docs props table is generated from it) and a pure
   `fooChartState(progress, props)`. Clamp progress with `clamp01`. Only helpers from `core/`
   (math, easing, scale, path, format, color, random). [purity.test.ts]
2. Export the props type from `core/types.ts` and the module from `core/index.ts`.
3. **View** `views/FooChartView.tsx`: `FooChartViewProps = FooChartProps & { className?, ariaLabel?,
size/height props }`. Renders one frame from the state; takes `progress` and `ref`. No hooks
   with state, timers, CSS animation or DOM globals. Charts: `role="img"` and an `aria-label`
   from the state's `description`. [purity.test.ts, views.test.tsx]
4. Export it from `views/index.ts` (`FooChartView`, `type FooChartViewProps`).
5. **Web adapter** `web/FooChart.tsx`: `"use client"`, `useWebAnimation(timing, defaultMs)`,
   JSDoc with an `@example`. Export from `web/index.ts` (component, `WebFooChartProps`, and the
   view props type in the type list).
6. **Remotion adapter** `remotion/FooChart.tsx`: `useRemotionProgress({durationInFrames,
delayInFrames})`. Export from `remotion/index.ts` the same way.
7. **Schema** `schemas/fooChart.schema.ts`: `fooChartSchema` (zod; `.default()` = the component's
   own default) and `fooChartProps = defineProps({ component, schema, defaults, timing, meta })`.
   `defaults` are realistic sample data; `meta` labels every field and puts it in a group
   (Content, Data, Style, Timing). Register in `schemas/index.ts`: import, `export *`, and the
   `COMPONENT_PROPS` entry. [schemas.test.tsx, types.test.ts: add an `expectTypeOf` line]
8. **Fixture** in `test/fixtures.ts` (realistic props, `satisfies FooChartViewProps`).
   [parity.test.tsx renders every fixture through view, web and Remotion]
9. **Unit tests** in `core/components.test.ts` (or a new `core/*.test.ts`): progress 0, 0.5, 1
   and out of range (`expectClamped`), plus the component's own edge cases.
10. Add a `views.test.tsx` smoke entry.

### Studio (`apps/studio/src`)

11. `demos/types.ts`: the `DemoKit` entry and the name in `KIT_COMPONENTS` (catalog order).
12. `demos/specs.tsx`: a demo `{ slug, component, durationInFrames, render }`. This is the
    component page's demo, the Studio composition (folder "Components"), the docs poster and
    the Playwright view snapshot. Keep `slug`, `component`, `durationInFrames` on consecutive
    lines: `scripts/render-posters.mjs` reads them as text.
13. `props/presentation.tsx`: the `PRESENTATION` entry (className, optional frame) the
    playground and the `<Name>-Props` compositions use. `PropsCompositions` registers the props
    composition from `COMPONENT_PROPS` automatically.

### Docs (`apps/docs`)

14. `src/lib/catalog-index.ts`: `{ slug, name, title, category, tier: "free", pack }`.
15. `src/lib/catalog.ts`: the page copy (`summary`, `seoTitle`, `seoDescription`, optional
    `setup`, `usage` with `{TIMING}`, `seconds`). The page, OG image, sitemap and registry item
    follow from these two entries. [catalog.test.ts]
16. `src/playground/loaders.ts`: web and Remotion loaders (`@framekit/kit/web/FooChart`,
    `@framekit/kit/remotion/FooChart`); `schema-loaders.ts`: the schema loader.
17. Playground editors: a new field shape (arrays of objects with special meaning, files,
    region lists) needs a control in `src/playground/ui/controls.tsx` / `fields.ts`; check the
    form renders and the share link round-trips.
18. `pnpm --filter @framekit/docs gen` regenerates `src/generated/props.json` (props table) and
    the registry item `public/r/foo-chart.json` (files found by following imports; check the
    report line).
19. Poster: `pnpm --filter @framekit/studio render:posters` writes
    `public/posters/components/foo-chart.jpg` (bump the demo count check in that script).

### Tests (`tests/specs`)

20. `catalog.ts`: add `{ slug, tier: "free" }` to `DECLARED`.
21. Visual snapshots: `views.spec.ts` covers every slug in `catalog.ts` at 0, 0.5 and 1 (Pack 2
    items also in a second preset). Baselines: `pnpm test:visual:update`, then commit the
    `-win32` files; Linux ones come from CI.
22. `components.spec.ts` opens every component page automatically.

### Everywhere else

23. Counts: `catalog.test.ts` (component and item totals), `render-posters.mjs` (demo count),
    the playground search placeholder (computed), README table, home/templates copy, pricing
    copy (paid plans only).
24. README component table.

## Template

### Studio (`apps/studio/src/templates/<slug>/`)

1. `schema.ts`: `fooSchema` (zod, with `theme: themeSchema`, `accent: accentSchema.optional()`)
   and `fooSample` (realistic). Images use `imageSchema` and files in `public/templates/`.
2. `Foo.tsx`: scenes built only from kit components (`@framekit/kit/remotion`, imported as `R`);
   `defineTemplate({...fooMeta, scenes})`. Size-dependent layout via `useFormat()`; durations via
   `R.useSeconds()`. Template-only helpers stay in this folder.
3. `info.ts`: `fooInfo` (`slug`, `posterSeconds`, `id`, `title`, `script`, `pack`) and the
   `TEMPLATE_INFO` entry. Keep `slug`, `posterSeconds`, `id` on consecutive lines (read as text by
   `render-posters.mjs`).
4. `copy.ts`: `fooCopy` (description, seconds range, outline, seoTitle).
5. `meta.ts`: `fooMeta` and the `TEMPLATE_META` entry.
6. `index.tsx`: export, `TEMPLATES`, and `<TemplateFolder>` in `TemplateCompositions` (Studio
   folder "Templates"; three compositions `<Id>-Vertical/-Square/-Landscape`).
7. `package.json`: the export `./templates/<slug>` and the script
   `render:<script>` (`node scripts/render-template.mjs <Id> <script>`); root `package.json`
   gets the same `render:<script>`.
8. `templates.test.ts`: sample validates, duration follows the props, three compositions.

### Docs

9. `src/playground/loaders.ts` (template loader) and `schema-loaders.ts` (schema + sample).
10. The template page, card, sitemap, OG image and playground item follow from `TEMPLATE_META`
    and `TEMPLATE_INFO`. Posters: `render:posters` writes `public/posters/<slug>-<format>.jpg`
    (bump the template count check).
11. `scripts/build-downloads.ts` includes every template folder automatically (check the README
    text that names them).

### Tests and CI

12. `tests/specs/site.spec.ts` `TEMPLATES` list (template page test).
13. `.github/workflows/ci.yml`: a 2-second landscape render (`pnpm render:<script>
--format=landscape --frames=0-59`).
14. Counts in copy (home, templates page, README, playground placeholder).

### Automation templates (rendered by `@framekit/cli`)

15. Register in `apps/studio/src/automation/index.tsx` and `versions.ts`, and the same version in
    `packages/cli/src/bundle/versions.ts`; the CLI mirrors the props schema in its own
    `template-schema.ts` with a drift test.

## Never

No license checks, gating, watermarks or private-registry paths in new items: everything is
free. No third-party logos, trademarks or look-alike UI of real products; bundled data must be
public domain or permissively licensed and listed in `THIRD_PARTY_NOTICES.md`.
