// Schema → form description. The playground never hand-builds a form: every control comes from
// the item's Zod schema (via its JSON Schema, Zod's public introspection format) plus the kit's
// meta map (labels, groups, hints). Template schemas have no meta map; their labels come from
// the keys and their `.describe()` text, and their sections from the top-level keys.
import type { FieldMeta, MetaMap, PropGroup } from "@framekit/kit/schemas";
import { z } from "zod";

/** The subset of JSON Schema that Zod emits and the playground reads. */
export type JsonSchema = {
  type?: string | string[];
  enum?: unknown[];
  const?: unknown;
  anyOf?: JsonSchema[];
  oneOf?: JsonSchema[];
  properties?: Record<string, JsonSchema>;
  required?: string[];
  items?: JsonSchema;
  minItems?: number;
  maxItems?: number;
  minimum?: number;
  maximum?: number;
  exclusiveMinimum?: number;
  exclusiveMaximum?: number;
  multipleOf?: number;
  minLength?: number;
  maxLength?: number;
  default?: unknown;
  description?: string;
};

/** Remotion marks its special string fields with these descriptions (see @remotion/zod-types). */
const REMOTION_COLOR = "__remotion-color";
const REMOTION_TEXTAREA = "__remotion-textarea";

type Common = {
  key: string;
  label: string;
  help?: string;
  /** Not in the schema's `required` list: may be left empty. */
  optional: boolean;
  /** The schema's own default (the component's built-in value), if any. */
  schemaDefault?: unknown;
};

export type NumberField = Common & {
  kind: "number";
  integer: boolean;
  min?: number;
  max?: number;
  /** Slider bounds: the schema's, or the meta range for unbounded numbers. */
  sliderMin?: number;
  sliderMax?: number;
  step: number;
};
export type TextField = Common & { kind: "text"; multiline: boolean; maxLength?: number };
export type ImageField = Common & { kind: "image" };
export type ColorField = Common & { kind: "color"; tokens: string[] };
export type EnumField = Common & { kind: "enum"; options: string[] };
export type BooleanField = Common & { kind: "boolean" };
export type NumberListField = Common & { kind: "numberList"; min?: number; max?: number };
export type ListField = Common & {
  kind: "list";
  item: Field;
  minItems?: number;
  maxItems?: number;
};
export type ObjectField = Common & { kind: "object"; fields: Field[] };
export type UnionField = Common & {
  kind: "union";
  discriminator: string;
  variants: Array<{ value: string; fields: Field[] }>;
};
/** Timed words `{ word, startMs, endMs }[]`: edited as text with timing, or pasted JSON. */
export type TranscriptField = Common & { kind: "transcript" };
/** Loudness samples computed from an audio file the visitor picks (decoded locally). */
export type AudioSamplesField = Common & { kind: "audioSamples" };
/** An audio file: a URL, a path in public/, or a local file (blob URL, this tab only). */
export type AudioFileField = Common & { kind: "audioFile" };
/** Boxes on the content (x, y, width, height as fractions): drawn on a picture, then listed. */
export type RegionsField = Common & { kind: "regions"; list: ListField };
/** Anything the generator does not understand is edited as JSON. */
export type JsonField = Common & { kind: "json" };

export type Field =
  | NumberField
  | TextField
  | ImageField
  | ColorField
  | EnumField
  | BooleanField
  | NumberListField
  | ListField
  | ObjectField
  | UnionField
  | TranscriptField
  | AudioSamplesField
  | AudioFileField
  | RegionsField
  | JsonField;

export type Section = { title: string; fields: Field[] };

/** "toastDescription" → "Toast description" */
export function humanize(key: string): string {
  const words = key
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[-_]/g, " ")
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const AUDIO_KEY = /^(?:audio|audioSrc|audioFile)$/i;
const IMAGE_KEY = /(?:^|[a-z])(?:logo|screenshot|avatar|image|photo)$/i;

function isType(s: JsonSchema, type: string) {
  return s.type === type || (Array.isArray(s.type) && s.type.includes(type));
}

