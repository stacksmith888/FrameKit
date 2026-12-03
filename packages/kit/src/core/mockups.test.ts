import { describe, expect, it } from "vitest";
import { fixtures } from "../test/fixtures.js";
import { logoRevealState, lowerThirdState } from "./brand.js";
import { codeTyperState } from "./codeTyper.js";
import { animatedCursorState, cursorClickTimes, cursorTimeline } from "./cursor.js";
import { deviceFrameState } from "./device.js";
import { enterState, entrance, entranceStyle, type EnterEffect } from "./enter.js";
import { tokenize } from "./highlight.js";
import { gridOrder, gridRevealState } from "./gridReveal.js";
import { splitCompareState } from "./splitCompare.js";
import { staggerListState } from "./staggerList.js";
import { wipeState } from "./wipeTransition.js";
import { toastPopState } from "./toast.js";
import { typingInputState } from "./typingInput.js";

/** A state at an out-of-range progress must equal the state at the clamped progress. */
function expectClamped<T>(fn: (p: number) => T) {
  expect(fn(-0.5)).toEqual(fn(0));
  expect(fn(Number.NaN)).toEqual(fn(0));
  expect(fn(1.5)).toEqual(fn(1));
}

const EFFECTS: EnterEffect[] = [
  "fade",
  "rise",
  "drop",
  "slide-left",
  "slide-right",
  "zoom",
  "blur",
  "pop",
];

