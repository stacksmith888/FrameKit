// The playground's items in the browser: the plain item data (items.ts) plus loaders for their
// code (loaders.ts).
//
// Levels, so the page loads only what the item on screen needs, when it needs it:
//  - ItemInfo, here and always loaded: what the list, the header and the loaders need;
//  - StartingItem: the info plus the item's starting values (sample props, timing). Plain data:
//    the server sends it with the page (StartData, see start.ts), which hydrates with nothing
//    more;
//  - DefinedItem: plus the schema and UI hints (loadDefinition(), one chunk per item, see
//    schema-loaders.ts). The schemas bring zod and, through the kit's color fields, part of
//    Remotion: the page loads them once the visitor interacts (or another item is opened);
//  - PlaygroundItem: plus, for components, the web adapter (loadItem()), so the web preview
//    renders at once, in the server HTML too, without a Suspense boundary (which React would
//    stream in after the page's first paint).
// Remotion adapters and templates are loaded by the video previews, when play is pressed.
import type { MetaMap, PropsSpec, Timing } from "@framekit/kit/schemas";
import { componentDuration } from "@framekit/studio/props";
import type { ComponentType } from "react";
import type { z } from "zod";
import {
  DEFAULT_ITEM_ID,
  ITEM_DATA,
  withDefinition as dataWithDefinition,
  type ComponentData,
  type PlaygroundCategory,
  type Props,
  type StartData,
  type TemplateData,
} from "./items";
import { loadOnce } from "./load";
import { REMOTION_LOADERS, TEMPLATE_LOADERS, WEB_LOADERS, type LoadedTemplate } from "./loaders";

export type { PlaygroundCategory, Props, Size, StartData } from "./items";
export { DEFAULT_ITEM_ID };

export type ComponentInfo = ComponentData & {
  /** The web adapter (`@framekit/kit/web`), loaded on demand. */
  loadWeb: () => Promise<ComponentType<Props>>;
  /** The Remotion adapter (`@framekit/kit/remotion`), loaded on demand. */
  loadRemotion: () => Promise<ComponentType<Props>>;
};

export type TemplateInfo = TemplateData & {
  /** The template component and its length for a set of props, loaded on demand. */
  load: () => Promise<LoadedTemplate>;
};

export type ItemInfo = ComponentInfo | TemplateInfo;

/** What an item starts from: its info and starting values. */
export type ComponentStart = ComponentInfo & { defaultProps: Props; timing: Timing };
export type TemplateStart = TemplateInfo & { defaultProps: Props };
export type StartingItem = ComponentStart | TemplateStart;

/** What loadDefinition() adds: the schema and, for components, the UI hints. */
export type ComponentDefinition = ComponentStart & {
  schema: z.ZodObject;
  spec: PropsSpec;
  meta: MetaMap;
};
export type TemplateItem = TemplateStart & { schema: z.ZodObject };
export type DefinedItem = ComponentDefinition | TemplateItem;

export type ComponentItem = ComponentDefinition & {
  /** The web adapter (loadWeb, already loaded). */
  web: ComponentType<Props>;
  /** BrowserFrame's web adapter, for items shown in a browser frame. */
  webFrame?: ComponentType<Props>;
};

/** An item with its definition and web adapter loaded. */
export type PlaygroundItem = ComponentItem | TemplateItem;

export { componentDuration };

/** Every playground item: components in docs catalog order, then templates. */
export const ITEM_INFOS: readonly ItemInfo[] = ITEM_DATA.map((data): ItemInfo => {
  if (data.kind === "component") {
    if (!WEB_LOADERS[data.name]) throw new Error(`playground: no loader for ${data.name}`);
    return {
      ...data,
      loadWeb: WEB_LOADERS[data.name],
      loadRemotion: REMOTION_LOADERS[data.name],
    };
  }
  const load = TEMPLATE_LOADERS[data.id];
  if (!load) throw new Error(`playground: no loader for template ${data.id}`);
  return { ...data, load };
});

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

/** The item's schema, sample props and UI hints, added to its info. */
export const loadDefinition = (info: ItemInfo): Promise<DefinedItem> =>
  dataWithDefinition(info) as Promise<DefinedItem>;

async function withDefinition(info: ItemInfo): Promise<PlaygroundItem> {
  if (info.kind === "component") {
    const [item, web, webFrame] = await Promise.all([
      loadDefinition(info) as Promise<ComponentDefinition>,
      loadWeb(info),
      info.frame === "browser" ? loadWeb(getInfo("browser-frame") as ComponentInfo) : undefined,
    ]);
    return { ...item, web, webFrame };
  }
  return (await loadDefinition(info)) as TemplateItem;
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

/** The item `data` describes, or undefined if it names no item. */
export function startingItem(data: StartData): StartingItem | undefined {
  const info = getInfo(data.id);
  if (!info) return undefined;
  return info.kind === "component"
    ? { ...info, defaultProps: data.defaultProps, timing: data.timing! }
    : { ...info, defaultProps: data.defaultProps };
}
