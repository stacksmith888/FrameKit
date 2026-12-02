import { z } from "zod";

export type SchemaRow = {
  /** Dotted path, with [] for array items, e.g. "kpis[].label". */
  path: string;
  type: string;
  required: boolean;
  description?: string;
  /** Limits worth knowing: allowed values, min/max items. */
  notes: string[];
};

type Json = {
  type?: string | string[];
  description?: string;
  properties?: Record<string, Json>;
  required?: string[];
  items?: Json;
  enum?: unknown[];
  const?: unknown;
  anyOf?: Json[];
  oneOf?: Json[];
  minItems?: number;
  maxItems?: number;
  minimum?: number;
  maximum?: number;
};

function typeName(s: Json): string {
  if (s.enum) return s.enum.map((v) => JSON.stringify(v)).join(" | ");
  if (s.const !== undefined) return JSON.stringify(s.const);
  const variants = s.anyOf ?? s.oneOf;
  if (variants) return variants.map(typeName).join(" | ");
  if (s.type === "array") return `${s.items ? typeName(s.items) : "unknown"}[]`;
  if (s.type === "integer") return "integer";
  if (Array.isArray(s.type)) return s.type.join(" | ");
  return s.type ?? "unknown";
}

function notes(s: Json): string[] {
  const n: string[] = [];
  if (s.minItems !== undefined && s.maxItems !== undefined)
    n.push(`${s.minItems}–${s.maxItems} items`);
  else if (s.minItems) n.push(`at least ${s.minItems}`);
  else if (s.maxItems !== undefined) n.push(`up to ${s.maxItems}`);
  if (s.minimum !== undefined && s.maximum !== undefined) n.push(`${s.minimum}–${s.maximum}`);
  return n;
}

/** Flattens a Zod object schema into documentation rows, one per field (nested included). */
export function schemaRows(schema: z.ZodType): SchemaRow[] {
  const root = z.toJSONSchema(schema, { io: "input", unrepresentable: "any" }) as Json;
  const rows: SchemaRow[] = [];
  const walk = (s: Json, prefix: string) => {
    for (const [key, child] of Object.entries(s.properties ?? {})) {
      const path = prefix ? `${prefix}.${key}` : key;
      const isObject = child.type === "object" && child.properties;
      const itemObject = child.type === "array" && child.items?.properties;
      const union =
        (child.type === "array" ? child.items : child)?.anyOf ??
        (child.type === "array" ? child.items : child)?.oneOf;
      rows.push({
        path,
        type: isObject
          ? "object"
          : itemObject || (union && child.type === "array")
            ? "object[]"
            : union
              ? "object"
              : typeName(child),
        required: (s.required ?? []).includes(key),
        description: child.description,
        notes: notes(child),
      });
      if (isObject) walk(child, path);
      if (itemObject) walk(child.items!, `${path}[]`);
      if (union && union.every((v) => v.properties)) {
        walkUnion(union, `${path}${child.type === "array" ? "[]" : ""}`);
      }
    }
  };
  /** Documents a discriminated union: shared fields once, others tagged with their variant. */
  const walkUnion = (variants: Json[], prefix: string) => {
    const tag = Object.keys(variants[0]!.properties!).find((k) =>
      variants.every((v) => v.properties?.[k]?.const !== undefined),
    );
    const label = (v: Json) => (tag ? JSON.stringify(v.properties![tag]!.const) : "");
    const byPath = new Map<string, { row: SchemaRow; types: Set<string>; in: string[] }>();
    for (const v of variants) {
      const before = rows.length;
      walk(v, prefix);
      for (const row of rows.splice(before)) {
        const seen = byPath.get(row.path);
        if (seen) {
          seen.types.add(row.type);
          seen.in.push(label(v));
        } else byPath.set(row.path, { row, types: new Set([row.type]), in: [label(v)] });
      }
    }
    for (const { row, types, in: inVariants } of byPath.values()) {
      const partial = tag && inVariants.length < variants.length;
      rows.push({
        ...row,
        type: [...types].join(" | "),
        notes: partial ? [...row.notes, `when ${tag} is ${inVariants.join(" or ")}`] : row.notes,
      });
    }
  };
  walk(root, "");
  return rows;
}