function stepFor(s: JsonSchema, integer: boolean, lo?: number, hi?: number): number {
  if (s.multipleOf) return s.multipleOf;
  if (integer) return 1;
  if (lo !== undefined && hi !== undefined) {
    const span = hi - lo;
    return span <= 1 ? 0.01 : span <= 10 ? 0.1 : span <= 100 ? 0.5 : 1;
  }
  return 0.1;
}

type Ctx = { meta?: MetaMap; path: string };

function metaAt(ctx: Ctx, key: string): Partial<FieldMeta> {
  const m = ctx.meta?.[ctx.path ? `${ctx.path}.${key}` : key];
  return m ?? {};
}

function childPath(ctx: Ctx, key: string, array: boolean): Ctx {
  const base = ctx.path ? `${ctx.path}.${key}` : key;
  return { meta: ctx.meta, path: array ? `${base}[]` : base };
}

function describe(s: JsonSchema): string | undefined {
  return s.description && !s.description.startsWith("__remotion") ? s.description : undefined;
}

/**
 * Builds the field for property `key` of schema `s`. `asItem` marks the element of a list: its
 * own fields keep the list's meta path (`data[].label`, not `data[].item.label`).
 */
function toField(key: string, s: JsonSchema, optional: boolean, ctx: Ctx, asItem = false): Field {
  const meta = metaAt(ctx, key);
  const common: Common = {
    key,
    label: meta.label ?? humanize(key),
    help: meta.help ?? describe(s),
    optional,
    ...(s.default !== undefined ? { schemaDefault: s.default } : {}),
  };

  // zColorValue(): a union of the theme tokens and zColor().
  const options = s.anyOf ?? s.oneOf;
  if (options?.some((o) => o.description === REMOTION_COLOR) || s.description === REMOTION_COLOR) {
    const tokens = (options ?? []).flatMap((o) =>
      Array.isArray(o.enum) ? o.enum.filter((v): v is string => typeof v === "string") : [],
    );
    return { ...common, kind: "color", tokens };
  }

  // A discriminated union: every option is an object with one shared `const` property.
  if (options && options.every((o) => o.properties)) {
    const discriminator = Object.keys(options[0]!.properties!).find((k) =>
      options.every((o) => o.properties![k]?.const !== undefined),
    );
    if (discriminator) {
      return {
        ...common,
        kind: "union",
        discriminator,
        variants: options.map((o) => ({
          value: String(o.properties![discriminator]!.const),
          fields: objectFields(o, ctx).filter((f) => f.key !== discriminator),
        })),
      };
    }
  }

  if (Array.isArray(s.enum) && s.enum.every((v) => typeof v === "string")) {
    return { ...common, kind: "enum", options: s.enum as string[] };
  }
  if (isType(s, "boolean")) return { ...common, kind: "boolean" };

  if (isType(s, "number") || isType(s, "integer")) {
    const integer = isType(s, "integer");
    const min = s.minimum ?? s.exclusiveMinimum;
    const max = s.maximum ?? s.exclusiveMaximum;
    const sliderMin = min ?? meta.range?.[0];
    const sliderMax = max ?? meta.range?.[1];
    return {
      ...common,
      kind: "number",
      integer,
      ...(min !== undefined ? { min } : {}),
      ...(max !== undefined ? { max } : {}),
      ...(sliderMin !== undefined && sliderMax !== undefined ? { sliderMin, sliderMax } : {}),
      step: meta.step ?? stepFor(s, integer, sliderMin, sliderMax),
    };
  }

  if (isType(s, "string")) {
    if (meta.control === "audio" || (!ctx.meta && AUDIO_KEY.test(key))) {
      return { ...common, kind: "audioFile" };
    }
    if (meta.control === "image" || (!ctx.meta && IMAGE_KEY.test(key))) {
      return { ...common, kind: "image" };
    }
    const multiline = meta.control === "textarea" || s.description === REMOTION_TEXTAREA;
    return {
      ...common,
      kind: "text",
      multiline,
      ...(s.maxLength !== undefined ? { maxLength: s.maxLength } : {}),
    };
  }

  if (isType(s, "array") && s.items) {
    const items = s.items;
    if (meta.control === "audio" && (isType(items, "number") || isType(items, "integer"))) {
      return { ...common, kind: "audioSamples" };
    }
    const timed = ["word", "startMs", "endMs"].every((k) => items.properties?.[k]);
    if (meta.control === "transcript" || (!ctx.meta && key === "transcript" && timed)) {
      return { ...common, kind: "transcript" };
    }
    if (isType(items, "number") || isType(items, "integer")) {
      return {
        ...common,
        kind: "numberList",
        ...(items.minimum !== undefined ? { min: items.minimum } : {}),
        ...(items.maximum !== undefined ? { max: items.maximum } : {}),
      };
    }
    const item = toField("item", items, false, childPath(ctx, key, true), true);
    const list: ListField = {
      ...common,
      kind: "list",
      item: { ...item, label: meta.label ? singular(meta.label) : singular(humanize(key)) },
      ...(s.minItems !== undefined ? { minItems: s.minItems } : {}),
      ...(s.maxItems !== undefined ? { maxItems: s.maxItems } : {}),
    };
    if (meta.control === "regions") return { ...common, kind: "regions", list };
    return list;
  }

  if (isType(s, "object") && s.properties) {
    return {
      ...common,
      kind: "object",
      fields: objectFields(s, asItem ? ctx : childPath(ctx, key, false)),
    };
  }

  return { ...common, kind: "json" };
}

