// Turning schema values into component props: slots (serializable stand-ins for React content,
// see shared.tsx) and image assets. No zod and no Remotion, so pages that render components from
// schema values can import it alone (`@framekit/kit/schemas/slots`).
import { Fragment, type ReactNode } from "react";
import type { PropsSpec } from "./shared.js";

export type AssetResolver = (src: string) => string;
const sameUrl: AssetResolver = (src) => src;

/** The fixed markup of each slot kind. `code()` returns the same element as JSX source. */
export const SLOTS = {
  image: {
    className: "block h-full w-full object-cover object-top",
    render: (value: string, asset: AssetResolver = sameUrl): ReactNode => (
      <img src={asset(value)} alt="" className={SLOTS.image.className} />
    ),
    code: (src: string) =>
      `<img src=${JSON.stringify(src)} alt="" className="${SLOTS.image.className}" />`,
  },
  card: {
    className:
      "flex h-full min-h-[4em] items-end rounded-fk border border-fk-border bg-fk-surface p-[0.8em] font-semibold",
    render: (value: string): ReactNode => <div className={SLOTS.card.className}>{value}</div>,
    code: (text: string) => `<div className="${SLOTS.card.className}">${escapeJsxText(text)}</div>`,
  },
} as const;

/** Escapes text for use between JSX tags. */
export function escapeJsxText(text: string): string {
  return text.replace(/[{}<>&]/g, (c) => `{${JSON.stringify(c)}}`);
}

/**
 * Turns validated schema values into the props the component takes: slot fields become
 * elements and image fields go through `asset` (Remotion's staticFile, a CDN prefix...).
 */
export function toComponentProps(
  spec: PropsSpec,
  values: Record<string, unknown>,
  asset: AssetResolver = sameUrl,
): Record<string, unknown> {
  const out: Record<string, unknown> = { ...values };
  for (const [key, meta] of Object.entries(spec.meta)) {
    if (key.includes("[]") || !(key in out)) continue;
    const value = out[key];
    if (meta.slot) {
      const slot = meta.slot;
      const one = (v: unknown, i?: number) => {
        const node =
          slot === "image" ? SLOTS.image.render(String(v), asset) : SLOTS.card.render(String(v));
        return i === undefined ? node : <Fragment key={i}>{node}</Fragment>;
      };
      out[key] = Array.isArray(value) ? value.map((v, i) => one(v, i)) : one(value);
    } else if (meta.control === "image" && typeof value === "string") {
      out[key] = asset(value);
    }
  }
  return out;
}
