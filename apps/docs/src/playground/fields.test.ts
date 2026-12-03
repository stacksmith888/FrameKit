import { describe, expect, it } from "vitest";
import { getItem, PLAYGROUND_ITEMS } from "./test-items";
import type { Field } from "./fields";
import { formOf } from "./form";
import { emptyValue, errorsOf, getIn, sameValue, setIn } from "./values";

function walk(fields: Field[], visit: (f: Field) => void) {
  for (const f of fields) {
    visit(f);
    if (f.kind === "object") walk(f.fields, visit);
    if (f.kind === "list") walk([f.item], visit);
    if (f.kind === "regions") walk([f.list], visit);
    if (f.kind === "union") for (const v of f.variants) walk(v.fields, visit);
  }
}

const form = (id: string) => formOf(getItem(id)!);
const top = (id: string, key: string) => form(id).fields.find((f) => f.key === key)!;

describe("schema → fields", () => {
  it.each(PLAYGROUND_ITEMS.map((i) => [i.id, i] as const))(
    "%s: every field has a real control and a label",
    (_, item) => {
      const f = formOf(item);
      expect(f.sections.length).toBeGreaterThan(0);
      walk(f.fields, (field) => {
        expect(field.kind, `${item.id}.${field.key}`).not.toBe("json");
        expect(field.label.length).toBeGreaterThan(0);
      });
      // Every top-level field lands in exactly one section.
      const shown = f.sections.flatMap((s) => s.fields.map((x) => x.key.split(".")[0]));
      expect(new Set(shown)).toEqual(new Set(f.fields.map((x) => x.key)));
    },
  );

  it("maps zod types to controls", () => {
    expect(top("bar-chart", "height")).toMatchObject({
      kind: "number",
      integer: true,
      min: 80,
      max: 800,
      sliderMin: 80,
      sliderMax: 800,
      step: 10,
      schemaDefault: 240,
    });
    expect(top("bar-chart", "orientation")).toMatchObject({
      kind: "enum",
      options: ["vertical", "horizontal"],
    });
    expect(top("bar-chart", "showGrid")).toMatchObject({ kind: "boolean", optional: true });
    const color = top("bar-chart", "color");
    expect(color.kind).toBe("color");
    expect(color.kind === "color" && color.tokens).toContain("chart-2");
    expect(top("word-reveal", "text")).toMatchObject({ kind: "text", multiline: true });
    expect(top("quote-card", "avatar")).toMatchObject({ kind: "image", optional: true });
    expect(top("kpi-card", "sparkline")).toMatchObject({ kind: "numberList" });
    expect(top("split-compare", "positions")).toMatchObject({ kind: "numberList", min: 0, max: 1 });
  });

  it("uses meta labels, ranges and steps, including inside list items", () => {
    const data = top("bar-chart", "data");
    expect(data).toMatchObject({ kind: "list", label: "Bars", minItems: 1 });
    if (data.kind !== "list" || data.item.kind !== "object") throw new Error("shape");
    expect(data.item.label).toBe("Bar");
    expect(data.item.fields.find((f) => f.key === "value")).toMatchObject({
      label: "Value",
      sliderMin: 0,
      sliderMax: 2000,
      step: 10,
    });
    // Unbounded numbers get a slider only from a meta range.
    expect(top("counter", "to")).toMatchObject({ sliderMin: 0, sliderMax: 1_000_000 });
  });

  it("groups component fields by meta group, timing last", () => {
    expect(form("counter").sections.map((s) => s.title)).toEqual([
      "Content",
      "Data",
      "Style",
      "Timing",
    ]);
    const timing = form("counter")
      .sections.at(-1)!
      .fields.map((f) => f.key);
    expect(timing).toEqual(expect.arrayContaining(["easing", "duration", "delay"]));
  });

  it("reads templates without meta: sections per object, unions, images, help text", () => {
    const f = form("changelog");
    expect(f.sections.map((s) => s.title)).toEqual(["General", "Product", "Outro"]);
    expect(f.fields.some((x) => x.key === "theme")).toBe(false);
    const general = f.sections[0]!.fields.map((x) => x.key);
    expect(general).toEqual(["accent", "version", "date", "changes", "highlights"]);
    const product = f.sections[1]!.fields;
    expect(product.map((x) => x.key)).toEqual(["product.name", "product.logo", "product.url"]);
    expect(product[1]).toMatchObject({ kind: "image", optional: true });
    expect(product[2]!.help).toMatch(/without https/);

    const highlights = f.fields.find((x) => x.key === "highlights")!;
    expect(highlights).toMatchObject({ kind: "list", minItems: 1, maxItems: 3 });
    if (highlights.kind !== "list" || highlights.item.kind !== "union") throw new Error("union");
    expect(highlights.item.discriminator).toBe("kind");
    expect(highlights.item.variants.map((v) => v.value)).toEqual(["toast", "phone"]);
    const phone = highlights.item.variants[1]!.fields;
    expect(phone.find((x) => x.key === "screenshot")!.kind).toBe("image");
  });
});

describe("form values", () => {
  it("starts from valid sample values for every item", () => {
    for (const item of PLAYGROUND_ITEMS) {
      const f = formOf(item);
      expect(f.schema.safeParse(f.initial).success, item.id).toBe(true);
    }
  });

  it("gets and sets nested paths without mutating", () => {
    const a = { data: [{ label: "Jan", value: 1 }], prefix: "$" };
    const b = setIn(a, ["data", 0, "value"], 5);
    expect(getIn(b, ["data", 0, "value"])).toBe(5);
    expect(a.data[0]!.value).toBe(1);
    expect(setIn(a, ["prefix"], undefined)).toEqual({ data: a.data });
    expect(sameValue(a, structuredClone(a))).toBe(true);
    expect(sameValue(a, b)).toBe(false);
  });

  it("creates valid blank list items, including union variants", () => {
    const highlights = form("changelog").fields.find((x) => x.key === "highlights")!;
    if (highlights.kind !== "list") throw new Error("list");
    expect(emptyValue(highlights.item)).toMatchObject({ kind: "toast", variant: "success" });
  });

  it("maps zod issues to field paths", () => {
    const f = form("bar-chart");
    const res = f.schema.safeParse({ ...f.initial, height: 5, data: [{ label: "a", value: "x" }] });
    expect(res.success).toBe(false);
    if (res.success) return;
    const errors = errorsOf(res.error.issues);
    expect(errors.has("height")).toBe(true);
    expect(errors.has("data.0.value")).toBe(true);
  });
});
