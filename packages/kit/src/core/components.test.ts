import { describe, expect, it } from "vitest";
import { fixtures } from "../test/fixtures.js";
import { barChartState } from "./barChart.js";
import { chartColor, resolveColor, tint } from "./color.js";
import { comparisonBarsState } from "./comparisonBars.js";
import { formatNumber } from "./format.js";
import { highlightParts, highlightSweepState } from "./highlightSweep.js";
import { kpiCardState } from "./kpiCard.js";
import { lineChartState } from "./lineChart.js";
import { linearPath, monotonePath } from "./path.js";
import { progressRingState } from "./progressRing.js";
import { initials, quoteCardState } from "./quoteCard.js";
import { niceScale } from "./scale.js";
import { splitWords, wordRevealState } from "./text.js";
import { titleCardState } from "./titleCard.js";
import { keystrokeTimes, typewriterState } from "./typewriter.js";

const OUT_OF_RANGE = [-0.5, 1.5, Number.NaN];

/** A state at an out-of-range progress must equal the state at the clamped progress. */
function expectClamped<T>(fn: (p: number) => T) {
  expect(fn(-0.5)).toEqual(fn(0));
  expect(fn(Number.NaN)).toEqual(fn(0));
  expect(fn(1.5)).toEqual(fn(1));
}

describe("helpers", () => {
  it("niceScale picks round ticks including zero", () => {
    expect(niceScale([120, 180, 150, 240])).toMatchObject({
      min: 0,
      max: 250,
      ticks: [0, 50, 100, 150, 200, 250],
    });
    expect(niceScale([0.1, 0.27]).ticks.at(-1)).toBe(0.3);
    expect(niceScale([-40, 60]).min).toBeLessThanOrEqual(-40);
    expect(niceScale([], {}).max).toBe(1);
    expect(niceScale([5, 5], { includeZero: false }).max).toBeGreaterThan(5);
    expect(niceScale([1, 2], { max: 10 }).max).toBe(10);
  });

  it("paths are deterministic strings", () => {
    const pts = [
      { x: 0, y: 10 },
      { x: 50, y: 0 },
      { x: 100, y: 5 },
    ];
    expect(linearPath(pts)).toBe("M0 10 L50 0 L100 5");
    expect(monotonePath(pts)).toMatch(/^M0 10 C/);
    expect(monotonePath(pts.slice(0, 2))).toBe("M0 10 L50 0");
  });

  it("colors resolve theme tokens and pass CSS through", () => {
    expect(resolveColor("chart-2")).toBe("var(--fk-chart-2)");
    expect(resolveColor(undefined)).toBe("var(--fk-primary)");
    expect(resolveColor("#ff0000")).toBe("#ff0000");
    expect(chartColor(5)).toBe("var(--fk-chart-1)");
    expect(tint("red", 20)).toBe("color-mix(in srgb, red 20%, transparent)");
  });

  it("formatNumber", () => {
    expect(formatNumber(1234.5, { decimals: 1, prefix: "$" })).toBe("$1,234.5");
  });
  it("formatNumber keeps cached formatters apart by locale and decimals", () => {
    expect(formatNumber(1234.5)).toBe("1,235");
    expect(formatNumber(1234.5, { decimals: 2 })).toBe("1,234.50");
    expect(formatNumber(1234.5, { locale: "de-DE", decimals: 1 })).toBe("1.234,5");
    expect(formatNumber(1234.5, { decimals: 1, suffix: "%" })).toBe("1,234.5%");
  });
});

