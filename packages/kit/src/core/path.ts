export type Point = { x: number; y: number };

const f = (n: number) => String(Math.round(n * 100) / 100);

/** Straight segments through the points, as an SVG path. */
export function linearPath(points: Point[]): string {
  return points.map((p, i) => `${i ? "L" : "M"}${f(p.x)} ${f(p.y)}`).join(" ");
}

/**
 * A smooth curve through the points that never overshoots them (monotone cubic,
 * Fritsch–Carlson), so a smoothed chart line never dips below zero or above a peak.
 * Points must be sorted by x.
 */
export function monotonePath(points: Point[]): string {
  const n = points.length;
  if (n < 3) return linearPath(points);
  const dx: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const a = points[i]!;
    const b = points[i + 1]!;
    dx.push(b.x - a.x);
    m.push(dx[i] === 0 ? 0 : (b.y - a.y) / dx[i]!);
  }
  const t: number[] = [m[0]!];
  for (let i = 1; i < n - 1; i++) {
    const m0 = m[i - 1]!;
    const m1 = m[i]!;
    t.push(m0 * m1 <= 0 ? 0 : (m0 + m1) / 2);
  }
  t.push(m[n - 2]!);
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) {
      t[i] = 0;
      t[i + 1] = 0;
      continue;
    }
    const a = t[i]! / m[i]!;
    const b = t[i + 1]! / m[i]!;
    const s = a * a + b * b;
    if (s > 9) {
      const tau = 3 / Math.sqrt(s);
      t[i] = tau * a * m[i]!;
      t[i + 1] = tau * b * m[i]!;
    }
  }
  let d = `M${f(points[0]!.x)} ${f(points[0]!.y)}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = points[i]!;
    const p1 = points[i + 1]!;
    const h = dx[i]! / 3;
    d += ` C${f(p0.x + h)} ${f(p0.y + t[i]! * h)} ${f(p1.x - h)} ${f(p1.y - t[i + 1]! * h)} ${f(p1.x)} ${f(p1.y)}`;
  }
  return d;
}

/** Closes a line path down to `baselineY` to make a filled area. */
export function areaPath(line: string, points: Point[], baselineY: number): string {
  if (!points.length) return "";
  const first = points[0]!;
  const last = points[points.length - 1]!;
  return `${line} L${f(last.x)} ${f(baselineY)} L${f(first.x)} ${f(baselineY)} Z`;
}
