import { describe, expect, it } from "vitest";
import { fetchRelease, parseRepo, ReleaseError } from "./release.js";

const reply =
  (status: number, body: unknown, headers: Record<string, string> = {}) =>
  async (url: string | URL | Request, init?: RequestInit) => {
    reply.calls.push({ url: String(url), init });
    return new Response(JSON.stringify(body), { status, headers });
  };
reply.calls = [] as { url: string; init?: RequestInit }[];

describe("parseRepo", () => {
  it.each([
    ["acme/app", "acme/app"],
    ["https://github.com/acme/app", "acme/app"],
    ["https://github.com/acme/app.git", "acme/app"],
    ["github.com/acme/app/releases/tag/v1", "acme/app"],
    ["git@github.com:acme/app.git", "acme/app"],
    ["https://gitlab.com/acme/app", undefined],
    ["acme", undefined],
    ["acme/app name", undefined],
  ])("%s → %s", (input, repo) => expect(parseRepo(input)).toBe(repo));
});

describe("fetchRelease", () => {
  it("reads a release by tag, with the token", async () => {
    reply.calls = [];
    const r = await fetchRelease({
      repo: "acme/app",
      tag: "v2.4.0",
      token: "t0ken",
      fetch: reply(200, {
        tag_name: "v2.4.0",
        name: "Big one",
        body: "- a",
        published_at: "2026-11-30T10:00:00Z",
        html_url: "https://github.com/acme/app/releases/tag/v2.4.0",
      }),
    });
    expect(r).toEqual({
      tag: "v2.4.0",
      name: "Big one",
      body: "- a",
      publishedAt: "2026-11-30T10:00:00Z",
      url: "https://github.com/acme/app/releases/tag/v2.4.0",
    });
    expect(reply.calls[0]!.url).toBe("https://api.github.com/repos/acme/app/releases/tags/v2.4.0");
    expect((reply.calls[0]!.init!.headers as Record<string, string>).Authorization).toBe(
      "Bearer t0ken",
    );
  });

  it("reads the latest release, and handles null fields", async () => {
    reply.calls = [];
    const r = await fetchRelease({
      repo: "acme/app",
      tag: "latest",
      fetch: reply(200, {
        tag_name: "v1",
        name: null,
        body: null,
        published_at: null,
        html_url: "u",
      }),
    });
    expect(r).toEqual({ tag: "v1", name: "", body: "", url: "u" });
    expect(reply.calls[0]!.url).toMatch(/\/releases\/latest$/);
    expect((reply.calls[0]!.init!.headers as Record<string, string>).Authorization).toBeUndefined();
  });

  it("explains a repository without releases", async () => {
    await expect(
      fetchRelease({ repo: "acme/app", tag: "latest", fetch: reply(404, {}) }),
    ).rejects.toMatchObject({
      code: "no_releases",
      message: /no published releases, or is private/,
    });
    await expect(
      fetchRelease({ repo: "acme/app", tag: "v9", fetch: reply(404, {}) }),
    ).rejects.toMatchObject({ code: "not_found" });
  });

  it("explains the rate limit and when it resets", async () => {
    const err = await fetchRelease({
      repo: "acme/app",
      tag: "latest",
      fetch: reply(403, {}, { "x-ratelimit-remaining": "0", "x-ratelimit-reset": "1796032800" }),
    }).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ReleaseError);
    expect(err).toMatchObject({ code: "rate_limited", resetAt: new Date(1796032800 * 1000) });
    expect((err as Error).message).toMatch(/resets at \d\d:\d\d UTC.*GITHUB_TOKEN/);
  });

  it("refuses a malformed repository before any request", async () => {
    reply.calls = [];
    await expect(
      fetchRelease({ repo: "../../x", tag: "v1", fetch: reply(200, {}) }),
    ).rejects.toThrow(/Not a repository/);
    expect(reply.calls).toHaveLength(0);
  });
});