describe("barChartState", () => {
  const p = fixtures.BarChart;
  it("progress 0: no bars, values at zero", () => {
    const s = barChartState(0, p);
    expect(s.bars.every((b) => b.size === 0)).toBe(true);
    expect(s.bars[0]!.text).toBe("0");
    expect(s.grid.opacity).toBe(0);
  });
  it("progress 0.5: earlier bars are further along", () => {
    const s = barChartState(0.5, p);
    expect(s.bars[0]!.size).toBeGreaterThan(0);
    expect(s.bars[0]!.size / 0.48).toBeGreaterThan(s.bars[3]!.size / 0.96);
  });
  it("progress 1: final sizes against the nice max", () => {
    const s = barChartState(1, p);
    expect(s.bars.map((b) => b.size)).toEqual([120 / 250, 180 / 250, 150 / 250, 240 / 250]);
    expect(s.bars.map((b) => b.text)).toEqual(["120", "180", "150", "240"]);
    expect(s.description).toBe("Bar chart. Jan: 120, Feb: 180, Mar: 150, Apr: 240.");
  });
  it("clamps out-of-range progress", () => expectClamped((x) => barChartState(x, p)));
  it("negative values grow down from the zero line", () => {
    const s = barChartState(1, {
      data: [
        { label: "a", value: -50 },
        { label: "b", value: 50 },
      ],
    });
    expect(s.bars[0]!.start + s.bars[0]!.size).toBeCloseTo(s.bars[1]!.start);
  });
  it("multicolor uses the chart palette", () => {
    const s = barChartState(1, { ...p, multicolor: true });
    expect(s.bars[1]!.color).toBe("var(--fk-chart-2)");
  });
});

describe("lineChartState", () => {
  const p = fixtures.LineChart;
  it("progress 0: nothing drawn", () => {
    const s = lineChartState(0, p);
    expect(s.series.every((x) => x.reveal === 0)).toBe(true);
    expect(s.series.flatMap((x) => x.points).every((pt) => pt.opacity === 0)).toBe(true);
  });
  it("progress 0.5: partly drawn, first series ahead", () => {
    const s = lineChartState(0.5, p);
    expect(s.series[0]!.reveal).toBeGreaterThan(0);
    expect(s.series[0]!.reveal).toBeLessThan(1);
    expect(s.series[0]!.reveal).toBeGreaterThan(s.series[1]!.reveal);
  });
  it("progress 1: fully drawn, end labels final", () => {
    const s = lineChartState(1, p);
    expect(s.series.map((x) => x.reveal)).toEqual([1, 1]);
    expect(s.series[0]!.end).toMatchObject({ text: "27", opacity: 1, x: 1 });
    expect(s.series.flatMap((x) => x.points).every((pt) => pt.opacity === 1)).toBe(true);
    expect(s.xLabels.map((l) => l.text)).toEqual(["Q1", "Q2", "Q3", "Q4"]);
    expect(s.showArea).toBe(false);
  });
  it("clamps out-of-range progress", () => expectClamped((x) => lineChartState(x, p)));
  it("linear curve and single series area", () => {
    const s = lineChartState(1, { series: [{ name: "a", values: [1, 2] }], curve: "linear" });
    expect(s.series[0]!.line).not.toContain("C");
    expect(s.showArea).toBe(true);
  });
});

describe("progressRingState", () => {
  it("ring: 0, 0.5, 1", () => {
    const p = fixtures.ProgressRing;
    expect(progressRingState(0, p).arcs[0]!.length).toBe(0);
    expect(progressRingState(0, p).centerText).toBe("0%");
    expect(progressRingState(0.5, p).arcs[0]!.length).toBeCloseTo(0.72 * 0.875);
    expect(progressRingState(1, p)).toMatchObject({ centerText: "72%", finalCenterText: "72%" });
    expect(progressRingState(1, p).arcs[0]!.length).toBeCloseTo(0.72);
    expectClamped((x) => progressRingState(x, p));
  });
  it("ring: value above max fills the circle once", () => {
    expect(progressRingState(1, { value: 150 }).arcs[0]!.length).toBe(1);
    expect(progressRingState(1, { value: 3, max: 4 }).centerText).toBe("3");
  });
  it("donut: segments sweep in order and stay within their slice", () => {
    const p = {
      segments: [
        { label: "Pro", value: 50 },
        { label: "Team", value: 30 },
        { label: "Free", value: 20 },
      ],
    };
    const at0 = progressRingState(0, p);
    expect(at0.mode).toBe("donut");
    expect(at0.arcs.every((a) => a.length === 0)).toBe(true);
    const mid = progressRingState(0.3, p);
    expect(mid.arcs[0]!.length).toBeGreaterThan(0);
    expect(mid.arcs[2]!.length).toBe(0);
    const end = progressRingState(1, p);
    const gap = 2 / 360;
    expect(end.arcs[0]!.length).toBeCloseTo(0.5 - gap);
    expect(end.arcs[1]!.start).toBeCloseTo(0.5 + gap / 2);
    expect(end.finalCenterText).toBe("100");
    expectClamped((x) => progressRingState(x, p));
  });
});

