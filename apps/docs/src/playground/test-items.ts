// For tests: every playground item with its definition loaded, and a synchronous lookup.
import { ITEM_INFOS, loadedItem, loadItem, type PlaygroundItem } from "./catalog";

export const PLAYGROUND_ITEMS: readonly PlaygroundItem[] = await Promise.all(
  ITEM_INFOS.map((i) => loadItem(i.id)),
);

export const getItem = (id: string | null | undefined): PlaygroundItem | undefined =>
  id ? loadedItem(id) : undefined;
