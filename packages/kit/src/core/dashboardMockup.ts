import { ease } from "./easing.js";
import { clamp01, segment, stagger } from "./math.js";
import { formatChange } from "./tickerMarquee.js";

export type DashboardMetric = { label: string; value: string; change?: number };

export type DashboardMockupProps = {
  /** App or page title in the header. */
  title: string;
  /** Sidebar items. Empty: no sidebar. */
  nav?: string[];
  /** The highlighted sidebar item. Default `0`. */
  activeNav?: number;
  /** A row of metric tiles above the panels. */
  metrics?: DashboardMetric[];
  /** Panel titles, matched to the panels (children) by position. */
  panelTitles?: string[];
  /** Number of panel columns. Default `2`. */
  columns?: number;
};

export type DashboardMockupState = {
  chrome: number;
  sidebar: { opacity: number; x: number };
  activeNav: number;
  metrics: Array<DashboardMetric & { changeText?: string; opacity: number; y: number }>;
  /** Entrance of panel i (opacity, rise in em, scale). */
  panel: (i: number, count: number) => { opacity: number; y: number; scale: number };
  description: string;
};

/** Pure state of a dashboard mockup: chrome, then sidebar, metrics and panels stagger in. */
export function dashboardMockupState(
  progress: number,
  p: DashboardMockupProps,
): DashboardMockupState {
  const prog = clamp01(progress);
  const chrome = ease(segment(prog, 0, 0.2));
  const side = ease(segment(prog, 0.1, 0.35));
  const metricsT = segment(prog, 0.2, 0.55);
  const panelsT = segment(prog, 0.35, 1);
  const metrics = (p.metrics ?? []).map((m, i, all) => {
    const t = ease(stagger(metricsT, i, all.length, 0.6));
    return {
      ...m,
      ...(m.change !== undefined ? { changeText: formatChange(m.change) } : {}),
      opacity: t,
      y: (1 - t) * 0.6,
    };
  });
  return {
    chrome,
    sidebar: { opacity: side, x: (1 - side) * -1.5 },
    activeNav: p.activeNav ?? 0,
    metrics,
    panel: (i, count) => {
      const t = ease(stagger(panelsT, i, Math.max(1, count), 0.6));
      return { opacity: t, y: (1 - t) * 1, scale: 0.97 + 0.03 * t };
    },
    description: `${p.title} dashboard${
      metrics.length ? `: ${metrics.map((m) => `${m.label} ${m.value}`).join(", ")}` : ""
    }${p.panelTitles?.length ? `. Panels: ${p.panelTitles.join(", ")}` : ""}`,
  };
}
