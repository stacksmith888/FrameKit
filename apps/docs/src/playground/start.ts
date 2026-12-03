// Where the playground starts, worked out on the server from the page's query: the item in
// `?item=` (or a share link's, `?s=`), with its starting values and the state the link restores.
// The page sends it to the browser as plain data, so the browser hydrates without the item's
// schema (zod, and Remotion through the color fields), which it loads once the visitor
// interacts (see ui/Playground.tsx).
//
// Server code imports items.ts, never catalog.ts: see the note in loaders.ts.
import { z } from "zod";
import { DEFAULT_ITEM_ID, getData, startData, withDefinition, type StartData } from "./items";
import { parseShare, restoreShare } from "./share-decode";
import type { ShareState } from "./share";

export type PlaygroundStart = { item: StartData; shared: ShareState | null };

// One value each (a repeated parameter is ignored); a share link is a few kB at most.
const querySchema = z.object({
  item: z.string().max(100).optional().catch(undefined),
  s: z.string().max(16_000).optional().catch(undefined),
});

export async function playgroundStart(query: Record<string, unknown>): Promise<PlaygroundStart> {
  const { item, s } = querySchema.parse(query);
  const link = parseShare(s);
  const data = getData(link?.itemId ?? item) ?? getData(DEFAULT_ITEM_ID)!;
  const defined = await withDefinition(data);
  return { item: startData(defined), shared: link && restoreShare(link, defined) };
}
