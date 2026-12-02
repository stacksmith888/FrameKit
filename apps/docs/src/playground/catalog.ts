// The playground's single list of items: the 24 kit components and the 4 video templates.
//
// Nothing here is new data. It joins what already exists:
//  - tier, category and title: the docs catalog (src/lib/catalog.ts) and the template info;
//  - schema, sample props, UI hints and timing: the kit schemas (@framekit/kit/schemas) and the
//    template schemas;
//  - components and templates: their code.
//
// Two levels, so the page loads only what the item on screen needs:
//  - ItemInfo, here and always loaded: what the list, the header and the loaders need;
//  - PlaygroundItem: the info plus the item's definition (schema, sample props, UI hints) and,
//    for components, the web adapter, loaded on demand with loadItem(), one chunk each (see
//    loaders.ts). The schemas bring zod and, through the kit's color fields, part of Remotion:
//    the page doesn't pay for that (or for the 27 other items) before an item is shown.
// The web adapter comes with the item so the web preview renders at once, in the server HTML
// too, without a Suspense boundary (which React would stream in after the page's first paint).
// Remotion adapters and templates are loaded by the video previews, after the page is idle.
import type { ComponentName, MetaMap, PropsSpec, Timing } from "@framekit/kit/schemas";
import { DEMO_STAGE } from "@framekit/studio/demos";
import { componentDuration, PRESENTATION, type Presentation } from "@framekit/studio/props";
import { FORMAT_SIZES, TEMPLATE_INFO } from "@framekit/studio/templates/info";
import type { ComponentType } from "react";
import type { z } from "zod";
import { catalog as docsCatalog, type Category, type Tier } from "@/lib/catalog";
import { loadOnce } from "./load";
import {
  REMOTION_LOADERS,
  SPEC_LOADERS,
  TEMPLATE_LOADERS,
  TEMPLATE_SCHEMA_LOADERS,
  WEB_LOADERS,
  type LoadedTemplate,
} from "./loaders";

export type Props = Record<string, unknown>;
export type Size = { name: string; width: number; height: number };
export type PlaygroundCategory = Category | "Video templates";

type InfoBase = {
  /** URL slug, also the `?item=` value. */
  id: string;
  /** Exported component name or template id. */
  name: string;
  title: string;
  category: PlaygroundCategory;
  tier: Tier;
  fps: number;
  /** Video sizes; the first is the default. Templates offer three. */
  sizes: readonly Size[];
};

export type ComponentInfo = InfoBase &
  Presentation & {
    kind: "component";
    name: ComponentName;
    /** The web adapter (`@framekit/kit/web`), loaded on demand. */
    loadWeb: () => Promise<ComponentType<Props>>;
    /** The Remotion adapter (`@framekit/kit/remotion`), loaded on demand. */
    loadRemotion: () => Promise<ComponentType<Props>>;
  };

export type TemplateInfo = InfoBase & {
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

export type ItemInfo = ComponentInfo | TemplateInfo;

/** What loadItem() adds: the item's definition. */
type Definition = {
  schema: z.ZodObject;
  defaultProps: Props;
};

export type ComponentItem = ComponentInfo &
  Definition & {
    spec: PropsSpec;
    meta: MetaMap;
    timing: Timing;
    /** The web adapter (loadWeb, already loaded). */
    web: ComponentType<Props>;
    /** BrowserFrame's web adapter, for items shown in a browser frame. */
    webFrame?: ComponentType<Props>;
  };

export type TemplateItem = TemplateInfo & Definition;

/** An item with its definition loaded. */
export type PlaygroundItem = ComponentItem | TemplateItem;

export { componentDuration };

const STAGE_SIZE: Size = { name: "Landscape", width: DEMO_STAGE.width, height: DEMO_STAGE.height };

const componentInfos: ComponentInfo[] = docsCatalog.map((entry) => {
  const name = entry.name as ComponentName;
  if (!SPEC_LOADERS[name] || !WEB_LOADERS[name]) {
    throw new Error(`playground: no schema or loader for ${name}`);
  }
  return {
    kind: "component",
    id: entry.slug,
    name,
    title: entry.title,
    category: entry.category,
    tier: entry.tier,
    loadWeb: WEB_LOADERS[name],
    loadRemotion: REMOTION_LOADERS[name],
    fps: DEMO_STAGE.fps,
    sizes: [STAGE_SIZE],
    ...PRESENTATION[name],
  };
});

const templateInfos: TemplateInfo[] = TEMPLATE_INFO.map((info) => {
  const load = TEMPLATE_LOADERS[info.slug];
  if (!load || !TEMPLATE_SCHEMA_LOADERS[info.slug]) {
    throw new Error(`playground: no loader for template ${info.slug}`);
  }
  return {
    kind: "template",
    id: info.slug,
    name: info.id,
    title: info.title,
    description: info.description,
    script: info.script,
    category: "Video templates",
    tier: "pro",
    posterSeconds: info.posterSeconds,
    load,
    fps: 30,
    sizes: FORMAT_SIZES.map(({ name, width, height }) => ({ name, width, height })),
  };
});

/** Every playground item: components in docs catalog order, then templates. */
export const ITEM_INFOS: readonly ItemInfo[] = [...componentInfos, ...templateInfos];

export const PLAYGROUND_CATEGORIES: readonly PlaygroundCategory[] = [
  ...new Set(ITEM_INFOS.map((i) => i.category)),
];

const byId = new Map(ITEM_INFOS.map((i) => [i.id, i]));

export function getInfo(id: string | null | undefined): ItemInfo | undefined {
  return id ? byId.get(id) : undefined;
}

const loaded = new Map<string, PlaygroundItem>();

/** A component's web adapter, requested once per page. */
export const loadWeb = (info: ComponentInfo) => loadOnce(`web:${info.name}`, info.loadWeb);

async function withDefinition(info: ItemInfo): Promise<PlaygroundItem> {
  if (info.kind === "component") {
    const [spec, web, webFrame] = await Promise.all([
      SPEC_LOADERS[info.name](),
      loadWeb(info),
      info.frame === "browser" ? loadWeb(getInfo("browser-frame") as ComponentInfo) : undefined,
    ]);
    return {
      ...info,
      web,
      webFrame,
      spec,
      schema: spec.schema,
      defaultProps: spec.defaults as Props,
      meta: spec.meta,
      timing: spec.timing,
    };
  }
  const { schema, sample } = await TEMPLATE_SCHEMA_LOADERS[info.id]!();
  return { ...info, schema, defaultProps: sample };
}

/**
 * The item with its definition. The promise is the same on every call (so it can be read with
 * React's `use()`), and the item is the same object for the rest of the page's life.
 */
export function loadItem(id: string): Promise<PlaygroundItem> {
  const info = getInfo(id);
  if (!info) return Promise.reject(new Error(`playground: no item ${id}`));
  return loadOnce(`item:${id}`, async () => {
    const item = loaded.get(id) ?? (await withDefinition(info));
    loaded.set(id, item);
    return item;
  });
}

/** The item, if loadItem() has finished for it. */
export function loadedItem(id: string): PlaygroundItem | undefined {
  return loaded.get(id);
}

export const DEFAULT_ITEM_ID = "counter";
