import { describe, expect, it, vi } from "vitest";
import { githubClient, withVideoSection, type GitHubRelease } from "./github.js";
import { run, type Deps } from "./main.js";

const RELEASE: GitHubRelease = {
  id: 7,
  html_url: "https://github.com/acme/app/releases/tag/v1.2.0",
  upload_url: "https://uploads.github.com/repos/acme/app/releases/7/assets{?name,label}",
  body: "## Changes\n- Faster",
  assets: [],
};

const RENDERED = {
  status: "rendered",
  props: "/tmp/out/props.json",
  videos: ["landscape", "square"].map((size) => ({
    size,
    video: `/tmp/out/changelog-${size}.mp4`,
    poster: `/tmp/out/changelog-${size}.png`,
  })),
  bundle: { source: "download", sha256: "ab".repeat(32) },
  seconds: 80,
};

function setup(inputs: Record<string, string> = {}, result: object | null = RENDERED, code = 0) {
  const outputs: Record<string, string> = {};
  const warnings: string[] = [];
  const failures: string[] = [];
  const summaries: string[] = [];
  const secrets: string[] = [];
  const gh = {
    releaseByTag: vi.fn(async () => RELEASE),
    uploadAsset: vi.fn(
      async (_r: GitHubRelease, name: string, _d?: Buffer, _t?: string) =>
        `https://github.com/acme/app/releases/download/v1.2.0/${name}`,
    ),
    updateBody: vi.fn(async () => RELEASE),
  };
  const deps = {
    core: {
      getInput: (name: string) =>
        ({ "license-key": "fk_live_secret", "github-token": "ghs_token", ...inputs })[name] ?? "",
      setOutput: (n: string, v: string) => void (outputs[n] = v),
      setSecret: (v: string) => void secrets.push(v),
      info: () => {},
      warning: (m: string) => void warnings.push(m),
      setFailed: (m: string) => void failures.push(m),
      summary: async (html: string) => void summaries.push(html),
    },
    env: { GITHUB_REPOSITORY: "acme/app", RUNNER_TEMP: "/tmp", FRAMEKIT_CACHE_DIR: "/cache" },
    cliVersion: "0.1.0",
    installCli: vi.fn(async () => "/cache/cli/0.1.0/bin.js"),
    runCli: vi.fn(async () => code),
    cache: { restore: vi.fn(async () => undefined), save: vi.fn(async () => {}) },
    artifact: { upload: vi.fn(async () => ({ id: 42 })) },
    github: vi.fn(() => gh as never),
    readFile: (file: string) => {
      if (file.endsWith("result.json")) {
        if (!result) throw new Error("ENOENT");
        return Buffer.from(JSON.stringify(result));
      }
      return Buffer.from("data");
    },
    event: (): { release?: { tag_name?: string } } => ({ release: { tag_name: "v1.2.0" } }),
  } satisfies Deps;
  return { deps, outputs, warnings, failures, summaries, secrets, gh };
}

