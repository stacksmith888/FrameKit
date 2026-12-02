// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { CounterView } from "./CounterView.js";

afterEach(cleanup);

const visible = (container: HTMLElement) => container.querySelector("[data-fk-value]")?.textContent;

describe("CounterView", () => {
  it.each([
    [0, "0"],
    [0.5, "875"],
    [1, "1,000"],
    [-1, "0"],
    [3, "1,000"],
  ])("progress %s renders %s", (progress, text) => {
    const { container } = render(<CounterView progress={progress} from={0} to={1000} />);
    expect(visible(container)).toBe(text);
  });

  it("exposes only the final value to screen readers", () => {
    const { container } = render(<CounterView progress={0} from={0} to={42} suffix="%" />);
    const readable = [...container.querySelectorAll("span span:not([aria-hidden])")];
    expect(readable.map((n) => n.textContent)).toEqual(["42%"]);
  });

  it("accepts className", () => {
    const { container } = render(<CounterView progress={1} from={0} to={1} className="text-5xl" />);
    expect(container.firstElementChild?.className).toContain("text-5xl");
  });

  it("is deterministic: same props render identical markup", () => {
    const a = renderToStaticMarkup(<CounterView progress={0.37} from={5} to={9876} prefix="$" />);
    const b = renderToStaticMarkup(<CounterView progress={0.37} from={5} to={9876} prefix="$" />);
    expect(a).toBe(b);
  });
});
