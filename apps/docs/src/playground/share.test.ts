import { compressToEncodedURIComponent } from "lz-string";
import { describe, expect, it } from "vitest";
import { getItem, PLAYGROUND_ITEMS } from "./test-items";
import { formOf } from "./form";
import { encodeShare, propsDiff, withoutLocalImages, type ShareState } from "./share";
import { decodeShare } from "./share-decode";
import { startingSize, startingTheme } from "./starting";
import type { Values } from "./values";

const fresh = (itemId: string): ShareState => {
  const item = getItem(itemId)!;
  return {
    itemId,
    values: formOf(item).initial,
    theme: startingTheme(item, "dark"),
    view: "split",
    size: startingSize(item),
  };
};

const encode = (state: ShareState) => encodeShare(getItem(state.itemId)!, state, "dark");

describe("share links", () => {
  it("are not needed for an item as it starts", () => {
    for (const item of PLAYGROUND_ITEMS) expect(encode(fresh(item.id))).toBeNull();
  });

  it("round-trip edited props, theme, view and size", async () => {
    const start = fresh("bar-chart");
    const state: ShareState = {
      ...start,
      values: { ...start.values, data: [{ label: "Q1", value: 9 }], duration: 3 },
      theme: "sunset",
      view: "video",
    };
    const s = encode(state)!;
    expect(s).toMatch(/^[\w+$-]+$/);
    expect(await decodeShare(s)).toEqual(state);
  });

  it("round-trip a removed optional prop", async () => {
    const start = fresh("counter");
    const { prefix: _removed, ...values } = start.values;
    const decoded = await decodeShare(encode({ ...start, values }));
    expect(decoded?.values).toEqual(values);
    expect(decoded?.values).not.toHaveProperty("prefix");
  });

  it("round-trip a template's size and nested edits", async () => {
    const start = fresh("changelog");
    const values = { ...start.values, version: "9.9" };
    const decoded = await decodeShare(encode({ ...start, values, size: 0 }));
    expect(decoded).toEqual({ ...start, values, size: 0 });
  });

  it("store only the props that changed", () => {
    expect(propsDiff({ a: 1, b: [1, 2], c: 3 }, { a: 1, b: [1, 2], d: 4 })).toEqual({
      c: 3,
      d: null,
    });
  });

  it("leave out local images and fall back to the starting image", async () => {
    const start = fresh("logo-reveal");
    const values = { ...start.values, logo: "blob:http://localhost:3000/abc", wordmark: "Hi" };
    const s = encode({ ...start, values })!;
    const decoded = (await decodeShare(s))!;
    expect(JSON.stringify(decoded)).not.toContain("blob:");
    expect(decoded.values.logo).toBe(start.values.logo);
    expect(decoded.values.wordmark).toBe("Hi");
  });

  it("replace local images inside lists with the first item's image", () => {
    const initial: Values = { people: [{ avatar: "/a.svg" }] };
    const now = { people: [{ avatar: "/a.svg" }, { avatar: "blob:x" }] };
    expect(withoutLocalImages(now, initial)).toEqual({
      people: [{ avatar: "/a.svg" }, { avatar: "/a.svg" }],
    });
  });

  it("reject garbage, unknown items and bad fields", async () => {
    const enc = (x: unknown) => compressToEncodedURIComponent(JSON.stringify(x));
    const ok = { v: 1, itemId: "counter", props: {}, theme: "dark", view: "web", size: 0 };
    expect(await decodeShare(null)).toBeNull();
    expect(await decodeShare("not-lz")).toBeNull();
    expect(await decodeShare(enc({ ...ok, itemId: "nope" }))).toBeNull();
    expect(await decodeShare(enc({ ...ok, theme: "neon" }))).toBeNull();
    expect(await decodeShare(enc({ ...ok, view: "grid" }))).toBeNull();
    expect((await decodeShare(enc(ok)))?.view).toBe("web");
  });

  it("fall back to the starting props when shared props no longer validate", async () => {
    const enc = compressToEncodedURIComponent(
      JSON.stringify({
        v: 1,
        itemId: "counter",
        props: { to: "lots" },
        theme: "dark",
        view: "split",
        size: 0,
      }),
    );
    expect((await decodeShare(enc))?.values).toEqual(formOf(getItem("counter")!).initial);
  });

  it("clamp the size to the item's sizes", async () => {
    const enc = compressToEncodedURIComponent(
      JSON.stringify({ v: 1, itemId: "counter", props: {}, theme: "dark", view: "split", size: 7 }),
    );
    expect((await decodeShare(enc))?.size).toBe(0);
  });
});
