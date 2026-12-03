import { describe, expect, it } from "vitest";
import { dataNoteState } from "./dataNote.js";
import { gradientBackdropState } from "./gradientBackdrop.js";
import { segmentedProgressState } from "./segmentedProgress.js";

function expectClamped<T>(fn: (p: number) => T) {
  expect(fn(-0.5)).toEqual(fn(0));
  expect(fn(Number.NaN)).toEqual(fn(0));
  expect(fn(1.5)).toEqual(fn(1));
}

describe("segmentedProgressState", () => {
  const fills = (p: number, props = {}) =>
    segmentedProgressState(p, { segments: 4, ...props }).segments.map(
      (s) => Math.round(s.fill * 1000) / 1000,
    );

  it("fills the segments one after another", () => {
    expect(fills(0)).toEqual([0, 0, 0, 0]);
    expect(fills(0.125)).toEqual([0.5, 0, 0, 0]);
    expect(fills(0.5)).toEqual([1, 1, 0, 0]);
    expect(fills(0.625)).toEqual([1, 1, 0.5, 0]);
    expect(fills(1)).toEqual([1, 1, 1, 1]);
    expectClamped((p) => segmentedProgressState(p, { segments: 4 }));
  });

  it("says which part is playing", () => {
    expect(segmentedProgressState(0, { segments: 4 }).current).toBe(0);
    expect(segmentedProgressState(0.3, { segments: 4 }).current).toBe(1);
    expect(segmentedProgressState(1, { segments: 4 }).current).toBe(3);
    expect(segmentedProgressState(0.3, { segments: 4 }).description).toBe("Progress: part 2 of 4.");
  });

  it("sizes segments by weight, and their time with them", () => {
    const s = segmentedProgressState(0.25, { weights: [2, 1, 1] });
    expect(s.segments.map((x) => x.width)).toEqual([0.5, 0.25, 0.25]);
    expect(s.segments[0]!.fill).toBeCloseTo(0.5, 9);
    // Fewer weights than segments: the rest weigh 1.
    expect(segmentedProgressState(0, { segments: 3, weights: [2] }).segments[2]!.width).toBe(0.25);
    // A zero-weight segment has no width and is full once reached.
    expect(segmentedProgressState(0.6, { weights: [1, 0, 1] }).segments[1]!.fill).toBe(1);
  });

  it("defaults: 4 segments, primary on a faint track", () => {
    const s = segmentedProgressState(0, {});
    expect(s.segments).toHaveLength(4);
    expect(s.color).toBe("var(--fk-primary)");
    expect(s.trackColor).toContain("var(--fk-foreground)");
    expect(segmentedProgressState(0, { trackColor: "#333" }).trackColor).toBe("#333");
  });
});

describe("gradientBackdropState", () => {
  it("draws one radial gradient per color over the base", () => {
    const s = gradientBackdropState(0, { colors: ["primary", "#ff0000", "accent"], base: "#000" });
    const parts = s.background.split("radial-gradient(");
    expect(parts).toHaveLength(4);
    expect(s.background).toContain("var(--fk-primary)");
    expect(s.background).toContain("#ff0000");
    expect(s.background.endsWith(", #000")).toBe(true);
    expect(gradientBackdropState(0, {}).background.endsWith("var(--fk-background)")).toBe(true);
  });

  it("drifts the fields in circles: a whole turn ends where it started", () => {
    const p = { colors: ["primary", "accent"] };
    expect(gradientBackdropState(0.5, p).background).not.toBe(
      gradientBackdropState(0, p).background,
    );
    expect(gradientBackdropState(1, p).background).toBe(gradientBackdropState(0, p).background);
    expect(gradientBackdropState(1, { ...p, turns: 0.5 }).background).not.toBe(
      gradientBackdropState(0, p).background,
    );
    expectClamped((x) => gradientBackdropState(x, { ...p, turns: 0.3 }));
  });

  it("softens the colors with a lower intensity, and keeps at most four", () => {
    expect(gradientBackdropState(0, { colors: ["#ff0000"], intensity: 0.4 }).background).toContain(
      "color-mix(in srgb, #ff0000 40%, transparent)",
    );
    const five = gradientBackdropState(0, { colors: ["a", "b", "c", "d", "e"] as string[] });
    expect(five.background.split("radial-gradient(")).toHaveLength(5);
  });
});

describe("dataNoteState", () => {
  it("fades and rises in, then stays", () => {
    expect(dataNoteState(0, {}).opacity).toBe(0);
    expect(dataNoteState(0, {}).y).toBeGreaterThan(0);
    expect(dataNoteState(0.5, {}).opacity).toBeGreaterThan(0.5);
    expect(dataNoteState(1, {})).toMatchObject({ opacity: 1, y: 0 });
    expectClamped((p) => dataNoteState(p, { text: "Source: survey" }));
  });

  it("says Sample data unless told otherwise", () => {
    expect(dataNoteState(1, {}).text).toBe("Sample data");
    expect(dataNoteState(1, { text: "Source: survey", color: "accent" })).toMatchObject({
      text: "Source: survey",
      color: "var(--fk-accent)",
    });
  });
});
