// Code export: turns the playground's committed values into copy-paste code. Pure and
// deterministic: the same item, values and options always give the same text, whatever order
// the values were edited in (keys follow the schema's field order, then sort alphabetically).
//
// Components get Web and Remotion usage that reproduces the preview exactly (same props, same
// stage classes, same timing), plus props JSON, install and render commands. Templates get a
// <video> embed, a Remotion <Composition>, their props file, and the `pnpm render:*` command.
import type { ThemePresetName } from "@framekit/kit/theme";
import { SLOTS } from "@framekit/kit/schemas/slots";
import { BACKDROP_CLASS, CURSOR_FRAME, componentDuration } from "@framekit/studio/props";
import { SITE_URL } from "@/lib/site";
import type { ComponentItem, PlaygroundItem, Size, TemplateItem } from "./catalog";
import type { Field } from "./fields";
import { formOf, splitTiming } from "./form";
import { sameValue, type Values } from "./values";

export type CodeTabId = "web" | "remotion" | "json" | "install" | "render";
export type CodeLang = "tsx" | "json" | "bash";
export type CodeTab = { id: CodeTabId; label: string; lang: CodeLang; code: string; note?: string };

export type CodeOptions = {
  theme: ThemePresetName;
  /** Template video size (ignored for components). */
  size: Size;
};

/** Stands in for a local image (an object URL), which only exists in this browser tab. */
export const LOCAL_IMAGE_PLACEHOLDER = "/your-image.png";

const WIDTH = 90;
const IDENT = /^[A-Za-z_$][\w$]*$/;

const isLocal = (v: unknown): v is string => typeof v === "string" && v.startsWith("blob:");

/** True if any string in `value` is a local object URL. */
export function hasLocalImages(value: unknown): boolean {
  if (isLocal(value)) return true;
  if (Array.isArray(value)) return value.some(hasLocalImages);
  if (value && typeof value === "object") return Object.values(value).some(hasLocalImages);
  return false;
}

// ---------------------------------------------------------------------------------------------
// Values → JavaScript source
// ---------------------------------------------------------------------------------------------

function childFields(field: Field | undefined, value: Values): Field[] | undefined {
  if (!field) return undefined;
  if (field.kind === "object") return field.fields;
  if (field.kind === "union") {
    const variant = field.variants.find((v) => v.value === value[field.discriminator]);
    const tag: Field = {
      key: field.discriminator,
      label: field.discriminator,
      optional: false,
      kind: "text",
      multiline: false,
    };
    return variant && [tag, ...variant.fields];
  }
  return undefined;
}

/** Object entries in schema field order, then any other keys sorted; undefined is skipped. */
export function orderedEntries(obj: Values, fields?: readonly Field[]): Array<[string, unknown]> {
  const known = (fields ?? []).map((f) => f.key).filter((k) => !k.includes("."));
  const rest = Object.keys(obj)
    .filter((k) => !known.includes(k))
    .sort();
  return [...known, ...rest]
    .filter((k) => Object.hasOwn(obj, k) && obj[k] !== undefined)
    .map((k) => [k, obj[k]]);
}

const fieldOf = (fields: readonly Field[] | undefined, key: string) =>
  fields?.find((f) => f.key === key);

function indentLines(text: string, pad: string): string {
  return text
    .split("\n")
    .map((l, i) => (i === 0 || l === "" ? l : pad + l))
    .join("\n");
}

/**
 * A JavaScript expression for `value`, on one line when it fits in the remaining width,
 * otherwise one element or property per line. `column` is where the expression starts.
 */