describe("entrance / enterState", () => {
  it.each(EFFECTS)("%s starts hidden and ends at rest", (effect) => {
    const start = entrance(0, effect);
    const end = entrance(1, effect);
    expect(start.opacity).toBe(0);
    expect(end).toEqual({ opacity: 1, x: 0, y: 0, scale: 1, blur: 0 });
    const mid = entrance(0.5, effect);
    expect(mid.opacity).toBeGreaterThan(0);
    expect(mid).not.toEqual(end);
    expectClamped((p) => enterState(p, { effect }));
  });

  it("the resting style has no transform or filter", () => {
    expect(entranceStyle(entrance(1, "zoom"))).toEqual({ opacity: 1 });
    expect(entranceStyle(entrance(0.5, "blur")).filter).toMatch(/^blur\(/);
    expect(entranceStyle(entrance(0.5, "rise")).transform).toMatch(/translate/);
  });
});

describe("deviceFrameState", () => {
  it("enters, then shows content, then scrolls", () => {
    const p = fixtures.BrowserFrame;
    const s0 = deviceFrameState(0, p);
    const s5 = deviceFrameState(0.5, p);
    const s1 = deviceFrameState(1, p);
    expect(s0.frame.opacity).toBe(0);
    expect(s0.content.opacity).toBe(0);
    expect(s5.content.opacity).toBe(1);
    expect(s5.scroll).toBeGreaterThanOrEqual(0);
    expect(s5.scroll).toBeLessThan(0.4);
    expect(s1).toEqual({
      frame: { opacity: 1, y: 0, scale: 1 },
      chrome: { opacity: 1 },
      content: { opacity: 1 },
      scroll: 0.4,
    });
    expectClamped((x) => deviceFrameState(x, p));
  });

  it("clamps scroll and supports zoom and no entrance", () => {
    expect(deviceFrameState(1, { scroll: 3 }).scroll).toBe(1);
    expect(deviceFrameState(0, { enter: "zoom" }).frame.scale).toBeLessThan(1);
    expect(deviceFrameState(0, { enter: "none" }).frame.opacity).toBe(1);
  });
});

describe("typingInputState", () => {
  const p = fixtures.TypingInput;
  it("shows the placeholder, types, then presses the button", () => {
    const s0 = typingInputState(0, p);
    expect(s0.typed).toBe("");
    expect(s0.showPlaceholder).toBe(true);
    expect(s0.field.opacity).toBe(0);
    const s5 = typingInputState(0.5, p);
    expect(s5.typed.length).toBeGreaterThan(0);
    expect(s5.typed.length).toBeLessThan(p.text.length);
    expect(s5.typed + s5.rest).toBe(p.text);
    const s1 = typingInputState(1, p);
    expect(s1.typed).toBe(p.text);
    expect(s1.rest).toBe("");
    expect(s1.button.scale).toBe(1);
    expect(s1.caretOpacity).toBe(0);
    expectClamped((x) => typingInputState(x, p));
  });

  it("is deterministic for a seed", () => {
    expect(typingInputState(0.4, p)).toEqual(typingInputState(0.4, p));
  });
});

describe("animatedCursorState", () => {
  const p = fixtures.AnimatedCursor;
  it("starts at the first waypoint and ends at the last", () => {
    const s0 = animatedCursorState(0, p);
    const s1 = animatedCursorState(1, p);
    expect([s0.x, s0.y]).toEqual([10, 20]);
    expect([s1.x, s1.y]).toEqual([80, 70]);
    expect(s1.opacity).toBe(1);
    expect(s1.scale).toBe(1);
    expectClamped((x) => animatedCursorState(x, p));
  });

  it("clicks with a ripple at the click waypoint", () => {
    const { events } = cursorTimeline(p.waypoints);
    expect(events.filter((e) => e.kind === "click")).toHaveLength(1);
    let rippled = false;
    for (let i = 0; i <= 200; i++) {
      const s = animatedCursorState(i / 200, p);
      for (const r of s.ripples) {
        rippled = true;
        expect([r.x, r.y]).toEqual([60, 40]);
      }
    }
    expect(rippled).toBe(true);
    expect(animatedCursorState(1, p).ripples).toEqual([]);
  });

  it("says when each click happens, in seconds, so other animations can follow it", () => {
    const waypoints = [
      { x: 0, y: 0 },
      { x: 50, y: 0, click: true, pause: 1 },
      { x: 100, y: 0, click: true },
    ];
    const times = cursorClickTimes(waypoints, 4, 2);
    expect(times).toHaveLength(2);
    // At each click time the cursor has just arrived at the click's waypoint.
    for (const [k, t] of times.entries()) {
      const s = animatedCursorState((t - 2) / 4, { waypoints });
      expect(s.x).toBeCloseTo(waypoints[k + 1]!.x, 6);
      expect(s.scale).toBe(1);
      expect(animatedCursorState((t - 2) / 4 + 0.02, { waypoints }).scale).toBeLessThan(1);
    }
    expect(times[0]).toBeGreaterThan(2);
    expect(times[1]).toBeLessThanOrEqual(6);
    expect(
      cursorClickTimes(
        [
          { x: 0, y: 0 },
          { x: 9, y: 9 },
        ],
        3,
      ),
    ).toEqual([]);
  });

  it("handles empty and single waypoints", () => {
    expect(animatedCursorState(0.5, { waypoints: [] }).opacity).toBe(0);
    expect(animatedCursorState(0.5, { waypoints: [{ x: 5, y: 6 }] })).toMatchObject({ x: 5, y: 6 });
  });
});

describe("toastPopState", () => {
  it("springs in and rests", () => {
    const p = fixtures.ToastPop;
    expect(toastPopState(0, p).opacity).toBe(0);
    expect(toastPopState(1, p)).toMatchObject({ opacity: 1, x: 0, y: 0, scale: 1 });
    expectClamped((x) => toastPopState(x, p));
  });

  it("exits when asked", () => {
    expect(toastPopState(1, { title: "x", exit: true }).opacity).toBe(0);
    expect(toastPopState(0.5, { title: "x", exit: true }).opacity).toBe(1);
    expect(toastPopState(0, { title: "x", from: "right" }).x).toBeGreaterThan(0);
  });
});

describe("tokenize", () => {
  it("round-trips the source and finds token types", () => {
    const code = `import { x } from "y";\nconst n = 42; // note\nexport function f() {}`;
    const tokens = tokenize(code, "ts");
    expect(tokens.map((t) => t.text).join("")).toBe(code);
    const types = (t: string) => tokens.filter((k) => k.text.includes(t)).map((k) => k.type);
    expect(types("import")).toContain("keyword");
    expect(types('"y"')).toContain("string");
    expect(types("42")).toContain("number");
    expect(types("// note")).toContain("comment");
    expect(types("f")).toContain("function");
  });

  it("highlights JSX tags and attributes", () => {
    const tokens = tokenize(`<BarChart data={d} />`, "tsx");
    expect(tokens.find((t) => t.text === "<BarChart")?.type).toBe("tag");
    expect(tokens.find((t) => t.text === "data")?.type).toBe("attr");
  });

  it("text language is a single plain token", () => {
    expect(tokenize("a b", "text")).toEqual([{ text: "a b", type: "plain" }]);
  });
});

describe("codeTyperState", () => {
  const p = fixtures.CodeTyper;
  const joined = (s: ReturnType<typeof codeTyperState>, k: "typed" | "rest") =>
    s.lines.map((l) => l.map((t) => t[k]).join("")).join("\n");

  it("types all code by the end, keeping the full layout", () => {
    const s0 = codeTyperState(0, p);
    const s5 = codeTyperState(0.5, p);
    const s1 = codeTyperState(1, p);
    expect(joined(s0, "typed").replace(/\n/g, "")).toBe("");
    expect(joined(s0, "rest")).toBe(p.code);
    const typed = joined(s5, "typed").length;
    expect(typed).toBeGreaterThan(0);
    expect(typed).toBeLessThan(p.code.length);
    expect(joined(s1, "typed")).toBe(p.code);
    expect(s1.caretLine).toBe(1);
    expectClamped((x) => codeTyperState(x, p));
  });
});

describe("staggerListState", () => {
  it("items enter in order", () => {
    const s5 = staggerListState(0.5, 3);
    expect(s5[0]!.opacity).toBeGreaterThan(s5[2]!.opacity);
    expect(staggerListState(0, 3).every((s) => s.opacity === 0)).toBe(true);
    expect(staggerListState(1, 3).every((s) => s.opacity === 1 && s.marker === 1)).toBe(true);
    expect(staggerListState(0.5, 0)).toEqual([]);
    expectClamped((x) => staggerListState(x, 3, { effect: "pop" }));
  });
});

describe("gridRevealState / gridOrder", () => {
  it("orders are permutations of rank groups", () => {
    // Start times normalized to 0..1.
    expect(gridOrder(6, 3, "rows")).toEqual([0, 1, 2, 3, 4, 5].map((i) => i / 5));
    expect(gridOrder(6, 3, "columns")).toEqual([0, 2, 4, 1, 3, 5].map((i) => i / 5));
    expect(gridOrder(6, 3, "diagonal")).toEqual([0, 1 / 3, 2 / 3, 1 / 3, 2 / 3, 1]);
    const random = gridOrder(9, 3, "random", 7);
    expect([...random].sort((a, b) => a - b)).toEqual(
      [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => i / 8),
    );
    expect(gridOrder(9, 3, "random", 7)).toEqual(random);
    expect(gridOrder(9, 3, "random", 8)).not.toEqual(random);
    const center = gridOrder(9, 3, "center");
    expect(center[4]).toBe(0);
  });

  it("cells enter and rest", () => {
    const p = fixtures.GridReveal;
    const n = p.items.length;
    expect(gridRevealState(0, n, p).every((s) => s.opacity === 0)).toBe(true);
    expect(gridRevealState(1, n, p).every((s) => s.opacity === 1 && s.scale === 1)).toBe(true);
    const mid = gridRevealState(0.5, n, p).map((s) => s.opacity);
    expect(new Set(mid).size).toBeGreaterThan(1);
    expectClamped((x) => gridRevealState(x, n, p));
  });
});

describe("wipeState", () => {
  it("wipes from fully hidden to fully shown", () => {
    expect(wipeState(0).clipPath).toBe("inset(0 100.000% 0 0)");
    expect(wipeState(1).clipPath).toBe("inset(0 0.000% 0 0)");
    expect(wipeState(0.5).edge.opacity).toBe(1);
    expect(wipeState(1).edge.opacity).toBe(0);
    expect(wipeState(0.5, { direction: "up" }).edge.axis).toBe("y");
    expect(wipeState(1, { shape: "circle" }).clipPath).toBe("circle(72.000% at 50% 50%)");
    expectClamped((x) => wipeState(x, { direction: "down" }));
  });
});

describe("splitCompareState", () => {
  it("follows the positions keyframes", () => {
    expect(splitCompareState(0).position).toBe(1);
    expect(splitCompareState(1).position).toBe(0.5);
    expect(splitCompareState(1, { positions: [0, 1] }).position).toBe(1);
    expect(splitCompareState(0, { positions: [0.3] }).position).toBe(0.3);
    const mid = splitCompareState(0.5).position;
    expect(mid).toBeGreaterThanOrEqual(0.15);
    expect(mid).toBeLessThanOrEqual(1);
    expectClamped((x) => splitCompareState(x));
  });
});

describe("logoRevealState", () => {
  it("mark pops, then name, then tagline", () => {
    const s0 = logoRevealState(0);
    expect(s0.mark.opacity).toBe(0);
    expect(s0.nameProgress).toBe(0);
    expect(s0.tagline.opacity).toBe(0);
    const s1 = logoRevealState(1);
    expect(s1.mark).toEqual({ opacity: 1, scale: 1, rotate: 0 });
    expect(s1.burst.opacity).toBe(0);
    expect(s1.nameProgress).toBe(1);
    expect(s1.tagline).toEqual({ opacity: 1, y: 0 });
    expectClamped((x) => logoRevealState(x));
  });
});

describe("lowerThirdState", () => {
  it("wipes in and optionally out", () => {
    expect(lowerThirdState(0)).toMatchObject({ bar: 0, panel: 0 });
    expect(lowerThirdState(1)).toEqual({
      bar: 1,
      panel: 1,
      name: { opacity: 1, x: 0 },
      role: { opacity: 1, x: 0 },
    });
    expect(lowerThirdState(1, { exit: true }).panel).toBe(0);
    expect(lowerThirdState(0.5, { exit: true }).panel).toBe(1);
    expectClamped((x) => lowerThirdState(x));
  });
});