describe("run", () => {
  it("renders, uploads to the release and the artifact, and writes outputs and the summary", async () => {
    const t = setup();
    await run(t.deps);

    expect(t.secrets).toEqual(["fk_live_secret", "ghs_token"]);
    const [, args, opts] = t.deps.runCli.mock.calls[0] as unknown as [
      string,
      string[],
      { env: Record<string, string> },
    ];
    expect(args.slice(0, 6)).toEqual([
      "render",
      "changelog",
      "--release",
      "v1.2.0",
      "--repo",
      "acme/app",
    ]);
    expect(args).toContain("--json");
    expect(opts.env.FRAMEKIT_LICENSE_KEY).toBe("fk_live_secret");
    expect(opts.env.GITHUB_TOKEN).toBe("ghs_token");
    expect(opts.env.FRAMEKIT_API_URL).toBeUndefined();

    expect(t.gh.uploadAsset).toHaveBeenCalledTimes(4);
    expect(t.gh.uploadAsset.mock.calls.map((c) => c[3])).toEqual([
      "video/mp4",
      "video/mp4",
      "image/png",
      "image/png",
    ]);
    expect(t.gh.updateBody).not.toHaveBeenCalled();
    expect(t.deps.artifact.upload).toHaveBeenCalledWith(
      "framekit-v1.2.0",
      expect.arrayContaining(["/tmp/out/props.json", "/tmp/out/changelog-square.png"]),
      expect.stringContaining("framekit-out"),
    );
    expect(t.deps.cache.save).toHaveBeenCalledWith(
      ["/cache"],
      expect.stringMatching(/-abababababababab$/),
    );

    expect(t.outputs.status).toBe("rendered");
    expect(t.outputs["artifact-id"]).toBe("42");
    expect(t.outputs["release-url"]).toBe(RELEASE.html_url);
    expect(JSON.parse(t.outputs.videos!)[0]).toEqual({
      size: "landscape",
      path: "/tmp/out/changelog-landscape.mp4",
      url: "https://github.com/acme/app/releases/download/v1.2.0/changelog-landscape.mp4",
    });
    expect(t.summaries[0]).toContain(
      '<img src="https://github.com/acme/app/releases/download/v1.2.0/changelog-landscape.png"',
    );
    expect(t.warnings).toEqual([]);
    // The key is never in the summary.
    expect(t.summaries.join("")).not.toContain("fk_live_secret");
  });

  it("uses the tag input and api-url, and updates the release body when asked", async () => {
    const t = setup({
      tag: "v1.1.0",
      "api-url": "https://api.example.test",
      "update-release-body": "true",
    });
    await run(t.deps);
    const [, args, opts] = t.deps.runCli.mock.calls[0] as unknown as [
      string,
      string[],
      { env: Record<string, string> },
    ];
    expect(args[3]).toBe("v1.1.0");
    expect(opts.env.FRAMEKIT_API_URL).toBe("https://api.example.test");
    expect(t.gh.updateBody).toHaveBeenCalledOnce();
    const body = (t.gh.updateBody.mock.calls[0] as unknown as [GitHubRelease, string])[1];
    expect(body).toContain("changelog-landscape.png");
    expect(body).toContain("[square](");
  });

  it("does not touch the release when uploads are off", async () => {
    const t = setup({ "upload-to-release": "false", "upload-artifact": "false" });
    await run(t.deps);
    expect(t.deps.github).not.toHaveBeenCalled();
    expect(t.deps.artifact.upload).not.toHaveBeenCalled();
    expect(t.outputs.status).toBe("rendered");
    expect(t.summaries[0]).not.toContain("workflow artifact");
  });

  it("turns a skip into a warning, and keeps the job green", async () => {
    const t = setup(
      {},
      { status: "skipped", reason: "FrameKit is unreachable and nothing is cached." },
      3,
    );
    await run(t.deps);
    expect(t.outputs.status).toBe("skipped");
    expect(t.warnings[0]).toMatch(/skipped: FrameKit is unreachable/);
    expect(t.failures).toEqual([]);
    expect(t.deps.cache.save).not.toHaveBeenCalled();
  });

  it("fails the job only with fail-on-error", async () => {
    const quiet = setup({}, null, 1);
    await run(quiet.deps);
    expect(quiet.outputs.status).toBe("failed");
    expect(quiet.failures).toEqual([]);
    expect(quiet.warnings[0]).toMatch(/exited with code 1/);

    const strict = setup(
      { "fail-on-error": "true" },
      { status: "failed", error: "Release v9 not found." },
      1,
    );
    await run(strict.deps);
    expect(strict.failures).toEqual(["The release video was not made: Release v9 not found."]);
  });

  it("reports a missing license key or tag without running the CLI", async () => {
    const noKey = setup({ "license-key": "" });
    await run(noKey.deps);
    expect(noKey.warnings[0]).toMatch(/license-key is empty/);
    const noTag = setup();
    noTag.deps.event = () => ({});
    await run(noTag.deps);
    expect(noTag.warnings[0]).toMatch(/No release tag/);
    expect(noKey.deps.runCli).not.toHaveBeenCalled();
    expect(noTag.deps.runCli).not.toHaveBeenCalled();
  });

  it("hints at permissions when the release upload is refused", async () => {
    const t = setup();
    t.gh.uploadAsset.mockRejectedValueOnce(
      Object.assign(new Error("GitHub answered 403"), { status: 403 }),
    );
    await run(t.deps);
    expect(t.warnings[0]).toMatch(/contents: write/);
    // The artifact is still uploaded.
    expect(t.deps.artifact.upload).toHaveBeenCalled();
  });
});

describe("githubClient", () => {
  it("replaces an asset of the same name and uploads to the templated upload URL", async () => {
    const calls: { method: string; url: string }[] = [];
    const fetch = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
      calls.push({ method: init?.method ?? "GET", url: String(url) });
      if (init?.method === "DELETE") return new Response(null, { status: 204 });
      return Response.json({ browser_download_url: "https://dl/x.mp4" }, { status: 201 });
    });
    const gh = githubClient({
      token: "t",
      repo: "acme/app",
      fetch: fetch as typeof globalThis.fetch,
    });
    const url = await gh.uploadAsset(
      { ...RELEASE, assets: [{ id: 3, name: "x.mp4", browser_download_url: "" }] },
      "x.mp4",
      Buffer.from("v"),
      "video/mp4",
    );
    expect(url).toBe("https://dl/x.mp4");
    expect(calls).toEqual([
      { method: "DELETE", url: "https://api.github.com/repos/acme/app/releases/assets/3" },
      {
        method: "POST",
        url: "https://uploads.github.com/repos/acme/app/releases/7/assets?name=x.mp4",
      },
    ]);
  });

  it("puts GitHub's message in the error, with the status", async () => {
    const fetch = async () => Response.json({ message: "Not Found" }, { status: 404 });
    const gh = githubClient({
      token: "t",
      repo: "acme/app",
      fetch: fetch as typeof globalThis.fetch,
    });
    await expect(gh.releaseByTag("v0")).rejects.toMatchObject({
      status: 404,
      message: "GitHub answered 404 to GET /repos/acme/app/releases/tags/v0: Not Found",
    });
  });
});

describe("withVideoSection", () => {
  const video = { video: "https://dl/l.mp4", poster: "https://dl/l.png", others: [] };
  it("appends the section once and replaces it on the next run", () => {
    const once = withVideoSection("Notes", video);
    expect(once).toBe(
      "Notes\n\n<!-- framekit:video -->\n[![Watch the release video](https://dl/l.png)](https://dl/l.mp4)\n<!-- /framekit:video -->\n",
    );
    const twice = withVideoSection(once, { ...video, video: "https://dl/l2.mp4" });
    expect(twice.match(/framekit:video -->/g)).toHaveLength(2);
    expect(twice).toContain("(https://dl/l2.mp4)");
    expect(twice).not.toContain("(https://dl/l.mp4)");
  });
  it("handles an empty body", () => {
    expect(withVideoSection(null, { video: "u", others: [] })).toMatch(
      /^<!-- framekit:video -->\n\[Watch/,
    );
  });
});