export function toJs(value: unknown, field?: Field, column = 0): string {
  if (isLocal(value)) return JSON.stringify(LOCAL_IMAGE_PLACEHOLDER);
  if (value === null || value === undefined) return "undefined";
  if (typeof value === "string") return JSON.stringify(value);
  if (typeof value === "number") return Object.is(value, -0) ? "0" : String(value);
  if (typeof value === "boolean") return String(value);
  if (Array.isArray(value)) {
    const item = field?.kind === "list" ? field.item : undefined;
    const parts = value.map((v) => toJs(v, item, column + 2));
    return wrap("[", parts, "]", column);
  }
  if (typeof value === "object") {
    const obj = value as Values;
    const parts = orderedEntries(obj, childFields(field, obj)).map(([k, v]) => {
      const key = IDENT.test(k) ? k : JSON.stringify(k);
      return `${key}: ${toJs(v, fieldOf(childFields(field, obj), k), column + 2 + key.length + 2)}`;
    });
    return parts.length === 0 ? "{}" : wrap("{ ", parts, " }", column);
  }
  return JSON.stringify(value) ?? "undefined";
}

function wrap(open: string, parts: string[], close: string, column: number): string {
  if (parts.length === 0) return open.trim() + close.trim();
  const flat = `${open}${parts.join(", ")}${close}`;
  if (!flat.includes("\n") && column + flat.length <= WIDTH) return flat;
  const body = parts.map((p) => `  ${indentLines(p, "  ")},`).join("\n");
  return `${open.trim()}\n${body}\n${close.trim()}`;
}

// ---------------------------------------------------------------------------------------------
// JSX
// ---------------------------------------------------------------------------------------------

type Attr = { name: string; value: string };

