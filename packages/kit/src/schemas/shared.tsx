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
//
// The timing schema (timing.ts) and the slot helpers (slots.tsx) live in their own files, free of
// @remotion/zod-types, so a page can use them without loading Remotion. They are re-exported here.
import { zColor, zTextarea } from "@remotion/zod-types";
import { z } from "zod";
import type { Timing } from "./timing.js";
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

export type PropGroup = "Content" | "Data" | "Style" | "Timing";
export const PROP_GROUPS: readonly PropGroup[] = ["Content", "Data", "Style", "Timing"];

/** How a slot field becomes a React node. */
export type SlotKind = "image" | "card";

export type FieldMeta = {
  label: string;
  group: PropGroup;
  /** Control hint when the schema type alone is not enough. */
  control?: "textarea" | "image" | "transcript" | "audio" | "regions";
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

export * from "./timing.js";
export * from "./slots.js";
