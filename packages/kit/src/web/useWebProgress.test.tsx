// @vitest-environment jsdom
import { act, cleanup, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Counter } from "./Counter.js";
import { progressAt } from "./useWebProgress.js";

describe("progressAt", () => {
  const o = { durationMs: 1000 };
  it("maps elapsed time to progress", () => {
    expect(progressAt(0, o)).toBe(0);
    expect(progressAt(500, o)).toBe(0.5);
    expect(progressAt(1000, o)).toBe(1);
    expect(progressAt(5000, o)).toBe(1);
    expect(progressAt(-10, o)).toBe(0);
  });
  it("honors delay", () => {
    expect(progressAt(200, { ...o, delayMs: 300 })).toBe(0);
    expect(progressAt(800, { ...o, delayMs: 300 })).toBe(0.5);
  });
  it("loops, holding the end for loopDelayMs", () => {
    const l = { ...o, loop: true, loopDelayMs: 500 };
    expect(progressAt(1200, l)).toBe(1);
    expect(progressAt(1750, l)).toBe(0.25);
  });
  it("zero duration jumps to the end", () => {
    expect(progressAt(0, { durationMs: 0 })).toBe(1);
  });
});

// --- Hook behaviour with controlled rAF, IntersectionObserver and matchMedia ---

let rafCallbacks: Array<FrameRequestCallback> = [];
let ioCallback: IntersectionObserverCallback | null = null;
let reducedMotion = false;

function flushFrame(now: number) {
  const cbs = rafCallbacks;
  rafCallbacks = [];
  act(() => cbs.forEach((cb) => cb(now)));
}

beforeEach(() => {
  rafCallbacks = [];
  ioCallback = null;
  reducedMotion = false;
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
    rafCallbacks.push(cb);
    return rafCallbacks.length;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {});
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(cb: IntersectionObserverCallback) {
        ioCallback = cb;
      }
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reducedMotion && query.includes("reduce"),
    addEventListener() {},
    removeEventListener() {},
  }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const shown = (c: HTMLElement) => c.querySelector("[data-fk-value]")?.textContent;

describe("useWebProgress via <Counter>", () => {
  it('trigger "load" animates with requestAnimationFrame', () => {
    const { container } = render(
      <Counter from={0} to={100} trigger="load" durationMs={1000} easing="linear" />,
    );
    expect(shown(container)).toBe("0");
    flushFrame(1000); // first frame sets the start time
    flushFrame(1500);
    expect(shown(container)).toBe("50");
    flushFrame(2000);
    expect(shown(container)).toBe("100");
    expect(rafCallbacks).toHaveLength(0); // stops when done
  });

  it('trigger "inView" waits for the element to intersect', () => {
    const { container } = render(<Counter from={0} to={100} durationMs={1000} easing="linear" />);
    expect(rafCallbacks).toHaveLength(0);
    act(() =>
      ioCallback?.(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      ),
    );
    flushFrame(0);
    flushFrame(250);
    expect(shown(container)).toBe("25");
  });

  it("prefers-reduced-motion jumps straight to the final state", () => {
    reducedMotion = true;
    const { container } = render(<Counter from={0} to={100} trigger="load" />);
    expect(shown(container)).toBe("100");
    expect(rafCallbacks).toHaveLength(0);
  });

  it("a zero-length animation renders finished, on the server too, without frames", () => {
    const el = <Counter from={0} to={100} durationMs={0} delayMs={0} />;
    const html = renderToString(el);
    expect(html).toContain('data-fk-value="">100<');
    const { container } = render(el);
    expect(shown(container)).toBe("100");
    expect(rafCallbacks).toHaveLength(0);
  });

  it("loop keeps scheduling frames", () => {
    render(<Counter from={0} to={1} trigger="load" durationMs={100} loop />);
    flushFrame(0);
    flushFrame(5000);
    expect(rafCallbacks).toHaveLength(1);
  });
});
