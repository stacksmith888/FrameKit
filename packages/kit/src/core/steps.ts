/** A step's share of the progress: it runs from `start` to `end` (0..1 of the whole). */
export type StepWindow = { start: number; end: number };

/**
 * Splits the progress range `from`..`to` into consecutive windows, each as long as its weight
 * (zero or negative weights get no time). For timelines of uneven steps: messages, commands,
 * camera moves.
 */
export function stepWindows(weights: readonly number[], from = 0, to = 1): StepWindow[] {
  const clean = weights.map((w) => (Number.isFinite(w) && w > 0 ? w : 0));
  const total = clean.reduce((a, b) => a + b, 0);
  let t = from;
  return clean.map((w) => {
    const len = total > 0 ? ((to - from) * w) / total : 0;
    const win = { start: t, end: t + len };
    t += len;
    return win;
  });
}

/** Local 0..1 progress inside a window (0 before it, 1 after it). */
export function inWindow(progress: number, w: StepWindow): number {
  if (w.end <= w.start) return progress >= w.end ? 1 : 0;
  return Math.min(1, Math.max(0, (progress - w.start) / (w.end - w.start)));
}
