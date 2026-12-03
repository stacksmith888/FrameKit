import ts from "typescript";
import { describe, expect, it } from "vitest";
import type { ComponentItem, TemplateItem } from "./catalog";
import { getItem, PLAYGROUND_ITEMS } from "./test-items";
import { exportCode, LOCAL_IMAGE_PLACEHOLDER, orderedEntries, propsJson, toJs } from "./codegen";
import { formOf } from "./form";
import type { Values } from "./values";

const counter = getItem("counter") as ComponentItem;
const statsRecap = getItem("stats-recap") as TemplateItem;
const landscape = statsRecap.sizes.find((s) => s.name === "Landscape")!;
const opts = { theme: "dark" as const, size: counter.sizes[0]! };

const tab = (item: ComponentItem | TemplateItem, values: Values, id: string, size = opts.size) =>
  exportCode(item, values, { ...opts, size }).find((t) => t.id === id)!;

/** Syntax errors TypeScript reports for a TSX snippet. */
function syntaxErrors(code: string): string[] {
  const out = ts.transpileModule(code, {
    fileName: "snippet.tsx",
    reportDiagnostics: true,
    compilerOptions: { jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ESNext },
  });
  return (out.diagnostics ?? []).map((d) => ts.flattenDiagnosticMessageText(d.messageText, "\n"));
}

describe("toJs", () => {
  it("prints primitives as JavaScript literals", () => {
    expect(toJs('a "quoted" {brace}')).toBe('"a \\"quoted\\" {brace}"');
    expect(toJs(-0)).toBe("0");
    expect(toJs(1.5)).toBe("1.5");
    expect(toJs(false)).toBe("false");
  });

  it("keeps short values on one line and breaks long ones", () => {
    expect(toJs([1, 2, 3])).toBe("[1, 2, 3]");
    expect(toJs({ a: 1, "b-c": 2 })).toBe('{ a: 1, "b-c": 2 }');
    const long = Array.from({ length: 4 }, (_, i) => ({
      label: `Label number ${i}`,
      value: i * 1000,
    }));
    expect(toJs(long)).toBe(
      [
        "[",
        '  { label: "Label number 0", value: 0 },',
        '  { label: "Label number 1", value: 1000 },',
        '  { label: "Label number 2", value: 2000 },',
        '  { label: "Label number 3", value: 3000 },',
        "]",
      ].join("\n"),
    );
  });

  it("replaces local object URLs", () => {
    expect(toJs("blob:http://localhost/abc")).toBe(JSON.stringify(LOCAL_IMAGE_PLACEHOLDER));
  });
});

describe("orderedEntries", () => {
  it("follows the schema's field order, then sorts unknown keys, and skips undefined", () => {
    const fields = formOf(counter).fields;
    const entries = orderedEntries(
      { zeta: 1, prefix: "$", to: 2, from: 1, gone: undefined },
      fields,
    );
    expect(entries.map(([k]) => k)).toEqual(["from", "to", "prefix", "zeta"]);
  });
});

