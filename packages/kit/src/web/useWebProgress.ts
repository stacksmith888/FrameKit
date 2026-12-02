"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";
import { clamp01 } from "../core/math.js";

export type WebTrigger = "load" | "inView";

/** Timing props every web component accepts. */
export type WebTimingProps = {
  /** Animation length in milliseconds. */
  durationMs?: number;
  /** Wait before the animation starts, in milliseconds. Default `0`. */
  delayMs?: number;
  /** Start on mount (`"load"`) or when first scrolled into view (`"inView"`). Default `"inView"`. */
  trigger?: WebTrigger;
  /** Restart the animation when it ends. Default `false`. */
  loop?: boolean;
};

export type WebProgressOptions = WebTimingProps & {
  /** Element observed for `trigger: "inView"`. Without it the animation starts on load. */
  ref?: RefObject<Element | null>;
  /** Pause between loop iterations, in milliseconds (holds the final state). Default `1000`. */
  loopDelayMs?: number;
  /** Fraction of the element that must be visible to start. Default `0.2`. */
  threshold?: number;
};

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mq = window.matchMedia(REDUCED_MOTION);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function getReducedMotion(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia?.(REDUCED_MOTION).matches;
}

/** True when the user asked the OS for reduced motion. Always false during SSR. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);
}

/**
 * Progress at `elapsedMs` since the trigger fired. Exported for tests.
 * Loops hold the final state for `loopDelayMs` before restarting.
 */
export function progressAt(
  elapsedMs: number,
  {
    durationMs,
    delayMs = 0,
    loop = false,
    loopDelayMs = 1000,
  }: WebProgressOptions & { durationMs: number },
): number {
  const t = elapsedMs - delayMs;
  if (t < 0) return 0;
  if (durationMs <= 0) return 1;
  if (!loop) return clamp01(t / durationMs);
  const cycle = durationMs + Math.max(0, loopDelayMs);
  return clamp01((t % cycle) / durationMs);
}

/**
 * Drives a web component: returns its animation progress (0..1), advanced with
 * requestAnimationFrame once the trigger fires. Respects `prefers-reduced-motion` by
 * returning 1 straight away. Returns 0 during server rendering, except for an animation with
 * no length (`durationMs` and `delayMs` 0, no loop): that one is already finished, so it
 * renders its final state everywhere, server included.
 */
export function useWebProgress({
  durationMs = 1000,
  delayMs = 0,
  trigger = "inView",
  loop = false,
  loopDelayMs = 1000,
  threshold = 0.2,
  ref,
}: WebProgressOptions = {}): number {
  const reduced = usePrefersReducedMotion();
  const instant = !loop && durationMs <= 0 && delayMs <= 0;
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (reduced || instant) return;
    let raf = 0;
    let start: number | null = null;
    const opts = { durationMs, delayMs, loop, loopDelayMs };

    const tick = (now: number) => {
      start ??= now;
      const p = progressAt(now - start, opts);
      setProgress(p);
      if (loop || p < 1) raf = requestAnimationFrame(tick);
    };
    const begin = () => {
      raf = requestAnimationFrame(tick);
    };

    const el = ref?.current;
    if (trigger === "inView" && el && typeof IntersectionObserver !== "undefined") {
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            io.disconnect();
            begin();
          }
        },
        { threshold },
      );
      io.observe(el);
      return () => {
        io.disconnect();
        cancelAnimationFrame(raf);
      };
    }

    begin();
    return () => cancelAnimationFrame(raf);
  }, [reduced, instant, durationMs, delayMs, trigger, loop, loopDelayMs, threshold, ref]);

  return reduced || instant ? 1 : progress;
}
