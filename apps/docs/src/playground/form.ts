// The editable form of a playground item: what the controls edit and what gets validated.
// Components edit their props plus timing (seconds); templates edit their props, with `theme`
// driven by the toolbar instead of a control.
import type { MetaMap } from "@framekit/kit/schemas";
import { timingSchema, type Timing } from "@framekit/kit/schemas/timing";
import type { z } from "zod";
import type { PlaygroundItem, Props } from "./catalog";
import { fieldsOf, sectionsOf, type Field, type Section } from "./fields";

export type Form = {
  schema: z.ZodObject;
  fields: Field[];
  sections: Section[];
  /** Values a fresh (or reset) form starts from. */
  initial: Props;
};

const TIMING_META: MetaMap = {
  duration: { label: "Duration (s)", group: "Timing", step: 0.1 },
  delay: { label: "Delay (s)", group: "Timing", step: 0.05 },
};

/** Template props the toolbar owns. */
export const TOOLBAR_KEYS = ["theme"] as const;

/**
 * The values a fresh (or reset) form starts from: formOf(item).initial without building the
 * form's fields (which the page skips until the controls are live, see ui/Island.tsx).
 */
export function initialOf(item: PlaygroundItem): Props {
  return item.kind === "component" ? { ...item.defaultProps, ...item.timing } : item.defaultProps;
}

const cache = new Map<string, Form>();

export function formOf(item: PlaygroundItem): Form {
  const hit = cache.get(item.id);
  if (hit) return hit;
  let form: Form;
  if (item.kind === "component") {
    const schema = item.schema.extend(timingSchema.shape);
    const meta = { ...item.meta, ...TIMING_META };
    const fields = fieldsOf(schema, meta);
    form = {
      schema,
      fields,
      sections: sectionsOf(fields, meta),
      initial: initialOf(item),
    };
  } else {
    const fields = fieldsOf(item.schema, undefined, [...TOOLBAR_KEYS]);
    form = {
      schema: item.schema,
      fields,
      sections: sectionsOf(fields),
      initial: initialOf(item),
    };
  }
  cache.set(item.id, form);
  return form;
}

/** Splits validated component values into the component's props and its timing. */
export function splitTiming(values: Props): { props: Props; timing: Timing } {
  const { duration, delay, ...props } = values;
  return { props, timing: { duration: Number(duration), delay: Number(delay) } };
}