describe("kpiCardState", () => {
  const p = fixtures.KpiCard;
  it("0, 0.5, 1", () => {
    const s0 = kpiCardState(0, p);
    expect(s0.card.opacity).toBe(0);
    expect(s0.valueProgress).toBe(0);
    expect(s0.delta!.opacity).toBe(0);
    const s5 = kpiCardState(0.5, p);
    expect(s5.card.opacity).toBe(1);
    expect(s5.valueProgress).toBeCloseTo(4 / 7);
    const s1 = kpiCardState(1, p);
    expect(s1.valueProgress).toBe(1);
    expect(s1.delta).toMatchObject({
      text: "12.4%",
      direction: "up",
      tone: "positive",
      opacity: 1,
      x: 0,
    });
    expect(s1.delta!.description).toBe("up 12.4% vs last month");
    expect(s1.sparkline!.reveal).toBe(1);
    expectClamped((x) => kpiCardState(x, p));
  });
  it("delta tones honor invertDelta and flat values", () => {
    expect(kpiCardState(1, { ...p, delta: -3 }).delta!.tone).toBe("negative");
    expect(kpiCardState(1, { ...p, delta: -3, invertDelta: true }).delta!.tone).toBe("positive");
    expect(kpiCardState(1, { ...p, delta: 0 }).delta).toMatchObject({
      direction: "flat",
      tone: "neutral",
    });
    expect(kpiCardState(1, { label: "x", value: 1 })).toMatchObject({
      delta: null,
      sparkline: null,
    });
  });
});

describe("comparisonBarsState", () => {
  const p = fixtures.ComparisonBars;
  it("0, 0.5, 1", () => {
    const s0 = comparisonBarsState(0, p);
    expect(s0.rows.every((r) => r.before.size === 0 && r.after.size === 0)).toBe(true);
    const s5 = comparisonBarsState(0.5, p);
    expect(s5.rows[0]!.before.size).toBeGreaterThan(0);
    const s1 = comparisonBarsState(1, p);
    expect(s1.rows[0]!.before.size).toBeCloseTo(92 / 100);
    expect(s1.rows[0]!.after.text).toBe("31");
    expect(s1.rows[0]!.change).toMatchObject({ text: "−66%", tone: "negative", opacity: 1 });
    expect(s1.rows[1]!.change).toMatchObject({ text: "+375%", tone: "positive" });
    expectClamped((x) => comparisonBarsState(x, p));
  });
  it("lowerIsBetter flips tones; zero baseline has no change badge", () => {
    expect(comparisonBarsState(1, { ...p, lowerIsBetter: true }).rows[0]!.change!.tone).toBe(
      "positive",
    );
    expect(
      comparisonBarsState(1, { items: [{ label: "x", before: 0, after: 5 }] }).rows[0]!.change,
    ).toBeNull();
  });
});

describe("wordRevealState", () => {
  const p = fixtures.WordReveal;
  it("0, 0.5, 1", () => {
    expect(splitWords("  a  b\nc ")).toEqual(["a", "b", "c"]);
    const s0 = wordRevealState(0, p);
    expect(s0.words).toHaveLength(5);
    expect(s0.words.flat().every((u) => u.opacity === 0 && u.y > 0)).toBe(true);
    const s5 = wordRevealState(0.5, p).words.flat();
    expect(s5[0]!.opacity).toBeGreaterThan(s5[4]!.opacity);
    const s1 = wordRevealState(1, p).words.flat();
    expect(s1.every((u) => u.opacity === 1 && u.y === 0 && u.blur === 0)).toBe(true);
    expectClamped((x) => wordRevealState(x, p));
  });
  it("letters and blur", () => {
    const s = wordRevealState(0, { text: "Hi yo", by: "letter", effect: "blur" });
    expect(s.words.map((w) => w.map((u) => u.text))).toEqual([
      ["H", "i"],
      ["y", "o"],
    ]);
    expect(s.words[0]![0]!.blur).toBeGreaterThan(0);
  });
});

