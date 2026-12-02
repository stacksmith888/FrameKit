// The playground's single list of items: the 24 kit components and the 4 video templates.
//
// Nothing here is new data. It joins what already exists:
//  - tier, category and title: the docs catalog (src/lib/catalog.ts);
//  - schema, sample props, UI hints and timing: the kit schemas (@framekit/kit/schemas);
//  - components: the web and Remotion adapters of the kit;
//  - templates: the studio template definitions, their sample props and the 3 formats.
import * as RemotionKit from "@framekit/kit/remotion";
import {
  COMPONENT_PROPS,
  type ComponentName,
  type MetaMap,
  type PropsSpec,
  type Timing,
} from "@framekit/kit/schemas";
import * as WebKit from "@framekit/kit/web";
import { DEMO_STAGE } from "@framekit/studio/demos";
import { componentDuration, PRESENTATION, type Presentation } from "@framekit/studio/props";
import { TEMPLATES } from "@framekit/studio/templates";
import { FORMAT_SIZES, TEMPLATE_META } from "@framekit/studio/templates/meta";
import type { ComponentType } from "react";
import type { z } from "zod";
import { catalog as docsCatalog, type Category, type Tier } from "@/lib/catalog";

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
    WebComponent: ComponentType<Props>;
    RemotionComponent: ComponentType<Props>;
  };

export type TemplateItem = ItemBase & {
  kind: "template";
  tier: "pro";
  category: "Video templates";
  description: string;
  /** `pnpm render:<script>` */
  script: string;
  Component: ComponentType<Props>;
  /** Length in frames for a set of props (templates grow with their content). */
  durationInFrames: (props: Props) => number;
};

export type PlaygroundItem = ComponentItem | TemplateItem;

export { componentDuration };

const STAGE_SIZE: Size = { name: "Landscape", width: DEMO_STAGE.width, height: DEMO_STAGE.height };

const componentItems: ComponentItem[] = docsCatalog.map((entry) => {
  const name = entry.name as ComponentName;
  const spec = COMPONENT_PROPS[name] as unknown as PropsSpec;
  const web = (WebKit as unknown as Record<string, ComponentType<Props>>)[name];
  const remotion = (RemotionKit as unknown as Record<string, ComponentType<Props>>)[name];
  if (!spec || !web || !remotion) throw new Error(`playground: no schema or adapter for ${name}`);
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
    WebComponent: web,
    RemotionComponent: remotion,
    fps: DEMO_STAGE.fps,
    sizes: [STAGE_SIZE],
    ...PRESENTATION[name],
  };
});

const templateItems: TemplateItem[] = TEMPLATE_META.map((meta) => {
  const template = TEMPLATES.find((t) => t.id === meta.id);
  if (!template) throw new Error(`playground: no template ${meta.id}`);
  // Each template is typed by its own props; the playground handles them as plain objects
  // that have passed the template's schema.
  const t = template as unknown as {
    component: ComponentType<Props>;
    duration: (props: Props) => number;
  };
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
    Component: t.component,
    durationInFrames: (props) => t.duration(props),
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
