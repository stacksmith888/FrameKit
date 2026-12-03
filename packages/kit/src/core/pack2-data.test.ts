import { describe, expect, it } from "vitest";
import { fixtures } from "../test/fixtures.js";
import { areaChartState } from "./areaChart.js";
import {
  civilFromDays,
  daysFromCivil,
  daysInMonth,
  formatIsoDate,
  parseIsoDate,
  weekday,
} from "./calendar.js";
import { contributionHeatmapState, heatLevel } from "./contributionHeatmap.js";
import { sparklineState } from "./sparkline.js";

/** A state at an out-of-range progress must equal the state at the clamped progress. */
function expectClamped<T>(fn: (p: number) => T) {
  expect(fn(-0.5)).toEqual(fn(0));
  expect(fn(Number.NaN)).toEqual(fn(0));
  expect(fn(1.5)).toEqual(fn(1));
}

describe("calendar", () => {
  it("round-trips day numbers and knows weekdays", () => {
    expect(daysFromCivil({ year: 1970, month: 1, day: 1 })).toBe(0);
    expect(weekday(0)).toBe(4); // Thursday
    const d = daysFromCivil({ year: 2026, month: 1, day: 1 });
    expect(weekday(d)).toBe(4); // 2026-01-01 is a Thursday
    expect(weekday(daysFromCivil({ year: 2024, month: 2, day: 29 }))).toBe(4);
    for (const n of [-1000, 0, 59, 60, 10957, 20454, 30000]) {
      expect(daysFromCivil(civilFromDays(n))).toBe(n);
    }
    expect(formatIsoDate(civilFromDays(d + 58))).toBe("2026-02-28");
    expect(formatIsoDate(civilFromDays(d + 59))).toBe("2026-03-01");
  });
  it("parses only real ISO dates", () => {
    expect(parseIsoDate("2026-02-29")).toBeNull();
    expect(parseIsoDate("2024-02-29")).toEqual({ year: 2024, month: 2, day: 29 });
    expect(parseIsoDate("2026-13-01")).toBeNull();
    expect(parseIsoDate("26-1-1")).toBeNull();
    expect(daysInMonth(2100, 2)).toBe(28);
    expect(daysInMonth(2000, 2)).toBe(29);
  });
});

describe("contributionHeatmapState", () => {
  const p = fixtures.ContributionHeatmap;
  it("places days in week columns from the week start", () => {
    const s = contributionHeatmapState(1, p);
    // Monday start: Thursday is row 3; 28 days from row 3 span 5 columns.
    expect(s.cells[0]).toMatchObject({ week: 0, row: 3, date: "2026-01-01" });
    expect(s.cells[4]).toMatchObject({ week: 1, row: 0, date: "2026-01-05" });
    expect(s.weeks).toBe(5);
    const sun = contributionHeatmapState(1, { ...p, weekStart: "sunday" });
    expect(sun.cells[0]).toMatchObject({ week: 0, row: 4 });
    expect(sun.weekdays.map((w) => w.text)).toEqual(["Mon", "Wed", "Fri"]);
    expect(s.weekdays.map((w) => w.text)).toEqual(["Tue", "Thu", "Sat"]);
  });
  it("levels are relative to the busiest day", () => {
    expect(heatLevel(0, 12, 4)).toBe(0);
    expect(heatLevel(1, 12, 4)).toBe(1);
    expect(heatLevel(12, 12, 4)).toBe(4);
    expect(heatLevel(6, 12, 4)).toBe(2);
    expect(heatLevel(5, 0, 4)).toBe(0);
    const s = contributionHeatmapState(1, p);
    expect(s.palette).toHaveLength(5);
    expect(s.cells.find((c) => c.count === 12)!.level).toBe(4);
    const shared = contributionHeatmapState(1, { ...p, max: 24 });
    expect(shared.cells.find((c) => c.count === 12)!.level).toBe(2);
    expect(shared.description).toContain("busiest day 2026-01-10 with 12");
  });
  it("progress 0: empty grid, total 0", () => {
    const s = contributionHeatmapState(0, p);
    expect(s.cells.every((c) => c.opacity === 0)).toBe(true);
    expect(s.total.text).toBe("0 commits");
  });
  it("progress 0.5: the sweep is part way, earlier cells first", () => {
    const s = contributionHeatmapState(0.5, p);
    const shown = s.cells.filter((c) => c.opacity > 0).length;
    expect(shown).toBeGreaterThan(0);
    expect(shown).toBeLessThan(s.cells.length);
    expect(s.cells[0]!.opacity).toBeGreaterThanOrEqual(s.cells.at(-1)!.opacity);
  });
  it("progress 1: every cell in place, final total and description", () => {
    const s = contributionHeatmapState(1, { ...p, period: "in January" });
    expect(s.cells.every((c) => c.opacity === 1 && c.scale === 1)).toBe(true);
    expect(s.total.text).toBe("91 commits in January");
    expect(s.legendOpacity).toBe(1);
    expect(s.description).toContain("2026-01-01 to 2026-01-28");
    expect(s.description).toContain("busiest day 2026-01-10 with 12");
  });
  it("clamps out-of-range progress", () => expectClamped((x) => contributionHeatmapState(x, p)));
  it("labels a month over the column holding its first day", () => {
    const year = contributionHeatmapState(1, {
      startDate: "2026-01-01",
      values: Array.from({ length: 365 }, () => 1),
    });
    expect(year.months.map((m) => m.text)).toEqual([
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ]);
    expect(year.weeks).toBe(53);
    // Starting on the 30th: January's label would collide with February's, so it is dropped.
    const late = contributionHeatmapState(1, {
      startDate: "2026-01-30",
      values: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    });
    expect(late.months[0]!.text).toBe("Feb");
  });
  it("ignores negative and non-finite counts", () => {
    const s = contributionHeatmapState(1, { startDate: "2026-01-01", values: [-3, Number.NaN, 4] });
    expect(s.cells.map((c) => c.count)).toEqual([0, 0, 4]);
  });
});

