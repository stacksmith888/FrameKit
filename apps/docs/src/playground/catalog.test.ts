import * as RemotionKit from "@framekit/kit/remotion";
import * as Views from "@framekit/kit/views";
import * as WebKit from "@framekit/kit/web";
import { TEMPLATES } from "@framekit/studio/templates";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  componentDuration,
  getInfo,
  ITEM_INFOS,
  loadedItem,
  loadItem,
  PLAYGROUND_CATEGORIES,
  type ComponentItem,
  type TemplateItem,
} from "./catalog";
import { getItem, PLAYGROUND_ITEMS } from "./test-items";
import { DECLARED_PRO } from "@/lib/catalog-index";

const components = PLAYGROUND_ITEMS.filter((i): i is ComponentItem => i.kind === "component");
const templates = PLAYGROUND_ITEMS.filter((i): i is TemplateItem => i.kind === "template");

/** Component names the kit exports, taken from its views (one View per component). */
const kitComponents = Object.keys(Views)
  .filter((k) => k.endsWith("View"))
  .map((k) => k.slice(0, -"View".length));

describe("playground catalog", () => {
  it("lists every exported kit component exactly once, plus the templates", () => {
    expect(kitComponents).toHaveLength(42);
    expect(components.map((c) => c.name).sort()).toEqual([...kitComponents].sort());
    expect(templates.map((t) => t.id)).toEqual([
      "product-launch",
      "stats-recap",
      "changelog",
      "testimonial-reel",
      "year-in-review",
      "milestone-celebration",
      "audiogram",
      "speaker-announcement",
      "feature-spotlight",
      "ai-product-demo",
      "app-preview",
      "launch-day-kit",
    ]);
    const ids = PLAYGROUND_ITEMS.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(getItem("counter")?.name).toBe("Counter");
    expect(getItem("nope")).toBeUndefined();
  });

  it("lists items without their definitions and loads each one once, on demand", async () => {
    expect(ITEM_INFOS.map((i) => i.id)).toEqual(PLAYGROUND_ITEMS.map((i) => i.id));
    const info = getInfo("kpi-card")!;
    expect(info).not.toHaveProperty("schema");
    expect(info).not.toHaveProperty("defaultProps");
    expect(loadItem("kpi-card")).toBe(loadItem("kpi-card"));
    const item = await loadItem("kpi-card");
    expect(item).toMatchObject(info);
    expect(loadedItem("kpi-card")).toBe(item);
    await expect(loadItem("nope")).rejects.toThrow("no item nope");
  });

  it("loads the kit's own web and Remotion adapters, one module per component", async () => {
    const web = WebKit as unknown as Record<string, unknown>;
    const remotion = RemotionKit as unknown as Record<string, unknown>;
    for (const c of components) {
      expect(await c.loadWeb(), c.name).toBe(web[c.name]);
      expect(c.web, c.name).toBe(web[c.name]);
      expect(c.webFrame, c.name).toBe(c.frame === "browser" ? web.BrowserFrame : undefined);
      expect(await c.loadRemotion(), c.name).toBe(remotion[c.name]);
    }
  });

  it("loads each template from its own module", async () => {
    for (const t of templates) {
      const loaded = await t.load();
      const studio = TEMPLATES.find((x) => x.id === t.name)!;
      expect(loaded.component).toBe(studio.component);
    }
  });

  it("makes every item free without paid plans (18 components are Pro when they are on)", () => {
    expect(PLAYGROUND_ITEMS.every((i) => i.tier === "free")).toBe(true);
    expect(PLAYGROUND_ITEMS).toHaveLength(54);
    expect(DECLARED_PRO).toBe(18);
  });

  it.each(PLAYGROUND_ITEMS.map((i) => [i.id, i] as const))(
    "%s: default props pass its schema",
    (_, item) => {
      expect(item.schema).toBeInstanceOf(z.ZodObject);
      const res = item.schema.safeParse(item.defaultProps);
      expect(res.success, res.success ? "" : z.prettifyError(res.error)).toBe(true);
    },
  );

  it("gives templates three sizes and a length that follows the props", async () => {
    for (const t of templates) {
      expect(t.sizes.map((s) => `${s.width}x${s.height}`)).toEqual([
        "1080x1920",
        "1080x1080",
        "1920x1080",
      ]);
      const { duration } = await t.load();
      expect(duration(t.defaultProps)).toBeGreaterThan(t.fps * 10);
      expect(t.posterSeconds).toBeGreaterThan(0);
    }
  });

  it("makes component videos long enough for the animation plus a pause", () => {
    for (const c of components) {
      expect(c.sizes).toEqual([{ name: "Landscape", width: 1280, height: 720 }]);
      const frames = componentDuration(c.timing, c.fps);
      expect(frames).toBeGreaterThanOrEqual((c.timing.delay + c.timing.duration) * c.fps);
    }
  });

  it("groups items in the docs category order, templates last", () => {
    expect(PLAYGROUND_CATEGORIES).toEqual([
      "Data & charts",
      "Text & titles",
      "Product UI mockups",
      "Layout & transitions",
      "Brand",
      "Video templates",
    ]);
  });
});
