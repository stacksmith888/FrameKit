// Immutable helpers for the edited props object, and validation errors keyed by field path.
import type { z } from "zod";
import type { Field } from "./fields";

export type Path = readonly (string | number)[];
export type Values = Record<string, unknown>;
export type Errors = ReadonlyMap<string, string>;

export const pathKey = (path: Path) => path.join(".");

/** A field's key may be a dotted path (template sections: `product.name`). */
export const fieldPath = (parent: Path, key: string): Path => [...parent, ...key.split(".")];

export function getIn(obj: unknown, path: Path): unknown {
  let cur = obj;
  for (const p of path) {
    if (cur === null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string | number, unknown>)[p];
  }
  return cur;
}

/** Returns a copy of `obj` with `value` at `path`; `undefined` removes an object key. */
export function setIn<T>(obj: T, path: Path, value: unknown): T {
  if (path.length === 0) return value as T;
  const [head, ...rest] = path;
  if (Array.isArray(obj)) {
    const copy = [...obj];
    copy[head as number] = setIn(copy[head as number], rest, value);
    return copy as T;
  }
  const src = (obj ?? {}) as Record<string, unknown>;
  const next = setIn(src[head as string], rest, value);
  const copy = { ...src };
  if (next === undefined) delete copy[head as string];
  else copy[head as string] = next;
  return copy as T;
}

/** A reasonable blank value for a new list item. */
export function emptyValue(field: Field): unknown {
  switch (field.kind) {
    case "number":
      return field.schemaDefault ?? field.min ?? 0;
    case "text":
    case "image":
    case "json":
      return field.schemaDefault ?? "";
    case "color":
      return field.schemaDefault ?? field.tokens[0] ?? "#7c83ff";
    case "enum":
      return field.schemaDefault ?? field.options[0];
    case "boolean":
      return field.schemaDefault ?? false;
    case "numberList":
    case "transcript":
    case "audioSamples":
      return [];
    case "audioFile":
      return field.schemaDefault ?? "";
    case "regions":
      return [];
    case "list":
      return Array.from({ length: field.minItems ?? 0 }, () => emptyValue(field.item));
    case "object":
      return objectOf(field.fields);
    case "union": {
      const v = field.variants[0]!;
      return { [field.discriminator]: v.value, ...(objectOf(v.fields) as Values) };
    }
  }
}

function objectOf(fields: Field[]): Values {
  const out: Values = {};
  for (const f of fields) if (!f.optional) out[f.key] = emptyValue(f);
  return out;
}

/** Validation errors by field path; a path holds the first issue reported for it. */
export function errorsOf(issues: readonly z.core.$ZodIssue[]): Errors {
  const map = new Map<string, string>();
  for (const issue of issues) {
    const key = pathKey(issue.path as Path);
    if (!map.has(key)) map.set(key, issue.message);
  }
  return map;
}

/** Errors at `path` or below it (for collapsed list items and sections). */
export function hasErrorsUnder(errors: Errors, path: Path): boolean {
  const key = pathKey(path);
  for (const k of errors.keys()) if (k === key || k.startsWith(`${key}.`)) return true;
  return false;
}

/** Deep equality for JSON-like values. */
export function sameValue(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every((k) =>
    sameValue((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]),
  );
}

export const isLocal = (v: unknown): v is string => typeof v === "string" && v.startsWith("blob:");

/** True if any string in `value` is a local object URL. */
export function hasLocalImages(value: unknown): boolean {
  if (isLocal(value)) return true;
  if (Array.isArray(value)) return value.some(hasLocalImages);
  if (value && typeof value === "object") return Object.values(value).some(hasLocalImages);
  return false;
}