describe("component code", () => {
  const initial = formOf(counter).initial;

  it("prints the exact web usage for the starting Counter", () => {
    expect(tab(counter, initial, "web").code).toBe(
      [
        'import { ThemeProvider } from "@framekit/kit/theme";',
        'import { Counter } from "@framekit/kit/web";',
        "",
        "export function CounterExample() {",
        "  return (",
        '    <ThemeProvider theme="dark">',
        "      <Counter",
        "        from={0}",
        "        to={128400}",
        '        prefix="$"',
        "        durationMs={2000}",
        "        delayMs={200}",
        '        className="text-[150px] leading-none font-bold tracking-tight"',
        "      />",
        "    </ThemeProvider>",
        "  );",
        "}",
        "",
      ].join("\n"),
    );
  });

  it("uses frames, a scene and a composition for Remotion", () => {
    const code = tab(counter, initial, "remotion").code;
    expect(code).toContain('import { Counter } from "@framekit/kit/remotion";');
    expect(code).toContain("durationInFrames={60}");
    expect(code).toContain("delayInFrames={6}");
    expect(code).toContain('id="Counter"');
    // (delay 0.2 + duration 2 + 1 s tail) × 30 fps
    expect(code).toContain("durationInFrames={96}");
  });

  it("is deterministic and independent of edit order", () => {
    const a = { ...initial, suffix: " users", decimals: 1 };
    const b = Object.fromEntries(Object.entries(a).reverse());
    expect(exportCode(counter, a, opts)).toEqual(exportCode(counter, a, opts));
    expect(exportCode(counter, b, opts)).toEqual(exportCode(counter, a, opts));
  });

  it("leaves out props equal to the component's own default", () => {
    const web = tab(counter, { ...initial, align: "end", easing: "linear" }, "web").code;
    expect(web).not.toContain("align=");
    expect(web).toContain('easing="linear"');
  });

  it("uses an expression for strings JSX attributes cannot hold", () => {
    const web = tab(counter, { ...initial, prefix: 'a "b" & {c}' }, "web").code;
    expect(web).toContain('prefix={"a \\"b\\" & {c}"}');
  });

  it("renders slots as elements: children as JSX children, arrays with keys", () => {
    const enter = getItem("enter") as ComponentItem;
    const enterWeb = tab(enter, formOf(enter).initial, "web").code;
    expect(enterWeb).toMatch(
      /<Enter[^]*>\n\s+<div className="[^"]+">Anything you wrap<\/div>\n\s+<\/Enter>/,
    );

    const grid = getItem("grid-reveal") as ComponentItem;
    const gridWeb = tab(grid, formOf(grid).initial, "web").code;
    expect(gridWeb).toContain('<div key={0} className="');
    expect(gridWeb).toContain(">Charts</div>,");
  });

  it("uses staticFile and <Img> for public images in Remotion, plain URLs on the web", () => {
    const split = getItem("split-compare") as ComponentItem;
    const values = formOf(split).initial;
    const remotion = tab(split, values, "remotion").code;
    expect(remotion).toMatch(
      /import \{ AbsoluteFill, Composition, Img, staticFile \} from "remotion";/,
    );
    expect(remotion).toContain('<Img src={staticFile("templates/');
    const web = tab(split, values, "web").code;
    expect(web).toContain('<img src="/templates/');
    expect(web).not.toContain("staticFile");
  });

  it("wraps AnimatedCursor in a BrowserFrame and LowerThird in its backdrop", () => {
    const cursor = getItem("animated-cursor") as ComponentItem;
    const cursorWeb = tab(cursor, formOf(cursor).initial, "web").code;
    expect(cursorWeb).toContain(
      'import { AnimatedCursor, BrowserFrame } from "@framekit/kit/web";',
    );
    expect(cursorWeb).toContain("<BrowserFrame");
    const lower = getItem("lower-third") as ComponentItem;
    expect(tab(lower, formOf(lower).initial, "web").code).toContain("<div\n");
  });

  it("swaps local images for a placeholder and says so", () => {
    const logo = getItem("logo-reveal") as ComponentItem;
    const values = { ...formOf(logo).initial, logo: "blob:http://localhost:3000/123" };
    const web = tab(logo, values, "web");
    expect(web.code).not.toContain("blob:");
    expect(web.code).toContain(LOCAL_IMAGE_PLACEHOLDER);
    expect(web.note).toMatch(/Local images/);
    expect(propsJson(logo, values, "dark")).not.toContain("blob:");
  });
});

describe("template code", () => {
  const initial = formOf(statsRecap).initial;

  it("registers the chosen size as a composition with the edited props", () => {
    const code = tab(statsRecap, initial, "remotion", landscape).code;
    expect(code).toContain('import { statsRecap } from "./templates/stats-recap/StatsRecap";');
    expect(code).toContain('id="StatsRecap-Landscape"');
    expect(code).toContain("durationInFrames={statsRecap.duration(props)}");
    expect(code).toContain("width={1920}");
  });

  it("renders with the Remotion CLI, the composition for the size and the props file", () => {
    expect(tab(statsRecap, initial, "render", landscape).code).toContain(
      "npx remotion render StatsRecap-landscape out/stats-landscape.mp4 --props=./stats-recap.json",
    );
    expect(tab(statsRecap, initial, "install", landscape).code).toContain(
      "/downloads/framekit-templates.zip",
    );
  });

  it("exports props JSON that the template's schema accepts, with the toolbar theme", () => {
    const json = JSON.parse(propsJson(statsRecap, initial, "sunset")) as Values;
    expect(json.theme).toBe("sunset");
    expect(statsRecap.schema.safeParse(json).success).toBe(true);
  });
});

describe("every item", () => {
  it.each(PLAYGROUND_ITEMS.map((i) => [i.id, i] as const))(
    "%s: code parses and JSON validates",
    (_id, item) => {
      const values = formOf(item).initial;
      for (const size of item.sizes) {
        const tabs = exportCode(item, values, { theme: "dark", size });
        expect(tabs.map((t) => t.id)).toEqual(["web", "remotion", "json", "install", "render"]);
        for (const t of tabs) {
          expect(t.code.trim().length).toBeGreaterThan(0);
          if (t.lang === "tsx") expect(syntaxErrors(t.code)).toEqual([]);
        }
        const json = JSON.parse(tabs.find((t) => t.id === "json")!.code) as Values;
        expect(formOf(item).schema.safeParse(json).success).toBe(true);
      }
    },
  );
});
