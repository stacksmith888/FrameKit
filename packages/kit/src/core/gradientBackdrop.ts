import { resolveColor, type ColorValue } from "./color.js";
import { clamp01 } from "./math.js";

export type GradientBackdropProps = {
  /** The soft color fields, one to four: theme tokens or CSS colors. Default `["primary", "accent"]`. */
  colors?: ColorValue[];
  /** The color under the fields: theme token or CSS color. Default: the theme background. */
  base?: ColorValue;
  /** How many full circles the fields drift through over the animation. Default `1`. */
  turns?: number;
  /** Strength of the fields, 0..1 (lower is subtler). Default `1`. */
  intensity?: number;
};

export type GradientBackdropState = {
  /** The CSS `background` value: one radial gradient per color over the base. */
  background: string;
};

// Each field's ellipse size and orbit (percent of the box), for up to four colors.
const FIELDS = [
  { size: [60, 45], orbit: [30, 25] },
  { size: [55, 40], orbit: [28, 30] },
  { size: [60, 45], orbit: [25, 28] },
  { size: [50, 40], orbit: [27, 27] },
] as const;

/** Pure state of a backdrop of soft color fields drifting slowly in circles. */
export function gradientBackdropState(
  progress: number,
  p: GradientBackdropProps,
): GradientBackdropState {
  const colors = (p.colors?.length ? p.colors : ["primary", "accent"]).slice(0, FIELDS.length);
  const angle = clamp01(progress) * (p.turns ?? 1) * Math.PI * 2;
  const strength = Math.round(clamp01(p.intensity ?? 1) * 100);
  const round = (v: number) => Math.round(v * 100) / 100;
  const fields = colors.map((c, i) => {
    const { size, orbit } = FIELDS[i]!;
    const phase = (i * Math.PI * 2) / colors.length;
    const x = round(50 + Math.cos(angle + phase) * orbit[0]);
    const y = round(50 + Math.sin(angle + phase) * orbit[1]);
    const color = resolveColor(c);
    const tint = strength < 100 ? `color-mix(in srgb, ${color} ${strength}%, transparent)` : color;
    return `radial-gradient(${size[0]}% ${size[1]}% at ${x}% ${y}%, ${tint}, transparent 70%)`;
  });
  const base = p.base ? resolveColor(p.base) : "var(--fk-background)";
  return { background: [...fields, base].join(", ") };
}
