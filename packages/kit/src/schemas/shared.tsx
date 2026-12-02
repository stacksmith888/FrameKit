// Shared building blocks for the component prop schemas.
//
// Schemas live outside core/ on purpose: core/ stays dependency-free, and zColor() from
// @remotion/zod-types imports `remotion`, so nothing here may be reachable from the web entry
// (see boundaries.test.ts). Import schemas from "@framekit/kit/schemas".
//
// Each schema describes the props of one component in a serializable form:
//  - `.default(x)` is the component's own built-in default, so code export can leave it out;
//  - `defaults` on the spec is realistic sample data, the starting point in the playground and in
//    Remotion Studio;
//  - `meta` holds UI hints (label, group, control). It is a separate map because Remotion reads
//    `.describe()` itself (zColor and zTextarea use it to pick their Studio control).
//
// Props that take React nodes cannot be serialized. Where a string is enough (StaggerList items)
// the schema uses it directly. Otherwise the field is a "slot": a serializable stand-in (an image
// URL or a short text) that `toComponentProps()` turns into the element shown on screen. The
// markup a slot renders is fixed and documented in SLOTS, so exported code can reproduce it.
import { zColor, zTextarea } from "@remotion/zod-types";
import { Fragment, type ReactNode } from "react";
import { z } from "zod";
import { THEME_COLORS } from "../core/color.js";
import { easings, type EasingName } from "../core/easing.js";
import type { EnterEffect } from "../core/enter.js";
import type { RevealEffect } from "../core/text.js";
import type { TextTag } from "../views/media.js";

export const EASINGS = Object.keys(easings) as [EasingName, ...EasingName[]];
export const ENTER_EFFECTS = [
  "fade",
  "rise",
  "drop",
  "slide-left",
  "slide-right",
  "zoom",
  "blur",
  "pop",
] as const satisfies readonly EnterEffect[];
export const REVEAL_EFFECTS = ["fade", "rise", "blur"] as const satisfies readonly RevealEffect[];
export const TEXT_TAGS = [
  "p",
  "h1",
  "h2",
  "h3",
  "h4",
  "span",
  "div",
  "blockquote",
] as const satisfies readonly TextTag[];

export const zEasing = () => z.enum(EASINGS);
export const zEnterEffect = () => z.enum(ENTER_EFFECTS);
export const zRevealEffect = () => z.enum(REVEAL_EFFECTS);
export const zTextTag = () => z.enum(TEXT_TAGS);

/** A theme token such as `"primary"` / `"chart-2"`, or any CSS color Remotion can parse. */
export const zColorValue = () => z.union([z.enum(THEME_COLORS), zColor()]);

/** Multi-line text. Remotion Studio shows a textarea for it. */
export const zLongText = () => zTextarea();

/** An image: a URL or a site-relative path such as `/templates/logo.svg`. */
export const zImage = () => z.string().min(1);

/** Seed for deterministic "random" timing. Components also accept strings; numbers are enough. */
export const zSeed = () => z.number().int().min(0).max(9999);

/** The number formatting props shared by the data components (`format` is a function: omitted). */
export const numberFormatShape = {
  decimals: z.number().int().min(0).max(4).default(0),
  prefix: z.string().optional(),
  suffix: z.string().optional(),
  locale: z.string().default("en-US"),
};

/** Animation length and start delay in seconds; adapters turn them into ms or frames. */
export const timingSchema = z.object({
  duration: z.number().min(0.2).max(10),
  delay: z.number().min(0).max(5),
});
export type Timing = z.infer<typeof timingSchema>;

export type PropGroup = "Content" | "Data" | "Style" | "Timing";
export const PROP_GROUPS: readonly PropGroup[] = ["Content", "Data", "Style", "Timing"];

/** How a slot field becomes a React node. */
export type SlotKind = "image" | "card";

export type FieldMeta = {
  label: string;
  group: PropGroup;
  /** Control hint when the schema type alone is not enough. */
  control?: "textarea" | "image";
  /** Slider step for numbers (validation uses the schema's own constraints). */
  step?: number;
  /** Slider range for numbers the schema leaves unbounded. */
  range?: [number, number];
  /** The field is a stand-in for React content; see SLOTS. */
  slot?: SlotKind;
  /** Short help text under the control. */
  help?: string;
};

/**
 * Meta for nested fields uses the path with `[]` for array items, e.g. `"data[].label"`.
 * Every top-level field needs an entry; nested ones are optional (the key is humanized).
 */
export type MetaMap = Record<string, FieldMeta | Omit<FieldMeta, "group">>;

export type PropsSpec<S extends z.ZodObject = z.ZodObject> = {
  /** Exported component name. */
  component: string;
  schema: S;
  /** Realistic sample props (also the Studio defaultProps). */
  defaults: z.input<S>;
  /** Sample timing in seconds. */
  timing: Timing;
  meta: MetaMap;
};

/** Identity helper that keeps the schema type for `defaults`. */
export function defineProps<S extends z.ZodObject>(spec: PropsSpec<S>): PropsSpec<S> {
  return spec;
}

export type AssetResolver = (src: string) => string;
const sameUrl: AssetResolver = (src) => src;

/** The fixed markup of each slot kind. `code()` returns the same element as JSX source. */
export const SLOTS = {
  image: {
    className: "block h-full w-full object-cover object-top",
    render: (value: string, asset: AssetResolver = sameUrl): ReactNode => (
      <img src={asset(value)} alt="" className={SLOTS.image.className} />
    ),
    code: (src: string) =>
      `<img src=${JSON.stringify(src)} alt="" className="${SLOTS.image.className}" />`,
  },
  card: {
    className:
      "flex h-full min-h-[4em] items-end rounded-fk border border-fk-border bg-fk-surface p-[0.8em] font-semibold",
    render: (value: string): ReactNode => <div className={SLOTS.card.className}>{value}</div>,
    code: (text: string) => `<div className="${SLOTS.card.className}">${escapeJsxText(text)}</div>`,
  },
} as const;

/** Escapes text for use between JSX tags. */
export function escapeJsxText(text: string): string {
  return text.replace(/[{}<>&]/g, (c) => `{${JSON.stringify(c)}}`);
}

/**
 * Turns validated schema values into the props the component takes: slot fields become
 * elements and image fields go through `asset` (Remotion's staticFile, a CDN prefix...).
 */
export function toComponentProps(
  spec: PropsSpec,
  values: Record<string, unknown>,
  asset: AssetResolver = sameUrl,
): Record<string, unknown> {
  const out: Record<string, unknown> = { ...values };
  for (const [key, meta] of Object.entries(spec.meta)) {
    if (key.includes("[]") || !(key in out)) continue;
    const value = out[key];
    if (meta.slot) {
      const slot = meta.slot;
      const one = (v: unknown, i?: number) => {
        const node =
          slot === "image" ? SLOTS.image.render(String(v), asset) : SLOTS.card.render(String(v));
        return i === undefined ? node : <Fragment key={i}>{node}</Fragment>;
      };
      out[key] = Array.isArray(value) ? value.map((v, i) => one(v, i)) : one(value);
    } else if (meta.control === "image" && typeof value === "string") {
      out[key] = asset(value);
    }
  }
  return out;
}
