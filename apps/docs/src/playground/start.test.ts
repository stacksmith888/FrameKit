import { compressToEncodedURIComponent } from "lz-string";
import { describe, expect, it } from "vitest";
import { DEFAULT_ITEM_ID, startingItem } from "./catalog";
import { formOf } from "./form";
import { encodeShare } from "./share";
import { playgroundStart } from "./start";
import { initialOf } from "./starting";
import { getItem } from "./test-items";

describe("playground start", () => {
  it("is the item in ?item=, as plain data that rebuilds its starting values", async () => {
    const start = await playgroundStart({ item: "bar-chart" });
    expect(start.shared).toBeNull();
    // Crosses from server to browser as JSON: no schema, no functions.
    expect(JSON.parse(JSON.stringify(start))).toEqual(start);
    const item = startingItem(start.item)!;
    expect(item.id).toBe("bar-chart");
    expect(initialOf(item)).toEqual(formOf(getItem("bar-chart")!).initial);
  });

  it("covers templates", async () => {
    const item = startingItem((await playgroundStart({ item: "changelog" })).item)!;
    expect(item.kind).toBe("template");
    expect(initialOf(item)).toEqual(formOf(getItem("changelog")!).initial);
  });

  it("falls back to the default item for unknown, missing or repeated values", async () => {
    for (const query of [{}, { item: "nope" }, { item: ["counter", "bar-chart"] }]) {
      expect((await playgroundStart(query)).item.id).toBe(DEFAULT_ITEM_ID);
    }
  });

  it("restores a share link, whose item wins over ?item=", async () => {
    const counter = getItem("counter")!;
    const values = { ...formOf(counter).initial, to: 777 };
    const s = encodeShare(
      counter,
      { itemId: "counter", values, theme: "sunset", view: "web", size: 0 },
      "dark",
    )!;
    const start = await playgroundStart({ item: "bar-chart", s });
    expect(start.item.id).toBe("counter");
    expect(start.shared).toEqual({
      itemId: "counter",
      values,
      theme: "sunset",
      view: "web",
      size: 0,
    });
  });

  it("ignores an invalid share link", async () => {
    const s = compressToEncodedURIComponent(JSON.stringify({ v: 2, itemId: "counter" }));
    const start = await playgroundStart({ item: "bar-chart", s });
    expect(start).toMatchObject({ item: { id: "bar-chart" }, shared: null });
  });
});