/** Item fields of a list keep the list's path prefix (`data[].label`). */
function objectFields(s: JsonSchema, ctx: Ctx): Field[] {
  const required = new Set(s.required ?? []);
  return Object.entries(s.properties ?? {}).map(([key, prop]) =>
    toField(key, prop, !required.has(key), ctx),
  );
}

function singular(label: string): string {
  if (/ies$/i.test(label)) return label.replace(/ies$/i, "y");
  if (/(ss|us)$/i.test(label)) return label;
  return label.replace(/s$/i, "");
}

/** JSON Schema of a Zod object, as the form sees it (input side: defaults are optional). */
export function jsonSchemaOf(schema: z.ZodType): JsonSchema {
  return z.toJSONSchema(schema, { io: "input", unrepresentable: "any" }) as JsonSchema;
}

/** The fields of an object schema, in schema order. */
export function fieldsOf(schema: z.ZodType, meta?: MetaMap, hidden: string[] = []): Field[] {
  const root = jsonSchemaOf(schema);
  return objectFields(root, { meta, path: "" }).filter((f) => !hidden.includes(f.key));
}

const GROUP_ORDER: readonly PropGroup[] = ["Content", "Data", "Style", "Timing"];

/**
 * Groups top-level fields into collapsible sections. With a meta map, sections are the meta
 * groups (Content, Data, Style, Timing). Without one (templates), each object field is its own
 * section and loose fields go into "General".
 */
export function sectionsOf(fields: Field[], meta?: MetaMap): Section[] {
  if (meta) {
    return GROUP_ORDER.map((title) => ({
      title,
      fields: fields.filter((f) => {
        const m = meta[f.key];
        return (m && "group" in m ? m.group : "Content") === title;
      }),
    })).filter((s) => s.fields.length > 0);
  }
  const loose = fields.filter((f) => f.kind !== "object");
  const sections: Section[] = loose.length ? [{ title: "General", fields: loose }] : [];
  for (const f of fields) {
    if (f.kind === "object")
      sections.push({ title: f.label, fields: f.fields.map(nestUnder(f.key)) });
  }
  return sections;
}

/** Fields of a top-level object shown as a section keep their full key path (`product.name`). */
function nestUnder(parent: string) {
  return (f: Field): Field => ({ ...f, key: `${parent}.${f.key}` });
}
