import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { exampleIdOf, fetchLatestRelease, parseRepoInput, TryError, WORKFLOW_YAML } from "./try";

const release = (o: Record<string, unknown>) => ({
  tag_name: "v1.0.0",
  name: "v1.0.0",
  body: "- feat: a thing",
  html_url: "https://github.com/o/r/releases/tag/v1.0.0",
  published_at: "2026-11-01T00:00:00Z",
  draft: false,
  prerelease: false,
  ...o,
});
const answer = (body: unknown, init?: ResponseInit) =>
  (async () => Response.json(body, init)) as unknown as typeof fetch;

describe("parseRepoInput", () => {
  it.each([
    ["remotion-dev/remotion", "remotion-dev/remotion"],
    [" https://github.com/vercel/next.js ", "vercel/next.js"],
    ["github.com/vercel/next.js/releases/tag/v16?x=1", "vercel/next.js"],
    ["git@github.com:o/r.git", undefined],
    ["https://github.com/o/r.git", "o/r"],
    ["just-a-name", undefined],
    ["o/..", undefined],
    ["-bad/r", undefined],
  ])("%s → %s", (input, repo) => {
    expect(parseRepoInput(input)).toBe(repo);
  });

  it("names only the examples", () => {
    expect(exampleIdOf("Remotion-Dev/Remotion")).toBe("remotion");
    expect(exampleIdOf("someone/private-thing")).toBe("custom");
  });
});

describe("fetchLatestRelease", () => {
  it("takes the newest published, non-pre-release release", async () => {
    const r = await fetchLatestRelease(
      "o/r",
      answer([
        release({ tag_name: "v2.0.0-rc.1", prerelease: true }),
        release({ tag_name: "v1.9.0", draft: true }),
        release({ tag_name: "v1.8.0" }),
      ]),
    );
    expect(r).toMatchObject({ tag: "v1.8.0", body: "- feat: a thing" });
  });

  it("falls back to a pre-release when that is all there is", async () => {
    const r = await fetchLatestRelease(
      "o/r",
      answer([release({ tag_name: "v0.1.0-beta", prerelease: true })]),
    );
    expect(r.tag).toBe("v0.1.0-beta");
  });

  it.each([
    ["no_releases", answer([]), /no releases yet/],
    [
      "not_found",
      answer({ message: "Not Found" }, { status: 404 }),
      /not found on GitHub, or it is private/,
    ],
    [
      "rate_limited",
      answer(
        { message: "API rate limit exceeded" },
        {
          status: 403,
          headers: { "x-ratelimit-remaining": "0", "x-ratelimit-reset": "1700000600" },
        },
      ),
      /Try again in 10 minutes/,
    ],
    [
      "network",
      (async () => Promise.reject(new TypeError("Failed to fetch"))) as unknown as typeof fetch,
      /could not be reached/,
    ],
    ["network", answer({}, { status: 502 }), /502/],
  ] as const)("reports %s", async (reason, doFetch, message) => {
    const err = await fetchLatestRelease("o/r", doFetch, 1_700_000_000_000).catch(
      (e: unknown) => e,
    );
    expect(err).toBeInstanceOf(TryError);
    expect(err).toMatchObject({ reason });
    expect((err as Error).message).toMatch(message);
  });
});

describe("WORKFLOW_YAML", () => {
  it("is the GitHub Action's example workflow", () => {
    const example = readFileSync(
      new URL("../../../../packages/action-changelog/examples/release-video.yml", import.meta.url),
      "utf8",
    );
    expect(example.replace(/^#.*\n/, "")).toBe(WORKFLOW_YAML);
  });
});
