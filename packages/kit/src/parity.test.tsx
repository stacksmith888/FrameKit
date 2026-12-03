// @vitest-environment jsdom
/**
 * "One component, web and video": for every component, the web adapter (with reduced motion)
 * and the Remotion adapter (on its last frame) must render exactly the View's final state.
 */
import { cleanup, render } from "@testing-library/react";
import type { ComponentType } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fixtures, type FixtureName } from "./test/fixtures.js";

const video = { frame: 0, durationInFrames: 60, fps: 30 };
vi.mock("remotion", () => ({
  useCurrentFrame: () => video.frame,
  useVideoConfig: () => ({ durationInFrames: video.durationInFrames, fps: video.fps }),
  Img: (props: Record<string, unknown>) => <img {...props} />,
}));

const views = (await import("./views/index.js")) as unknown as Record<
  string,
  ComponentType<Record<string, unknown>>
>;
const web = (await import("./web/index.js")) as unknown as Record<
  string,
  ComponentType<Record<string, unknown>>
>;
const remotion = (await import("./remotion/index.js")) as unknown as Record<
  string,
  ComponentType<Record<string, unknown>>
>;

/** useId values differ between renders; normalize them before comparing markup. */
const html = (el: HTMLElement) =>
  el.innerHTML.replace(/_r_[a-z0-9]+_|«r[a-z0-9]+»|:r[a-z0-9]+:/g, "ID");

beforeEach(() => {
  vi.stubGlobal("matchMedia", (q: string) => ({
    matches: q.includes("reduce"),
    addEventListener() {},
    removeEventListener() {},
  }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const names = Object.keys(fixtures) as FixtureName[];

/** Seamless loops: their first and last frames are the same picture by design. */
const LOOPS = new Set<string>(["TickerMarquee"]);

it("has a fixture for every exported View", () => {
  const viewNames = Object.keys(views)
    .filter((k) => k.endsWith("View"))
    .map((k) => k.slice(0, -4))
    .sort();
  expect(viewNames).toEqual([...names].sort());
});

describe.each(names)("%s", (name) => {
  const props = fixtures[name];
  const View = views[`${name}View`]!;
  const expected = () => {
    const { container, unmount } = render(<View progress={1} {...props} />);
    const out = html(container);
    unmount();
    return out;
  };

  it("exports a View, a web adapter and a Remotion adapter", () => {
    expect(View).toBeTypeOf("function");
    expect(web[name]).toBeTypeOf("function");
    expect(remotion[name]).toBeTypeOf("function");
  });

  it("web (reduced motion) renders the final state", () => {
    const final = expected();
    const Web = web[name]!;
    const { container } = render(<Web {...props} trigger="load" />);
    expect(html(container)).toBe(final);
  });

  it("Remotion renders the final state on the last frame", () => {
    const final = expected();
    video.frame = video.durationInFrames - 1;
    const Rem = remotion[name]!;
    const { container } = render(<Rem {...props} />);
    expect(html(container)).toBe(final);
  });

  it("Remotion renders the initial state on frame 0, and it differs from the end", () => {
    const { container: c0 } = render(<View progress={0} {...props} />);
    const start = html(c0);
    cleanup();
    video.frame = 0;
    const Rem = remotion[name]!;
    const { container } = render(<Rem {...props} />);
    expect(html(container)).toBe(start);
    if (LOOPS.has(name)) expect(start).toBe(expected());
    else expect(start).not.toBe(expected());
  });

  it("accepts className", () => {
    const { container } = render(<View progress={1} {...props} className="fk-test-class" />);
    expect(container.querySelector(".fk-test-class")).not.toBeNull();
  });
});
