import { afterEach, describe, expect, it, vi } from "vitest";
import {
  keyedThrottle,
  propName,
  setAnalyticsSink,
  track,
  trackPropChange,
  type AnalyticsSink,
} from "./analytics";

afterEach(() => setAnalyticsSink(null));

describe("analytics", () => {
  it("is a no-op without a sink", () => {
    expect(() => track("view_change", { itemId: "counter", view: "web" })).not.toThrow();
  });

  it("sends events to the sink", () => {
    const sink = vi.fn<AnalyticsSink>();
    setAnalyticsSink(sink);
    track("code_copy", { itemId: "counter", tab: "web" });
    expect(sink).toHaveBeenCalledWith("code_copy", { itemId: "counter", tab: "web" });
  });

  it("throttles per key on the leading edge", () => {
    let now = 0;
    const allow = keyedThrottle(1000, () => now);
    expect(allow("a")).toBe(true);
    expect(allow("a")).toBe(false);
    expect(allow("b")).toBe(true);
    now = 999;
    expect(allow("a")).toBe(false);
    now = 1000;
    expect(allow("a")).toBe(true);
  });

  it("names props without list indices", () => {
    expect(propName(["to"])).toBe("to");
    expect(propName(["data", 2, "value"])).toBe("data[].value");
    expect(propName(["items", 0])).toBe("items[]");
  });

  it("sends one prop_change for a burst of edits to the same prop", () => {
    const sink = vi.fn<AnalyticsSink>();
    setAnalyticsSink(sink);
    for (let i = 0; i < 20; i++) trackPropChange("bar-chart", ["data", i % 3, "value"]);
    trackPropChange("bar-chart", ["height"]);
    expect(sink.mock.calls).toEqual([
      ["prop_change", { itemId: "bar-chart", prop: "data[].value" }],
      ["prop_change", { itemId: "bar-chart", prop: "height" }],
    ]);
  });
});
