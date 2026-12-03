import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../proxy";
import { isPaidPath, PAID_PATHS, PAID_PLANS } from "./plans";

describe("paid plans", () => {
  it("are off unless NEXT_PUBLIC_PAID_PLANS=on", () => {
    expect(process.env.NEXT_PUBLIC_PAID_PLANS).toBeUndefined();
    expect(PAID_PLANS).toBe(false);
  });

  it.each([
    ["/pricing", true],
    ["/account", true],
    ["/account/verify", true],
    ["/api/checkout", true],
    ["/api/pro/bundles/changelog@1.0.0.tgz", true],
    ["/r/pro/kpi-card.json", true],
    ["/dev/mock-checkout", true],
    ["/pricing-guide", false],
    ["/r/kpi-card.json", false],
    ["/api/waitlist", false],
    ["/license", false],
    ["/", false],
  ])("%s is a paid path: %s", (path, paid) => {
    expect(isPaidPath(path)).toBe(paid);
  });

  it("are all routed through the proxy, which answers 404 for them", () => {
    const matchers = config.matcher.map((m) => m.replace(/\/:path\*$/, ""));
    for (const path of PAID_PATHS) {
      expect(
        matchers.some((m) => path === m || path.startsWith(`${m}/`)),
        path,
      ).toBe(true);
    }
  });

  it("are documented in .env.example", () => {
    const example = readFileSync(new URL("../../.env.example", import.meta.url), "utf8");
    expect(example).toMatch(/^NEXT_PUBLIC_PAID_PLANS=$/m);
  });
});
