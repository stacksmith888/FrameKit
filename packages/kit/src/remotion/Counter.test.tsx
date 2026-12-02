// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const video = { frame: 0, durationInFrames: 31, fps: 30 };

vi.mock("remotion", () => ({
  useCurrentFrame: () => video.frame,
  useVideoConfig: () => ({ durationInFrames: video.durationInFrames, fps: video.fps }),
}));

const { Counter } = await import("./Counter.js");

afterEach(cleanup);

const shown = (c: HTMLElement) => c.querySelector("[data-fk-value]")?.textContent;

describe("Remotion <Counter>", () => {
  it.each([
    [0, "0"],
    [15, "50"],
    [30, "100"],
  ])("frame %i of 31 renders %s", (frame, text) => {
    video.frame = frame;
    const { container } = render(<Counter from={0} to={100} easing="linear" />);
    expect(shown(container)).toBe(text);
  });

  it("honors durationInFrames and delayInFrames", () => {
    video.frame = 5;
    const { container } = render(
      <Counter from={0} to={100} easing="linear" delayInFrames={10} durationInFrames={11} />,
    );
    expect(shown(container)).toBe("0");
    cleanup();
    video.frame = 15;
    const r = render(
      <Counter from={0} to={100} easing="linear" delayInFrames={10} durationInFrames={11} />,
    );
    expect(shown(r.container)).toBe("50");
    cleanup();
    video.frame = 200;
    const end = render(
      <Counter from={0} to={100} easing="linear" delayInFrames={10} durationInFrames={11} />,
    );
    expect(shown(end.container)).toBe("100");
  });
});
