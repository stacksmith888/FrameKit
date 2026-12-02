// The playground's single list of items: the 24 kit components and the 4 video templates.
//
// Nothing here is new data. It joins what already exists:
//  - tier, category and title: the docs catalog (src/lib/catalog.ts);
//  - schema, sample props, UI hints and timing: the kit schemas (@framekit/kit/schemas);
//  - components and templates: loaded on demand from loaders.ts, one chunk per item, so
//    importing the catalog pulls in schemas and sample data but no component code.
import {
  COMPONENT_PROPS,
  type ComponentName,
  type MetaMap,
  type PropsSpec,
  type Timing,
} from "@framekit/kit/schemas";
import { DEMO_STAGE } from "@framekit/studio/demos";
import { componentDuration, PRESENTATION, type Presentation } from "@framekit/studio/props";
import { FORMAT_SIZES, TEMPLATE_META } from "@framekit/studio/templates/meta";
import type { ComponentType } from "react";
import type { z } from "zod";
import { catalog as docsCatalog, type Category, type Tier } from "@/lib/catalog";
import { REMOTION_LOADERS, TEMPLATE_LOADERS, WEB_LOADERS, type LoadedTemplate } from "./loaders";

export type Props = Record<string, unknown>;
export type Size = { name: string; width: number; height: number };
export type PlaygroundCategory = Category | "Video templates";

type ItemBase = {
  /** URL slug, also the `?item=` value. */
  id: string;
  /** Exported component name or template id. */
  name: string;
  title: string;
  category: PlaygroundCategory;
  tier: Tier;
  schema: z.ZodObject;
  defaultProps: Props;
  fps: number;
  /** Video sizes; the first is the default. Templates offer three. */
  sizes: readonly Size[];
};

export type ComponentItem = ItemBase &
  Presentation & {
    kind: "component";
    name: ComponentName;
    spec: PropsSpec;
    meta: MetaMap;
    timing: Timing;
    /** The web adapter (`@framekit/kit/web`), loaded on demand. */
    loadWeb: () => Promise<ComponentType<Props>>;
    /** The Remotion adapter (`@framekit/kit/remotion`), loaded on demand. */
    loadRemotion: () => Promise<ComponentType<Props>>;
  };

export type TemplateItem = ItemBase & {
  kind: "template";
  tier: "pro";
  category: "Video templates";
  description: string;
  /** `pnpm render:<script>` */
  script: string;
  /** Seconds into the video that make a good still (the docs poster frame). */
  posterSeconds: number;
  /** The template component and its length for a set of props, loaded on demand. */
  load: () => Promise<LoadedTemplate>;
};

export type PlaygroundItem = ComponentItem | TemplateItem;

export { componentDuration };

const STAGE_SIZE: Size = { name: "Landscape", width: DEMO_STAGE.width, height: DEMO_STAGE.height };

const componentItems: ComponentItem[] = docsCatalog.map((entry) => {
  const name = entry.name as ComponentName;
  const spec = COMPONENT_PROPS[name] as unknown as PropsSpec;
  if (!spec || !WEB_LOADERS[name]) throw new Error(`playground: no schema or loader for ${name}`);
  return {
    kind: "component",
    id: entry.slug,
    name,
    title: entry.title,
    category: entry.category,
    tier: entry.tier,
    spec,
    schema: spec.schema,
    defaultProps: spec.defaults as Props,
    meta: spec.meta,
    timing: spec.timing,
    loadWeb: WEB_LOADERS[name],
    loadRemotion: REMOTION_LOADERS[name],
    fps: DEMO_STAGE.fps,
    sizes: [STAGE_SIZE],
    ...PRESENTATION[name],
  };
});

const templateItems: TemplateItem[] = TEMPLATE_META.map((meta) => {
  const load = TEMPLATE_LOADERS[meta.slug];
  if (!load) throw new Error(`playground: no loader for template ${meta.slug}`);
  return {
    kind: "template",
    id: meta.slug,
    name: meta.id,
    title: meta.title,
    description: meta.description,
    script: meta.script,
    category: "Video templates",
    tier: "pro",
    schema: meta.schema as unknown as z.ZodObject,
    defaultProps: meta.sample as Props,
    posterSeconds: meta.posterSeconds,
    load,
    fps: 30,
    sizes: FORMAT_SIZES.map(({ name, width, height }) => ({ name, width, height })),
  };
});

/** Every playground item: components in docs catalog order, then templates. */
export const PLAYGROUND_ITEMS: readonly PlaygroundItem[] = [...componentItems, ...templateItems];

export const PLAYGROUND_CATEGORIES: readonly PlaygroundCategory[] = [
  ...new Set(PLAYGROUND_ITEMS.map((i) => i.category)),
];

const byId = new Map(PLAYGROUND_ITEMS.map((i) => [i.id, i]));

export function getItem(id: string | null | undefined): PlaygroundItem | undefined {
  return id ? byId.get(id) : undefined;
}

export const DEFAULT_ITEM_ID = "counter";
