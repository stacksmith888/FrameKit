// The items whose definition and code have loaded, and a way to load one, without the catalog.
//
// The catalog (catalog.ts: every item's data and code loaders) is not needed to show the page:
// the server sends the item on screen as plain data (start.ts), and the browser hydrates with
// that. So the page's own code imports this module, which loads the catalog when an item is
// first wanted (the visitor interacts, or picks another item), and reads loaded items from here.
import type { PlaygroundItem } from "./catalog";
import { loadOnce } from "./load";

const loaded = new Map<string, PlaygroundItem>();

/** The item, if it has finished loading. */
export function loadedItem(id: string): PlaygroundItem | undefined {
  return loaded.get(id);
}

/** Records a loaded item (catalog.ts, once it has loaded one). */
export function setLoaded(item: PlaygroundItem): void {
  loaded.set(item.id, item);
}

/** The catalog module, requested once per page. */
export const loadCatalog = () => loadOnce("catalog", () => import("./catalog"));

/**
 * The item with its definition (catalog.ts's loadItem, with the catalog loaded first). The same
 * promise on every call, so it can be read with React's `use()`.
 */
export function loadItem(id: string): Promise<PlaygroundItem> {
  return loadOnce(`loaded-item:${id}`, () => loadCatalog().then((c) => c.loadItem(id)));
}
