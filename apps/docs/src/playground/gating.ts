// What the playground unlocks, and for whom. Every item can be previewed and edited. Without a
// license, the code of Pro items is not generated or put in the page (the code panel shows
// placeholder lines instead) and their video preview is watermarked. Signed-in customers get
// what their active licenses include (see access.tsx): Pro components, and templates on Pro and
// Team. The single place these decisions are made.
import type { PlaygroundItem } from "./catalog";

export const UNLOCK_HREF = "/pricing";

/** What the visitor's licenses unlock (from /api/account/access). */
export type Access = { proComponents: boolean; templates: boolean };
export const NO_ACCESS: Access = { proComponents: false, templates: false };

/** True if the visitor may see and copy this item's code, unwatermarked. */
export function isUnlocked(item: PlaygroundItem, access: Access): boolean {
  if (item.tier !== "pro") return true;
  return item.kind === "template" ? access.templates : access.proComponents;
}

/** True if the item's exported code is withheld. */
export function isCodeLocked(item: PlaygroundItem, access: Access = NO_ACCESS): boolean {
  return !isUnlocked(item, access);
}

/** True if the video preview carries the "FrameKit Pro preview" watermark (web preview never). */
export function hasPreviewWatermark(item: PlaygroundItem, access: Access = NO_ACCESS): boolean {
  return !isUnlocked(item, access);
}

export const WATERMARK_TEXT = "FrameKit Pro preview";

/** Shown, blurred, in place of withheld code. Generic on purpose: no item's real code. */
export const PLACEHOLDER_CODE = [
  'import { Component } from "@framekit/kit/web";',
  "",
  "export function Example() {",
  "  return (",
  "    <Component",
  "      data={data}",
  "      durationMs={1600}",
  '      className="text-xl"',
  "    />",
  "  );",
  "}",
].join("\n");
