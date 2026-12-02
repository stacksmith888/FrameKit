// What the public playground unlocks. Every item can be previewed and edited; the code of Pro
// items is not generated or put in the page (the code panel shows placeholder lines instead).
// The single place to change if a signed-in Pro state is added later.
import type { PlaygroundItem } from "./catalog";

export const UNLOCK_HREF = "/pricing";

/** True if the item's exported code is withheld. */
export function isCodeLocked(item: PlaygroundItem): boolean {
  return item.tier === "pro";
}

/** True if the video preview carries the "FrameKit Pro preview" watermark (web preview never). */
export function hasPreviewWatermark(item: PlaygroundItem): boolean {
  return item.tier === "pro";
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
