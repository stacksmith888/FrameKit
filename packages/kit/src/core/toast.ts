import { ease } from "./easing.js";
import { clamp01, segment } from "./math.js";

export type ToastVariant = "success" | "info" | "warning" | "error";

export type ToastPopProps = {
  /** Bold first line. */
  title: string;
  /** Optional second line. */
  description?: string;
  /** Icon and accent color. Default `"success"`. */
  variant?: ToastVariant;
  /** Side the toast enters from. Default `"bottom"`. */
  from?: "top" | "bottom" | "right";
  /** Leave again at the end of the animation. Default `false`. */
  exit?: boolean;
};

export type ToastPopState = { opacity: number; x: number; y: number; scale: number; timer: number };

/** Pure state of a toast: pops in with a slight overshoot, optionally leaves at the end. */
export function toastPopState(progress: number, p: ToastPopProps): ToastPopState {
  const prog = clamp01(progress);
  const inT = ease(segment(prog, 0, 0.3), "easeOutBack");
  const inO = ease(segment(prog, 0, 0.18));
  const out = p.exit ? ease(segment(prog, 0.82, 1), "easeInCubic") : 0;
  const from = p.from ?? "bottom";
  const travel = (1 - inT) * 2.5 + out * 2.5;
  const sign = from === "top" ? -1 : 1;
  return {
    opacity: inO * (1 - out),
    x: from === "right" ? travel : 0,
    y: from === "right" ? 0 : sign * travel,
    scale: 0.94 + 0.06 * Math.min(1, inT),
    // Remaining-time bar: full when shown, empty when it leaves (or at the end).
    timer: 1 - segment(prog, 0.3, p.exit ? 0.82 : 1),
  };
}
