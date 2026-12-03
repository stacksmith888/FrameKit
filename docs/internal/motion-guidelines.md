# FrameKit motion and visual guidelines

The rules the 24 core components follow, measured from their source (December 2026). Pack 2
follows them too, so the kit reads as one system. When in doubt, copy the nearest existing
component.

## Determinism

- A frame is a pure function of `(progress, props)`: `progress` is 0..1, clamped with `clamp01`
  in the core state function. Out-of-range progress renders the first or last frame.
- No timers, CSS animations or transitions, `Date`, `Math.random`, stateful hooks or DOM
  globals in `core/` and `views/` (enforced by `purity.test.ts`). Randomness comes from
  `random(seed)` / `createRandom(seed)` in `core/random.ts`, with a `seed` prop.
- The web adapter at progress 1 (and with reduced motion) and the Remotion adapter on its last
  frame render exactly the view's final state (`parity.test.tsx`). The final state is the
  "settled" design: everything visible, labels showing final values.

## Timing

- One `progress` drives everything; phases are cut from it with `segment(progress, start, end)`
  and items are staggered with `stagger(progress, i, count, overlap)`.
- Typical phases: frame/grid/chrome fades in over the first 15 to 25 % (`segment(p, 0, 0.2)`);
  data draws in over the rest (`segment(p, 0.12, 1)`); value labels and end markers appear in the
  last 5 to 15 % (`segment(reveal, 0.9..0.96, 1)`).
- Stagger overlap: 0.6 for list items and series (`StaggerList`, `LineChart` series), 0.85 for
  words and characters (`WordReveal`), 0.7 for bars. Lower overlap reads as "one after another",
  higher as a wave.
- Default durations (the schema's `timing`): 1.4 to 2.6 s for most components, up to 3 to 4.4 s
  for typing and multi-step mockups; delay 0.1 to 0.2 s. Web adapters take the same default in
  ms (`useWebAnimation(timing, 1800)`).
- Templates: scenes of 4 to 6 s, components start 0.2 to 0.8 s into a scene, scenes fade out
  over 0.4 s with a 3 % zoom (`shared/timeline.tsx`).

## Easing

- `easeOutCubic` for entrances (the `ease()` default; most used), `easeInOutCubic` for draws
  and moves between two states (lines, bars growing, camera moves), `easeOutBack` only for small
  pops (dots, badges, toasts), never for large surfaces. Expose an `easing` prop where the
  motion is the point of the component.
- Counting numbers use the same eased progress as the shape they label, so value and bar arrive
  together.

## Units and spacing

- Everything is sized in `em`, so one `font-size` on the root (`className="text-[22px]"`)
  scales the whole component. No fixed pixel sizes except SVG viewBox coordinates.
- Gaps: 0.4em (icon + label), 0.5 to 0.75em (rows inside a card), 1 to 1.25em (sections).
  Card padding 1.25em; pill padding 0.55em × 0.15em.
- Charts draw in a 0..1000 viewBox with `preserveAspectRatio="none"` and
  `vectorEffect="non-scaling-stroke"`; text and dots are HTML positioned in % on top, so they
  don't stretch.

## Type scale (relative to the root font size)

| Use                           | Size                                                 | Weight |
| ----------------------------- | ---------------------------------------------------- | ------ |
| Axis ticks, captions, legends | 0.75 to 0.8em, `text-fk-muted`                       | 400    |
| Labels, secondary text        | 0.85 to 0.9em                                        | 500    |
| Body                          | 1em                                                  | 400    |
| Card values, big numbers      | 2.25em, `leading-none tracking-tight`                | 700    |
| Titles                        | 2.75em, `leading-[1.08] tracking-tight text-balance` | 700    |
| Eyebrows                      | 0.8em, `tracking-[0.14em] uppercase text-fk-primary` | 600    |

Numbers use `tabular-nums`. Text that wraps uses `text-balance` (titles) or `text-pretty`.

## Shape

- Cards and panels: `rounded-fk border border-fk-border bg-fk-surface` (the theme's radius).
- Pills, badges, dots, bar ends: `rounded-full`.
- Small inner elements (value tags, code chips): `rounded-[0.35em]` to `rounded-[0.6em]`.
- Device frames have their own larger radii (2.1 to 2.6em).

## Color

- Only theme tokens: `fk-background`, `fk-foreground`, `fk-muted`, `fk-surface`, `fk-border`,
  `fk-primary` / `fk-primary-foreground`, `fk-accent`, `fk-positive`, `fk-negative`,
  `fk-chart-1..5`. Never hard-code a hex color in a view.
- Series and categories take `chartColor(i)` in order; a `color` prop accepts a token name or
  any CSS color (`resolveColor`).
- Positive change `fk-positive`, negative `fk-negative`; an `invert` prop flips them when lower
  is better.
- Area fills: a vertical gradient of the series color from 28 % to 0 % opacity.
- Check every new component in all five presets (light, dark, midnight, sunset, mono): mono has
  no hue, so never rely on color alone to tell two things apart.

## Motion vocabulary

- Entrances: fade + rise of 0.5 to 1em (`translateY`), or scale from 0.4 to 1 for dots.
- Lists: items enter in reading order with the stagger above.
- Charts: grid first, then data (bars grow from the baseline, lines draw left to right via a
  clip rect), then value labels.
- Numbers count up with the shape; formatted by `numberFormatter` (`decimals`, `prefix`,
  `suffix`, `locale`).
- Nothing loops inside a component except where looping is the point (TickerMarquee): loops
  must be seamless at progress 0 and 1.

## Accessibility

- Charts and visual-only components: `role="img"` and an `aria-label` generated from the data
  (the state's `description`), overridable with `ariaLabel`.
- Decorative SVG: `aria-hidden="true"`.
- Text components keep the full text in the DOM (screen readers read it at any progress).
- The web adapter honors `prefers-reduced-motion` by jumping to progress 1.
