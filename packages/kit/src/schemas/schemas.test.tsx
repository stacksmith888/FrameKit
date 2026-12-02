import { createElement, isValidElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import * as remotion from "../remotion/index.js";
import * as views from "../views/index.js";
import * as web from "../web/index.js";
import {
  COMPONENT_PROPS,
  timingSchema,
  toComponentProps,
  zColorValue,
  type ComponentName,
  type PropsSpec,
} from "./index.js";

type Def = {
  type: string;
  innerType?: z.ZodType;
  element?: z.ZodType;
  shape?: Record<string, z.ZodType>;
  defaultValue?: unknown;
};
const def = (t: z.ZodType) => (t as unknown as { _zod: { def: Def } })._zod.def;

/** Strips optional / default / nullable wrappers. */
function unwrap(t: z.ZodType): z.ZodType {
  let cur = t;
  for (let d = def(cur); d.innerType; d = def(cur)) cur = d.innerType;
  return cur;
}

/** Every field path of a schema, with `[]` for array items: `data`, `data[].label`, ... */
function paths(shape: Record<string, z.ZodType>, prefix = ""): string[] {
  return Object.entries(shape).flatMap(([key, t]) => {
    const path = prefix + key;
    const inner = unwrap(t);
    const d = def(inner);
    if (d.type === "array" && d.element && def(unwrap(d.element)).type === "object") {
      return [path, ...paths(def(unwrap(d.element)).shape!, `${path}[].`)];
    }
    return [path];
  });
}

const entries = Object.entries(COMPONENT_PROPS) as [ComponentName, PropsSpec][];
const viewOf = (name: string) =>
  (views as unknown as Record<string, ComponentType<Record<string, unknown>>>)[`${name}View`]!;

describe("component prop schemas", () => {
  it("cover every component the kit exports, in every entry", () => {
    const viewNames = Object.keys(views)
      .filter((k) => k.endsWith("View"))
      .map((k) => k.slice(0, -"View".length))
      .sort();
    expect(Object.keys(COMPONENT_PROPS).sort()).toEqual(viewNames);
    for (const name of viewNames) {
      expect(web, `web exports ${name}`).toHaveProperty(name);
      expect(remotion, `remotion exports ${name}`).toHaveProperty(name);
    }
  });

  it.each(entries)("%s: sample props and timing pass the schema", (name, spec) => {
    expect(spec.component).toBe(name);
    const parsed = spec.schema.safeParse(spec.defaults);
    expect(parsed.success, parsed.success ? "" : z.prettifyError(parsed.error)).toBe(true);
    expect(timingSchema.safeParse(spec.timing).success).toBe(true);
  });

  it.each(entries)("%s: meta labels every field, and only real fields", (_, spec) => {
    const all = paths(spec.schema.shape);
    const top = Object.keys(spec.schema.shape);
    for (const key of top) {
      const meta = spec.meta[key];
      expect(meta, `meta for ${key}`).toBeDefined();
      expect(meta && "group" in meta, `group for ${key}`).toBe(true);
    }
    for (const key of Object.keys(spec.meta)) expect(all, `meta key ${key}`).toContain(key);
  });

  it.each(entries)("%s: slots are strings or lists of strings", (_, spec) => {
    for (const [key, meta] of Object.entries(spec.meta)) {
      if (!("slot" in meta) || !meta.slot) continue;
      const d = def(unwrap(spec.schema.shape[key]!));
      const ok =
        d.type === "string" || (d.type === "array" && def(unwrap(d.element!)).type === "string");
      expect(ok, `${key} is a string slot`).toBe(true);
    }
  });

  // A schema `.default(x)` must be the component's own default: code export leaves such props
  // out. So drawing the View with `x` set explicitly must equal drawing it without the prop.
  it.each(entries)("%s: schema defaults match the component's built-in defaults", (name, spec) => {
    const View = viewOf(name);
    const draw = (props: Record<string, unknown>) =>
      renderToStaticMarkup(createElement(View, { progress: 0.6, ...props }));
    for (const [key, field] of Object.entries(spec.schema.shape)) {
      const d = def(field);
      if (d.type !== "default") continue;
      const base: Record<string, unknown> = { ...spec.defaults };
      delete base[key];
      const without = draw(toComponentProps(spec, base));
      const withDefault = draw(toComponentProps(spec, { ...base, [key]: d.defaultValue }));
      const same = withDefault === without;
      expect(
        same,
        `${name}.${key}: .default(${JSON.stringify(d.defaultValue)}) changes the output`,
      ).toBe(true);
    }
  });
});

describe("shared schema helpers", () => {
  it("colors accept theme tokens and CSS colors, and reject junk", () => {
    const c = zColorValue();
    for (const ok of [
      "primary",
      "chart-3",
      "#7c83ff",
      "rgb(10, 20, 30)",
      "rgba(0,0,0,0.5)",
      "hsl(200, 50%, 40%)",
      "red",
    ]) {
      expect(c.safeParse(ok).success, ok).toBe(true);
    }
    for (const bad of ["primery", "#12", "not a color", ""]) {
      expect(c.safeParse(bad).success, bad).toBe(false);
    }
  });

  it("toComponentProps turns slots into elements and resolves images", () => {
    const grid = toComponentProps(COMPONENT_PROPS.GridReveal, { items: ["A", "B"] });
    expect((grid.items as unknown[]).every(isValidElement)).toBe(true);
    expect(renderToStaticMarkup(<>{grid.items as never}</>)).toContain(">A</div>");

    const split = toComponentProps(
      COMPONENT_PROPS.SplitCompare,
      { before: "/a.png", after: "/b.png" },
      (src) => `https://cdn.example${src}`,
    );
    expect(renderToStaticMarkup(<>{split.before as never}</>)).toContain(
      'src="https://cdn.example/a.png"',
    );

    const quote = toComponentProps(
      COMPONENT_PROPS.QuoteCard,
      { quote: "q", name: "n", avatar: "/ada.svg" },
      (src) => `/public${src}`,
    );
    expect(quote.avatar).toBe("/public/ada.svg");
  });
});
