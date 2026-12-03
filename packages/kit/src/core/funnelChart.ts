import { chartColor, resolveColor, type ColorValue } from "./color.js";
import { ease, type EasingName } from "./easing.js";
import { formatNumber, numberFormatter, type NumberFormatProps } from "./format.js";
import { clamp01, segment, stagger } from "./math.js";

/** One step of the funnel. */
export type FunnelStage = {
  label: string;
  value: number;
  /** Stage color: theme token or CSS color. Default: the funnel's color. */
  color?: ColorValue;
};

export type FunnelChartProps = NumberFormatProps & {
  /** The stages, widest first. */
  stages: FunnelStage[];
  /** Color of every stage, unless `multicolor`. Default `"primary"`. */
  color?: ColorValue;
  /** Give each stage the next theme chart color. Default `false`. */
  multicolor?: boolean;
  /** Show the conversion from each stage to the next. Default `true`. */
  showConversion?: boolean;
  /** Conversion relative to the previous stage, or to the first. Default `"previous"`. */
  conversionBase?: "previous" | "first";
  /** Easing of each stage's growth. Default `"easeOutCubic"`. */
  easing?: EasingName;
};

export type FunnelStageState = {
  label: string;
  color: string;
  /** Final width as a fraction of the widest stage. */
  width: number;
  /** Current width (grows from 0). */
  currentWidth: number;
  text: string;
  opacity: number;
  /** Conversion into this stage (none for the first). */
  conversion: null | { text: string; opacity: number };
};

export type FunnelChartState = { stages: FunnelStageState[]; description: string };

/** Pure state of a funnel whose stages grow in from the top. */
export function funnelChartState(progress: number, p: FunnelChartProps): FunnelChartState {
  const prog = clamp01(progress);
  const fmt = numberFormatter(p);
  const values = p.stages.map((s) => (Number.isFinite(s.value) ? Math.max(0, s.value) : 0));
  const max = Math.max(1e-9, ...values);
  const base = p.color ? resolveColor(p.color) : "var(--fk-primary)";
  const pct = (a: number, b: number) =>
    b > 0 ? formatNumber((a / b) * 100, { decimals: a / b < 0.1 ? 1 : 0, suffix: "%" }) : "—";
  const stages = p.stages.map((s, i): FunnelStageState => {
    const t = ease(
      stagger(segment(prog, 0, 0.92), i, p.stages.length, 0.6),
      p.easing ?? "easeOutCubic",
    );
    const width = values[i]! / max;
    const from = p.conversionBase === "first" ? values[0]! : values[i - 1]!;
    return {
      label: s.label,
      color: s.color ? resolveColor(s.color) : p.multicolor ? chartColor(i) : base,
      width,
      currentWidth: width * t,
      text: fmt(values[i]! * t),
      opacity: clamp01(t * 3),
      conversion:
        i === 0 || p.showConversion === false
          ? null
          : { text: pct(values[i]!, from ?? 0), opacity: segment(t, 0.7, 1) },
    };
  });
  return {
    stages,
    description: `Funnel. ${p.stages
      .map((s, i) =>
        i === 0
          ? `${s.label}: ${fmt(values[i]!)}`
          : `${s.label}: ${fmt(values[i]!)} (${pct(values[i]!, p.conversionBase === "first" ? values[0]! : values[i - 1]!)})`,
      )
      .join(", ")}.`,
  };
}
