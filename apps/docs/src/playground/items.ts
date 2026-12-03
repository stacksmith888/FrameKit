// The playground's items as plain data: every kit component and video template, with
// their definitions (schema, sample props, UI hints) loaded on demand. No component code, so the
// server can use this to work out where the page starts (start.ts); catalog.ts adds the code
// loaders for the browser.
//
// Nothing here is new data. It joins what already exists:
//  - tier, category and title: the docs catalog index (src/lib/catalog-index.ts, without the
//    docs pages' copy) and the template info;
//  - schema, sample props, UI hints and timing: the kit schemas (@framekit/kit/schemas) and the
//    template schemas.
import type { ComponentName, MetaMap, PropsSpec, Timing } from "@framekit/kit/schemas";
import { DEMO_STAGE } from "@framekit/studio/demos";
import { PRESENTATION, type Presentation } from "@framekit/studio/props";
import { FORMAT_SIZES, TEMPLATE_INFO, type TemplateInfo } from "@framekit/studio/templates/info";
import type { z } from "zod";
import {
  catalogIndex as docsCatalog,
  type Category,
  type Pack,
  type Tier,
} from "@/lib/catalog-index";
import { PAID_PLANS } from "@/lib/plans";
import { SPEC_LOADERS, TEMPLATE_SCHEMA_LOADERS } from "./schema-loaders";

export type Props = Record<string, unknown>;
export type Size = { name: string; width: number; height: number };
export type PlaygroundCategory = Category | "Video templates";

type DataBase = {
  /** URL slug, also the `?item=` value. */
  id: string;
  /** Exported component name or template id. */
  name: string;
  title: string;
  category: PlaygroundCategory;
  tier: Tier;
  /** The release it came in: the original set, or Pack 2. */
  pack: Pack;
  fps: number;
  /** Video sizes; the first is the default. Templates offer three. */
  sizes: readonly Size[];
};

export type ComponentData = DataBase &
  Presentation & {
    kind: "component";
    name: ComponentName;
  };

export type TemplateData = DataBase & {
  kind: "template";
  /** Templates are in the paid tier when paid plans are on. */
  tier: Tier;
  category: "Video templates";
  /** `pnpm render:<script>` */
  script: string;
  /** Seconds into the video that make a good still (the docs poster frame). */
  posterSeconds: number;
};

export type ItemData = ComponentData | TemplateData;

/** An item's definition: its schema, starting values and, for components, UI hints. */
export type ComponentDefinitionData = {
  schema: z.ZodObject;
  defaultProps: Props;
  spec: PropsSpec;
  meta: MetaMap;
  timing: Timing;
};
export type TemplateDefinitionData = { schema: z.ZodObject; defaultProps: Props };

/** Item data with its starting values: what the page starts from (see starting.ts). */
export type StartingData =
  | (ComponentData & { defaultProps: Props; timing: Timing })
  | (TemplateData & { defaultProps: Props });

/** Item data with its definition: what forms and share links are built from. */
export type DefinedData =
  (ComponentData & ComponentDefinitionData) | (TemplateData & TemplateDefinitionData);

const STAGE_SIZE: Size = { name: "Landscape", width: DEMO_STAGE.width, height: DEMO_STAGE.height };

const components: ComponentData[] = docsCatalog.map((entry) => {
  const name = entry.name as ComponentName;
  if (!SPEC_LOADERS[name]) throw new Error(`playground: no schema for ${name}`);
  return {
    kind: "component",
    id: entry.slug,
    name,
    title: entry.title,
    category: entry.category,
    tier: entry.tier,
    pack: entry.pack,
    fps: DEMO_STAGE.fps,
    sizes: [STAGE_SIZE],
    ...PRESENTATION[name],
  };
});

const templates: TemplateData[] = TEMPLATE_INFO.map((info) => {
  if (!TEMPLATE_SCHEMA_LOADERS[info.slug]) {
    throw new Error(`playground: no schema for template ${info.slug}`);
  }
  return {
    kind: "template",
    id: info.slug,
    name: info.id,
    title: info.title,
    script: info.script,
    category: "Video templates",
    tier: PAID_PLANS ? "pro" : "free",
    pack: (info as TemplateInfo).pack ?? "core",
    posterSeconds: info.posterSeconds,
    fps: 30,
    sizes: FORMAT_SIZES.map(({ name, width, height }) => ({ name, width, height })),
  };
});

/** Every item: components in docs catalog order, then templates. */
export const ITEM_DATA: readonly ItemData[] = [...components, ...templates];

const byId = new Map(ITEM_DATA.map((i) => [i.id, i]));

export function getData(id: string | null | undefined): ItemData | undefined {
  return id ? byId.get(id) : undefined;
}

export const DEFAULT_ITEM_ID = "counter";

/**
 * The item's definition (one chunk per item), added to `item`. Other fields of `item` (the code
 * loaders catalog.ts adds) are kept.
 */
export async function withDefinition(item: ItemData): Promise<DefinedData> {
  if (item.kind === "component") {
    const spec = await SPEC_LOADERS[item.name]();
    return {
      ...item,
      spec,
      schema: spec.schema,
      defaultProps: spec.defaults as Props,
      meta: spec.meta,
      timing: spec.timing,
    };
  }
  const { schema, sample } = await TEMPLATE_SCHEMA_LOADERS[item.id]!();
  return { ...item, schema, defaultProps: sample };
}

/**
 * What the page starts from, as plain data for the server to send with the page: the item's data
 * and starting values. The browser hydrates with this alone, without the catalog (catalog.ts:
 * every item and its code loaders), which loads once the visitor interacts.
 */
export type StartData = StartingData;

export function startData(item: DefinedData): StartData {
  const data = getData(item.id)!;
  return data.kind === "component" && item.kind === "component"
    ? { ...data, defaultProps: item.defaultProps, timing: item.timing }
    : { ...(data as TemplateData), defaultProps: item.defaultProps };
}