describe("areaChartState", () => {
  const p = fixtures.AreaChart;
  it("progress 0: areas flat on the baseline", () => {
    const s = areaChartState(0, p);
    expect(s.series[0]!.line).toBe(
      "M0 1000 C111.11 1000 222.22 1000 333.33 1000 C444.44 1000 555.56 1000 666.67 1000 C777.78 1000 888.89 1000 1000 1000",
    );
    expect(s.ends[0]!.opacity).toBe(0);
  });
  it("progress 0.5: the bottom series is ahead of the top one", () => {
    const s = areaChartState(0.5, p);
    const f0 = areaChartState(1, p);
    expect(s.series[0]!.line).not.toBe(f0.series[0]!.line);
    expect(s.series[0]!.line).not.toBe(areaChartState(0, p).series[0]!.line);
  });
  it("progress 1: stacked tops, total end label", () => {
    const s = areaChartState(1, p);
    expect(s.ends).toHaveLength(1);
    expect(s.ends[0]).toMatchObject({ text: "39", opacity: 1, x: 1 });
    expect(s.description).toMatch(
      /^Stacked area chart\. Pro: 12, 18, 15, 27; Team: 4, 6, 9, 12\. Total: 16, 24, 24, 39\.$/,
    );
    // The second band closes along the first series' top edge.
    expect(s.series[1]!.area).toContain(" Z");
    expect(s.series.every((x) => x.clip === 1)).toBe(true);
  });
  it("clamps out-of-range progress", () => expectClamped((x) => areaChartState(x, p)));
  it("overlapping mode labels each series; draw mode clips", () => {
    const s = areaChartState(1, { ...p, stacked: false, reveal: "draw" });
    expect(s.ends.map((e) => e.text)).toEqual(["27", "12"]);
    expect(s.fill).toEqual({ top: 0.28, bottom: 0 });
    expect(areaChartState(0, { ...p, reveal: "draw" }).series[0]!.clip).toBe(0);
  });
});

describe("sparklineState", () => {
  const p = fixtures.Sparkline;
  it("progress 0, 0.5, 1", () => {
    expect(sparklineState(0, p).reveal).toBe(0);
    expect(sparklineState(0, p).end.opacity).toBe(0);
    const mid = sparklineState(0.5, p).reveal;
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(1);
    const s = sparklineState(1, p);
    expect(s.reveal).toBe(1);
    expect(s.end).toMatchObject({ x: 1, opacity: 1 });
    expect(s.description).toBe("Trend of 7 values from 3 to 16, ending at 16, up 433%.");
  });
  it("clamps out-of-range progress", () => expectClamped((x) => sparklineState(x, p)));
  it("uses the full height and colors by trend", () => {
    const s = sparklineState(1, { values: [10, 20], trendColor: true, curve: "linear" });
    expect(s.line).toBe("M0 900 L1000 100");
    expect(s.color).toBe("var(--fk-positive)");
    expect(sparklineState(1, { values: [20, 10], trendColor: true }).color).toBe(
      "var(--fk-negative)",
    );
    expect(sparklineState(1, { values: [20, 10], trendColor: true, invert: true }).color).toBe(
      "var(--fk-positive)",
    );
    expect(sparklineState(1, { values: [5, 5] }).line).toBe("M0 500 L1000 500");
  });
});