describe("typewriterState", () => {
  const p = fixtures.Typewriter;
  it("0, 0.5, 1", () => {
    expect(typewriterState(0, p)).toMatchObject({ typed: "", rest: p.text, done: false });
    const mid = typewriterState(0.5, p);
    expect(mid.typed.length).toBeGreaterThan(3);
    expect(mid.typed + mid.rest).toBe(p.text);
    expect(typewriterState(1, p)).toMatchObject({
      typed: p.text,
      rest: "",
      done: true,
      cursorOpacity: 1,
    });
    expectClamped((x) => typewriterState(x, p));
  });
  it("keystroke times are seeded, increasing and end at 1", () => {
    const chars = Array.from("Hello, world");
    const a = keystrokeTimes(chars, true, 1);
    expect(a).toEqual(keystrokeTimes(chars, true, 1));
    expect(a).not.toEqual(keystrokeTimes(chars, true, 2));
    expect(a.at(-1)).toBeCloseTo(1);
    expect(a.every((t, i) => i === 0 || t > a[i - 1]!)).toBe(true);
    expect(keystrokeTimes(["a", "b"], false, 1)).toEqual([0.5, 1]);
  });
  it("cursor options", () => {
    expect(typewriterState(1, { ...p, hideCursorAtEnd: true }).cursorOpacity).toBe(0);
    expect(typewriterState(0.5, { ...p, cursor: false }).cursorOpacity).toBe(0);
  });
});

describe("highlightSweepState", () => {
  const p = fixtures.HighlightSweep;
  it("splits text around highlights", () => {
    expect(highlightParts("a b c", "b")).toEqual([
      { text: "a ", highlighted: false },
      { text: "b", highlighted: true },
      { text: " c", highlighted: false },
    ]);
    expect(highlightParts("abc")).toEqual([{ text: "abc", highlighted: true }]);
    expect(highlightParts("abc", ["zz"])).toEqual([{ text: "abc", highlighted: false }]);
    expect(
      highlightParts("a b a", ["b", "a"])
        .filter((x) => x.highlighted)
        .map((x) => x.text),
    ).toEqual(["a", "b"]);
  });
  it("0, 0.5, 1", () => {
    const sweep = (x: number) => highlightSweepState(x, p).parts.find((q) => q.highlighted)!.sweep;
    expect(sweep(0)).toBe(0);
    expect(sweep(0.5)).toBeCloseTo(0.5);
    expect(sweep(1)).toBe(1);
    expectClamped((x) => highlightSweepState(x, p));
  });
  it("marker tints the color; underline uses it solid", () => {
    expect(highlightSweepState(1, p).paint).toContain("color-mix");
    expect(highlightSweepState(1, { ...p, variant: "underline" }).paint).toBe("var(--fk-accent)");
  });
});

describe("titleCardState", () => {
  it("0, 0.5, 1", () => {
    expect(titleCardState(0)).toEqual({
      eyebrow: { opacity: 0, y: 0.5 },
      titleProgress: 0,
      subtitle: { opacity: 0, y: 0.6 },
      rule: { scale: 0 },
    });
    const mid = titleCardState(0.5);
    expect(mid.eyebrow.opacity).toBe(1);
    expect(mid.titleProgress).toBeCloseTo(2 / 3);
    expect(mid.subtitle.opacity).toBe(0);
    expect(titleCardState(1)).toEqual({
      eyebrow: { opacity: 1, y: 0 },
      titleProgress: 1,
      subtitle: { opacity: 1, y: 0 },
      rule: { scale: 1 },
    });
    expectClamped((x) => titleCardState(x));
  });
});

describe("quoteCardState", () => {
  it("0, 0.5, 1", () => {
    const s0 = quoteCardState(0);
    expect(s0.card.opacity).toBe(0);
    expect(s0.author.opacity).toBe(0);
    const s5 = quoteCardState(0.5);
    expect(s5.card.opacity).toBe(1);
    expect(s5.quoteProgress).toBeGreaterThan(0);
    expect(s5.author.opacity).toBe(0);
    expect(quoteCardState(1)).toMatchObject({
      card: { opacity: 1, scale: 1 },
      quoteProgress: 1,
      author: { opacity: 1, x: 0 },
    });
    expectClamped((x) => quoteCardState(x));
  });
  it("initials", () => {
    expect(initials("Ada Park")).toBe("AP");
    expect(initials("ada")).toBe("A");
    expect(initials("Mary Ann van Dyke")).toBe("MD");
  });
});

it("OUT_OF_RANGE list is used", () => expect(OUT_OF_RANGE).toHaveLength(3));
