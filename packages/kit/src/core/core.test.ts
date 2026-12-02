import { describe, expect, it } from "vitest";
import { counterState, formatCounterValue } from "./counter.js";
import { ease, easings } from "./easing.js";
import { clamp, clamp01, lerp, segment, stagger } from "./math.js";
import { createRandom, random, randomBetween } from "./random.js";
import { frameProgress, framesToMs, msToFrames, secondsToFrames } from "./timing.js";

describe("math", () => {
  it("clamp01 clamps and handles NaN", () => {
    expect(clamp01(-1)).toBe(0);
    expect(clamp01(0)).toBe(0);
    expect(clamp01(0.5)).toBe(0.5);
    expect(clamp01(1)).toBe(1);
    expect(clamp01(2)).toBe(1);
    expect(clamp01(Number.NaN)).toBe(0);
  });

  it("clamp and lerp", () => {
    expect(clamp(5, 0, 3)).toBe(3);
    expect(clamp(-5, 0, 3)).toBe(0);
    expect(lerp(10, 20, 0)).toBe(10);
    expect(lerp(10, 20, 0.5)).toBe(15);
    expect(lerp(10, 20, 1)).toBe(20);
  });

  it("segment maps a window to 0..1", () => {
    expect(segment(0, 0.2, 0.6)).toBe(0);
    expect(segment(0.4, 0.2, 0.6)).toBeCloseTo(0.5);
    expect(segment(1, 0.2, 0.6)).toBe(1);
    expect(segment(-3, 0.2, 0.6)).toBe(0);
    expect(segment(0.5, 0.5, 0.5)).toBe(1);
    expect(segment(0.4, 0.5, 0.5)).toBe(0);
  });

  it("stagger: first item starts at 0, last ends at 1", () => {
    expect(stagger(0, 0, 3)).toBe(0);
    expect(stagger(1, 2, 3)).toBe(1);
    expect(stagger(0, 2, 3)).toBe(0);
    expect(stagger(0.5, 0, 3)).toBeGreaterThan(stagger(0.5, 2, 3));
    expect(stagger(2, 1, 3)).toBe(1);
    expect(stagger(0.5, 0, 1)).toBe(0.5);
    // overlap 1: all items share the same progress
    expect(stagger(0.3, 0, 4, 1)).toBeCloseTo(stagger(0.3, 3, 4, 1));
  });
});

describe("easing", () => {
  for (const [name, fn] of Object.entries(easings)) {
    it(`${name} starts at 0 and ends at 1`, () => {
      expect(fn(0)).toBeCloseTo(0, 5);
      expect(fn(1)).toBeCloseTo(1, 5);
      expect(Number.isFinite(fn(0.5))).toBe(true);
    });
  }

  it("ease clamps out-of-range input", () => {
    expect(ease(-1)).toBe(0);
    expect(ease(2)).toBe(1);
    expect(ease(0.5, "linear")).toBe(0.5);
    expect(ease(0.5, (t) => t * t)).toBe(0.25);
  });
});

describe("random", () => {
  it("is deterministic per seed and in [0, 1)", () => {
    expect(random(1)).toBe(random(1));
    expect(random("bar-3")).toBe(random("bar-3"));
    expect(random(1)).not.toBe(random(2));
    for (let i = 0; i < 200; i++) {
      const v = random(i);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it("createRandom yields the same sequence for the same seed", () => {
    const a = createRandom("seed");
    const b = createRandom("seed");
    const seqA = [a(), a(), a()];
    expect([b(), b(), b()]).toEqual(seqA);
    expect(new Set(seqA).size).toBe(3);
    expect(seqA[0]).toBe(random("seed"));
  });

  it("randomBetween stays in range", () => {
    const v = randomBetween("x", 10, 20);
    expect(v).toBeGreaterThanOrEqual(10);
    expect(v).toBeLessThan(20);
  });
});

describe("timing", () => {
  it("frameProgress reaches 1 on the last frame", () => {
    expect(frameProgress(0, 30)).toBe(0);
    expect(frameProgress(29, 30)).toBe(1);
    expect(frameProgress(10, 30, 10)).toBe(0);
    expect(frameProgress(5, 30, 10)).toBeLessThan(0);
    expect(frameProgress(60, 30)).toBeGreaterThan(1);
    expect(frameProgress(3, 1, 3)).toBe(1);
    expect(frameProgress(2, 1, 3)).toBe(0);
  });

  it("converts seconds, ms and frames", () => {
    expect(secondsToFrames(1.5, 30)).toBe(45);
    expect(msToFrames(500, 30)).toBe(15);
    expect(framesToMs(15, 30)).toBe(500);
  });
});

describe("counterState", () => {
  const p = { from: 0, to: 1000 };

  it("progress 0 shows `from`", () => {
    expect(counterState(0, p)).toMatchObject({ value: 0, text: "0", finalText: "1,000" });
  });

  it("progress 0.5 is past halfway (ease-out)", () => {
    const { value } = counterState(0.5, p);
    expect(value).toBeCloseTo(875);
    expect(counterState(0.5, { ...p, easing: "linear" }).value).toBe(500);
  });

  it("progress 1 shows `to`", () => {
    expect(counterState(1, p)).toMatchObject({ value: 1000, text: "1,000" });
  });

  it("clamps out-of-range progress", () => {
    expect(counterState(-0.5, p).value).toBe(0);
    expect(counterState(1.7, p).value).toBe(1000);
    expect(counterState(Number.NaN, p).value).toBe(0);
  });

  it("counts down", () => {
    expect(counterState(0, { from: 100, to: 0 }).value).toBe(100);
    expect(counterState(1, { from: 100, to: 0 }).value).toBe(0);
  });

  it("formats with prefix, suffix, decimals and custom format", () => {
    expect(counterState(1, { from: 0, to: 1234.5, prefix: "$", decimals: 2 }).text).toBe(
      "$1,234.50",
    );
    expect(counterState(1, { from: 0, to: 98, suffix: "%" }).text).toBe("98%");
    expect(counterState(1, { from: 0, to: 3, format: (n) => `${n}x` }).text).toBe("3x");
    expect(formatCounterValue(1234567, { locale: "de-DE" })).toBe("1.234.567");
  });
});