/** A JSX attribute: `name="text"` when the text is safe as a JSX string, else `name={expr}`. */
function attr(name: string, value: unknown, field?: Field): Attr {
  if (value === true) return { name, value: "" };
  if (typeof value === "string" && !isLocal(value) && /^[^"\\\n\r&{}<>]*$/.test(value)) {
    return { name, value: `"${value}"` };
  }
  return { name, value: `{${toJs(value, field, name.length + 2)}}` };
}

function attrExpr(name: string, expr: string): Attr {
  return { name, value: `{${expr}}` };
}

/** `<Tag a="1" b={2}>children</Tag>`, laid out one attribute per line when long. */
function element(tag: string, attrs: Attr[], children: string[] = []): string {
  const parts = attrs.map((a) => (a.value ? `${a.name}=${a.value}` : a.name));
  const oneLine = `<${tag}${parts.map((p) => ` ${p}`).join("")}`;
  const head =
    !parts.some((p) => p.includes("\n")) && oneLine.length + 2 <= WIDTH
      ? oneLine
      : `<${tag}\n${parts.map((p) => `  ${indentLines(p, "  ")}`).join("\n")}\n`;
  const multiline = head.endsWith("\n");
  if (children.length === 0) return `${head}${multiline ? "/>" : " />"}`;
  const body = children.map((c) => `  ${indentLines(c, "  ")}`).join("\n");
  return `${head}>\n${body}\n</${tag}>`;
}

type Mode = "web" | "remotion";

/** The asset expression for an image URL: Remotion serves files in public/ through staticFile. */
function imageExpr(src: string, mode: Mode): { expr: string; staticFile: boolean } {
  const url = isLocal(src) ? LOCAL_IMAGE_PLACEHOLDER : src;
  if (mode === "remotion" && url.startsWith("/")) {
    return { expr: `staticFile(${JSON.stringify(url.slice(1))})`, staticFile: true };
  }
  return { expr: JSON.stringify(url), staticFile: false };
}

type Needs = { staticFile: boolean; Img: boolean };

function slotCode(kind: "image" | "card", text: string, mode: Mode, needs: Needs, key?: number) {
  const keyAttr = key === undefined ? "" : ` key={${key}}`;
  if (kind === "card") return SLOTS.card.code(text).replace(/^<div/, `<div${keyAttr}`);
  if (mode === "web") {
    return SLOTS.image
      .code(isLocal(text) ? LOCAL_IMAGE_PLACEHOLDER : text)
      .replace(/^<img/, `<img${keyAttr}`);
  }
  const { expr, staticFile } = imageExpr(text, mode);
  needs.Img = true;
  needs.staticFile ||= staticFile;
  return `<Img${keyAttr} src={${expr}} alt="" className="${SLOTS.image.className}" />`;
}

/** The component element with its props (defaults left out), timing and stage classes. */
function componentElement(item: ComponentItem, values: Values, mode: Mode, needs: Needs): string {
  const { props, timing } = splitTiming(values);
  const form = formOf(item);
  const attrs: Attr[] = [];
  const children: string[] = [];
  for (const [key, value] of orderedEntries(props, form.fields)) {
    const field = fieldOf(form.fields, key);
    if (field?.schemaDefault !== undefined && sameValue(value, field.schemaDefault)) continue;
    const meta = item.meta[key];
    if (meta?.slot) {
      const slot = meta.slot;
      const code = Array.isArray(value)
        ? `[\n${value.map((v, i) => `  ${indentLines(slotCode(slot, String(v), mode, needs, i), "  ")},`).join("\n")}\n]`
        : slotCode(slot, String(value), mode, needs);
      if (key === "children") children.push(Array.isArray(value) ? `{${code}}` : code);
      else attrs.push(attrExpr(key, code));
    } else if (meta?.control === "image" && typeof value === "string") {
      const { expr, staticFile } = imageExpr(value, mode);
      needs.staticFile ||= staticFile;
      attrs.push(
        staticFile
          ? attrExpr(key, expr)
          : attr(key, isLocal(value) ? LOCAL_IMAGE_PLACEHOLDER : value),
      );
    } else {
      attrs.push(attr(key, value, field));
    }
  }
  attrs.push(...timingAttrs(timing.duration, timing.delay, mode, item.fps));
  if (item.className) attrs.push(attr("className", item.className));
  return element(item.name, attrs, children);
}

function timingAttrs(duration: number, delay: number, mode: Mode, fps: number): Attr[] {
  const [d, dl, scale] =
    mode === "web" ? ["durationMs", "delayMs", 1000] : ["durationInFrames", "delayInFrames", fps];
  const out = [attrExpr(d, String(Math.round(duration * scale)))];
  if (delay > 0) out.push(attrExpr(dl, String(Math.round(delay * scale))));
  return out;
}

/** The element plus the surroundings the preview puts around it (browser frame, backdrop). */
function framed(item: ComponentItem, values: Values, mode: Mode, needs: Needs): string {
  const inner = componentElement(item, values, mode, needs);
  if (item.frame === "browser") {
    const shot = imageExpr(CURSOR_FRAME.screenshot, mode);
    needs.staticFile ||= shot.staticFile;
    return element(
      "BrowserFrame",
      [
        attr("url", CURSOR_FRAME.url),
        shot.staticFile
          ? attrExpr("screenshot", shot.expr)
          : attr("screenshot", CURSOR_FRAME.screenshot),
        ...timingAttrs(0.6, 0, mode, item.fps),
        attr("className", CURSOR_FRAME.className),
      ],
      [inner],
    );
  }
  if (item.frame === "backdrop")
    return element("div", [attr("className", BACKDROP_CLASS)], [inner]);
  return inner;
}

function block(lines: string[], pad: string): string {
  return lines
    .join("\n")
    .split("\n")
    .map((l) => (l ? pad + l : l))
    .join("\n");
}

function importLine(names: string[], from: string): string {
  return `import { ${[...new Set(names)].sort().join(", ")} } from "${from}";`;
}

export function componentWebCode(item: ComponentItem, values: Values, theme: ThemePresetName) {
  const needs: Needs = { staticFile: false, Img: false };
  const body = framed(item, values, "web", needs);
  const kit = item.frame === "browser" ? [item.name, "BrowserFrame"] : [item.name];
  return [
    importLine(["ThemeProvider"], "@framekit/kit/theme"),
    importLine(kit, "@framekit/kit/web"),
    "",
    `export function ${item.name}Example() {`,
    "  return (",
    block([element("ThemeProvider", [attr("theme", theme)], [body])], "    "),
    "  );",
    "}",
    "",
  ].join("\n");
}

export function componentRemotionCode(item: ComponentItem, values: Values, theme: ThemePresetName) {
  const needs: Needs = { staticFile: false, Img: false };
  const body = framed(item, values, "remotion", needs);
  const { timing } = splitTiming(values);
  const size = item.sizes[0]!;
  const kit = item.frame === "browser" ? [item.name, "BrowserFrame"] : [item.name];
  const remotion = ["AbsoluteFill", "Composition"];
  if (needs.Img) remotion.push("Img");
  if (needs.staticFile) remotion.push("staticFile");
  const scene = `${item.name}Scene`;
  return [
    importLine(["ThemeProvider"], "@framekit/kit/theme"),
    importLine(kit, "@framekit/kit/remotion"),
    importLine(remotion, "remotion"),
    "",
    `export function ${scene}() {`,
    "  return (",
    block(
      [
        element(
          "AbsoluteFill",
          [],
          [
            element(
              "ThemeProvider",
              [
                attr("theme", theme),
                attr("className", "flex h-full w-full items-center justify-center"),
              ],
              [body],
            ),
          ],
        ),
      ],
      "    ",
    ),
    "  );",
    "}",
    "",
    "export function RemotionRoot() {",
    "  return (",
    block(
      [
        element("Composition", [
          attr("id", item.name),
          attrExpr("component", scene),
          attrExpr("durationInFrames", String(componentDuration(timing, item.fps))),
          attrExpr("fps", String(item.fps)),
          attrExpr("width", String(size.width)),
          attrExpr("height", String(size.height)),
        ]),
      ],
      "    ",
    ),
    "  );",
    "}",
    "",
  ].join("\n");
}

const templateVar = (item: TemplateItem) => item.name.charAt(0).toLowerCase() + item.name.slice(1);
const formatOf = (size: Size) => size.name.toLowerCase();
const videoFile = (item: TemplateItem, size: Size) => `${item.script}-${formatOf(size)}.mp4`;

export function templateWebCode(item: TemplateItem, size: Size) {
  const file = videoFile(item, size);
  return [
    `// Render the video (see the Render tab), then copy out/${file} to public/videos/.`,
    `export function ${item.name}Video() {`,
    "  return (",
    block(
      [
        element("video", [
          attr("src", `/videos/${file}`),
          attrExpr("width", String(size.width)),
          attrExpr("height", String(size.height)),
          attr("autoPlay", true),
          attr("muted", true),
          attr("loop", true),
          attr("playsInline", true),
          attr("className", "h-auto w-full"),
        ]),
      ],
      "    ",
    ),
    "  );",
    "}",
    "",
  ].join("\n");
}

export function templateRemotionCode(
  item: TemplateItem,
  values: Values,
  theme: ThemePresetName,
  size: Size,
) {
  const v = templateVar(item);
  const props = { ...values, theme };
  const fields = formOf(item).fields;
  return [
    importLine(["Composition"], "remotion"),
    `import { ${v} } from "./templates/${item.id}/${item.name}";`,
    "",
    `const props = ${toJs(props, { key: "", label: "", optional: false, kind: "object", fields }, 14)};`,
    "",
    "export function RemotionRoot() {",
    "  return (",
    block(
      [
        element("Composition", [
          attr("id", `${item.name}-${size.name}`),
          attrExpr("component", `${v}.component`),
          attrExpr("defaultProps", "props"),
          attrExpr("durationInFrames", `${v}.duration(props)`),
          attrExpr("fps", String(item.fps)),
          attrExpr("width", String(size.width)),
          attrExpr("height", String(size.height)),
        ]),
      ],
      "    ",
    ),
    "  );",
    "}",
    "",
  ].join("\n");
}

/** Deep copy with keys in schema order and local images replaced: what JSON export prints. */
function ordered(value: unknown, field?: Field): unknown {
  if (isLocal(value)) return LOCAL_IMAGE_PLACEHOLDER;
  if (Array.isArray(value))
    return value.map((v) => ordered(v, field?.kind === "list" ? field.item : undefined));
  if (value && typeof value === "object") {
    const obj = value as Values;
    const fields = childFields(field, obj);
    return Object.fromEntries(
      orderedEntries(obj, fields).map(([k, v]) => [k, ordered(v, fieldOf(fields, k))]),
    );
  }
  return value;
}

/**
 * The props as JSON. Components: the schema values with timing in seconds and the theme, the
 * input of the `<Name>-Props` compositions in Remotion Studio. Templates: the `--props` file.
 */
export function propsJson(item: PlaygroundItem, values: Values, theme: ThemePresetName): string {
  const fields = formOf(item).fields;
  const root: Field = { key: "", label: "", optional: false, kind: "object", fields };
  return `${JSON.stringify(ordered({ ...values, theme }, root), null, 2)}\n`;
}

export function installCode(item: PlaygroundItem): string {
  if (item.kind === "template") {
    return [
      "# Templates ship in the FrameKit Pro repository.",
      "pnpm install",
      "pnpm dev:studio   # preview and edit props in Remotion Studio",
      "",
    ].join("\n");
  }
  const kit =
    item.tier === "free"
      ? [`npx shadcn add ${SITE_URL}/r/${item.id}.json`]
      : ["# Included in FrameKit Pro: install from your private registry or repository."];
  return [
    ...kit,
    "",
    "# Video rendering (optional peer dependency, needs your own Remotion license)",
    "npm install remotion @remotion/cli",
    "",
  ].join("\n");
}

export function renderCode(item: PlaygroundItem, size: Size): string {
  if (item.kind === "template") {
    return [
      `# Save the Props JSON tab as ${item.id}.json, then in the FrameKit Pro repository:`,
      `pnpm render:${item.script} --format=${formatOf(size)} --props=./${item.id}.json`,
      `# → out/${videoFile(item, size)}`,
      "",
    ].join("\n");
  }
  return [
    `# Save the Remotion tab as src/${item.name}Scene.tsx and register RemotionRoot`,
    "# in src/index.ts with registerRoot(RemotionRoot), then:",
    `npx remotion render src/index.ts ${item.name} out/${item.id}.mp4`,
    "",
  ].join("\n");
}

/** Every code tab for an item and its current (valid) values. */
export function exportCode(item: PlaygroundItem, values: Values, options: CodeOptions): CodeTab[] {
  const { theme, size } = options;
  const local = hasLocalImages(values)
    ? `Local images are shown as ${LOCAL_IMAGE_PLACEHOLDER}: replace it with your file's URL.`
    : undefined;
  const web =
    item.kind === "component" ? componentWebCode(item, values, theme) : templateWebCode(item, size);
  const remotion =
    item.kind === "component"
      ? componentRemotionCode(item, values, theme)
      : templateRemotionCode(item, values, theme, size);
  return [
    { id: "web", label: "Web", lang: "tsx", code: web, note: local },
    { id: "remotion", label: "Remotion", lang: "tsx", code: remotion, note: local },
    {
      id: "json",
      label: "Props JSON",
      lang: "json",
      code: propsJson(item, values, theme),
      note:
        item.kind === "component"
          ? `Validated by the ${item.name} schema in @framekit/kit/schemas (timing in seconds).`
          : "The --props file for the render command, validated by the template's schema.",
    },
    { id: "install", label: "Install", lang: "bash", code: installCode(item) },
    { id: "render", label: "Render", lang: "bash", code: renderCode(item, size) },
  ];
}
