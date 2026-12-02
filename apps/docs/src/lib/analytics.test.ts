import { afterEach, describe, expect, it, vi } from "vitest";
import { freeInstallName, trackServerEvent } from "@/server/analytics";
import {
  bareUrl,
  doNotTrack,
  plausibleEndpoint,
  setAnalyticsSink,
  toProps,
  track,
  type AnalyticsSink,
} from "./analytics";

afterEach(() => setAnalyticsSink(null));

describe("client analytics", () => {
  it("queues events until analytics is turned on, then sends them in order", async () => {
    vi.resetModules();
    const fresh = await import("./analytics");
    fresh.track("pricing_view", {});
    fresh.track("checkout_start", { tier: "pro" });
    const sink = vi.fn<AnalyticsSink>();
    fresh.setAnalyticsSink(sink);
    expect(sink.mock.calls).toEqual([
      ["pricing_view", {}],
      ["checkout_start", { tier: "pro" }],
    ]);
  });

  it("drops queued events when analytics is turned off", async () => {
    vi.resetModules();
    const fresh = await import("./analytics");
    fresh.track("checkout_success", {});
    fresh.setAnalyticsSink(null);
    const sink = vi.fn<AnalyticsSink>();
    fresh.setAnalyticsSink(sink);
    expect(sink).not.toHaveBeenCalled();
    fresh.setAnalyticsSink(null);
  });

  it("sends nothing once turned off", () => {
    const sink = vi.fn<AnalyticsSink>();
    setAnalyticsSink(sink);
    setAnalyticsSink(null);
    track("account_github_linked", {});
    expect(sink).not.toHaveBeenCalled();
  });

  it("respects Do Not Track and Global Privacy Control", () => {
    const nav = (o: object) => o as Navigator;
    expect(doNotTrack(nav({ doNotTrack: "1" }))).toBe(true);
    expect(doNotTrack(nav({ globalPrivacyControl: true }))).toBe(true);
    expect(doNotTrack(nav({ doNotTrack: null }), { doNotTrack: "1" })).toBe(true);
    expect(doNotTrack(nav({ doNotTrack: "0" }))).toBe(false);
  });

  it("sends URLs without query strings and scalar props", () => {
    expect(bareUrl("https://x.dev/account/verify?token=secret#a")).toBe(
      "https://x.dev/account/verify",
    );
    expect(bareUrl("")).toBe("");
    expect(toProps({ tier: "pro", shared: false })).toEqual({ tier: "pro", shared: "false" });
    expect(plausibleEndpoint(undefined)).toBe("https://plausible.io/api/event");
    expect(plausibleEndpoint("https://stats.example.com/")).toBe(
      "https://stats.example.com/api/event",
    );
  });
});

describe("server analytics", () => {
  it("sends registry installs without identifiers, only when configured", async () => {
    const fetcher = vi.fn<typeof fetch>(async () => new Response(null, { status: 202 }));
    const data = { component: "kpi-card", tier: "pro" } as const;
    await trackServerEvent(
      "registry_install",
      data,
      "https://x.dev/r/pro/kpi-card.json",
      {},
      fetcher,
    );
    expect(fetcher).not.toHaveBeenCalled();

    await trackServerEvent(
      "registry_install",
      data,
      "https://x.dev/r/pro/kpi-card.json",
      { NEXT_PUBLIC_ANALYTICS_DOMAIN: "x.dev" },
      fetcher,
    );
    const [url, init] = fetcher.mock.calls[0]!;
    expect(url).toBe("https://plausible.io/api/event");
    const headers = new Headers(init!.headers);
    expect(headers.get("user-agent")).toBe("framekit-server");
    expect(headers.has("x-forwarded-for")).toBe(false);
    expect(JSON.parse(String(init!.body))).toEqual({
      name: "registry_install",
      url: "https://x.dev/r/pro/kpi-card.json",
      domain: "x.dev",
      props: { component: "kpi-card", tier: "pro" },
    });
  });

  it("never fails the request", async () => {
    const fetcher = vi.fn<typeof fetch>(async () => {
      throw new Error("offline");
    });
    await expect(
      trackServerEvent(
        "registry_install",
        { component: "counter", tier: "free" },
        "u",
        { NEXT_PUBLIC_ANALYTICS_DOMAIN: "x.dev" },
        fetcher,
      ),
    ).resolves.toBeUndefined();
  });

  it("counts component items, not the index or shared base", () => {
    expect(freeInstallName("/r/counter.json")).toBe("counter");
    expect(freeInstallName("/r/registry.json")).toBeNull();
    expect(freeInstallName("/r/framekit-base.json")).toBeNull();
    expect(freeInstallName("/r/pro/kpi-card.json")).toBeNull();
  });
});
