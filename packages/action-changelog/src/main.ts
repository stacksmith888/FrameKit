// The action: render the release's changelog videos with @framekit/cli, then attach them to the
// release, upload them as an artifact, and write the job summary. All the logic lives in the
// CLI; this file wires it to GitHub. Dependencies are passed in (index.ts gives the real ones),
// so the flow is tested without GitHub (main.test.ts).
//
// Failure policy: a problem (the CLI failing, FrameKit unreachable, an upload refused) is a
// warning annotation and the job goes on, unless fail-on-error is true.
import os from "node:os";
import path from "node:path";
import { withVideoSection, type GitHubClient, type GitHubRelease } from "./github.js";

export type Core = {
  getInput(name: string): string;
  setOutput(name: string, value: string): void;
  setSecret(value: string): void;
  info(message: string): void;
  warning(message: string): void;
  setFailed(message: string): void;
  /** Appends HTML to the job summary. */
  summary(html: string): Promise<void>;
};

export type Deps = {
  core: Core;
  env: NodeJS.ProcessEnv;
  /** The @framekit/cli version this action runs. */
  cliVersion: string;
  /** Installs the CLI into `dir` (if not there yet); returns its bin script. */
  installCli(dir: string, version: string): Promise<string>;
  /** Runs the CLI's bin script; resolves to its exit code. */
  runCli(
    bin: string,
    args: string[],
    options: { cwd: string; env: NodeJS.ProcessEnv },
  ): Promise<number>;
  cache: {
    restore(paths: string[], key: string, restoreKeys: string[]): Promise<string | undefined>;
    save(paths: string[], key: string): Promise<void>;
  };
  artifact: { upload(name: string, files: string[], root: string): Promise<{ id?: number }> };
  github(token: string, repo: string): GitHubClient;
  readFile(file: string): Buffer;
  /** The event payload (GITHUB_EVENT_PATH), or {}. */
  event(): { release?: { tag_name?: string } };
};

type CliResult = {
  status: "rendered" | "skipped" | "failed";
  version?: string;
  releaseUrl?: string;
  props?: string;
  videos?: { size: string; video: string; poster: string }[];
  bundle?: { source: string; sha256?: string };
  reason?: string;
  error?: string;
  seconds?: number;
};

type Output = { size: string; path: string; url?: string };

const bool = (v: string, fallback: boolean) =>
  v.trim() === "" ? fallback : /^true$/i.test(v.trim());

const escape = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export async function run(d: Deps): Promise<void> {
  const { core, env } = d;
  const input = (name: string) => core.getInput(name).trim();
  const failOnError = bool(input("fail-on-error"), false);
  let failed = false;
  const problem = (message: string) => {
    if (failOnError) {
      failed = true;
      core.setFailed(message);
    } else core.warning(message);
  };

  const licenseKey = input("license-key");
  if (licenseKey) core.setSecret(licenseKey);
  const token = input("github-token");
  if (token) core.setSecret(token);
  const tag = input("tag") || d.event().release?.tag_name || "";
  const repo = env.GITHUB_REPOSITORY ?? "";
  core.setOutput("status", "failed");

  if (!licenseKey) return problem("license-key is empty: pass your FrameKit license key secret.");
  if (!tag) {
    return problem(
      "No release tag: run on `release: published`, or pass `tag` (e.g. from workflow_dispatch).",
    );
  }

  const cacheRoot = env.FRAMEKIT_CACHE_DIR || path.join(os.homedir(), ".cache", "framekit");
  const cachePrefix = `framekit-1-${process.platform}-${process.arch}-cli${d.cliVersion}-`;
  let restored: string | undefined;
  try {
    restored = await d.cache.restore([cacheRoot], `${cachePrefix}restore`, [cachePrefix]);
    core.info(restored ? `Restored the FrameKit cache (${restored}).` : "No FrameKit cache yet.");
  } catch (err) {
    core.warning(`Could not restore the FrameKit cache: ${(err as Error).message}`);
  }

  let bin: string;
  try {
    bin =
      env.FRAMEKIT_CLI ||
      (await d.installCli(path.join(cacheRoot, "cli", d.cliVersion), d.cliVersion));
  } catch (err) {
    return problem(`Could not install @framekit/cli ${d.cliVersion}: ${(err as Error).message}`);
  }

  const outDir = path.join(env.RUNNER_TEMP || os.tmpdir(), "framekit-out");
  const resultFile = path.join(outDir, "result.json");
  const sizes = input("sizes");
  const args = [
    "render",
    "changelog",
    "--release",
    tag,
    ...(repo ? ["--repo", repo] : []),
    "--out",
    outDir,
    "--config",
    input("config-path") || ".framekit.json",
    ...(sizes ? ["--sizes", sizes] : []),
    "--json",
    resultFile,
  ];
  const code = await d.runCli(bin, args, {
    cwd: env.GITHUB_WORKSPACE || process.cwd(),
    env: {
      ...env,
      FRAMEKIT_LICENSE_KEY: licenseKey,
      FRAMEKIT_CACHE_DIR: cacheRoot,
      ...(input("api-url") ? { FRAMEKIT_API_URL: input("api-url") } : {}),
      ...(token ? { GITHUB_TOKEN: token } : {}),
    },
  });

  let result: CliResult;
  try {
    result = JSON.parse(d.readFile(resultFile).toString("utf8")) as CliResult;
  } catch {
    result = { status: "failed", error: `@framekit/cli exited with code ${code}.` };
  }

  if (result.status !== "rendered" || code !== 0) {
    const skipped = result.status === "skipped" || code === 3;
    core.setOutput("status", skipped ? "skipped" : "failed");
    const why = result.reason ?? result.error ?? `@framekit/cli exited with code ${code}.`;
    await core.summary(
      `<h2>Release video for ${escape(tag)}: ${skipped ? "skipped" : "not made"}</h2><p>${escape(why)}</p>`,
    );
    return problem(
      skipped ? `The release video was skipped: ${why}` : `The release video was not made: ${why}`,
    );
  }

  // The cache now holds the CLI, the browser and the template: keep it if anything changed.
  const key = `${cachePrefix}${result.bundle?.sha256?.slice(0, 16) ?? "local"}`;
  if (key !== restored) {
    try {
      await d.cache.save([cacheRoot], key);
    } catch (err) {
      core.info(`FrameKit cache not saved: ${(err as Error).message}`);
    }
  }

  const videos: Output[] = (result.videos ?? []).map((v) => ({ size: v.size, path: v.video }));
  const posters: Output[] = (result.videos ?? []).map((v) => ({ size: v.size, path: v.poster }));
  let release: GitHubRelease | undefined;
  let releaseUrl = result.releaseUrl;

  if (bool(input("upload-to-release"), true) || bool(input("update-release-body"), false)) {
    try {
      const gh = d.github(token, repo);
      release = await gh.releaseByTag(tag);
      releaseUrl = release.html_url;
      if (bool(input("upload-to-release"), true)) {
        for (const list of [videos, posters]) {
          for (const item of list) {
            item.url = await gh.uploadAsset(
              release,
              path.basename(item.path),
              d.readFile(item.path),
              item.path.endsWith(".png") ? "image/png" : "video/mp4",
            );
          }
        }
        core.info(`Attached ${videos.length} video(s) and ${posters.length} poster(s) to ${tag}.`);
      }
      if (bool(input("update-release-body"), false)) {
        const main = videos.find((v) => v.size === "landscape") ?? videos[0];
        if (main?.url) {
          const poster = posters.find((p) => p.size === main.size)?.url;
          await gh.updateBody(
            release,
            withVideoSection(release.body, {
              video: main.url,
              ...(poster ? { poster } : {}),
              others: videos
                .filter((v) => v !== main && v.url)
                .map((v) => ({ size: v.size, url: v.url! })),
            }),
          );
          core.info("Added the video to the release notes.");
        } else {
          core.warning(
            "update-release-body needs upload-to-release: the video has no URL to link.",
          );
        }
      }
    } catch (err) {
      const status = (err as { status?: number }).status;
      problem(
        `Could not update the release: ${(err as Error).message}${
          status === 403 || status === 404
            ? " (give the workflow `permissions: contents: write`)"
            : ""
        }`,
      );
    }
  }

  let artifactId: number | undefined;
  if (bool(input("upload-artifact"), true)) {
    try {
      const files = [...videos, ...posters].map((f) => f.path);
      if (result.props) files.push(result.props);
      const { id } = await d.artifact.upload(
        `framekit-${tag.replace(/[^\w.-]+/g, "-")}`,
        files,
        outDir,
      );
      artifactId = id;
      if (id !== undefined) core.setOutput("artifact-id", String(id));
    } catch (err) {
      problem(`Could not upload the artifact: ${(err as Error).message}`);
    }
  }

  core.setOutput("videos", JSON.stringify(videos));
  core.setOutput("posters", JSON.stringify(posters));
  if (result.props) core.setOutput("props-path", result.props);
  if (releaseUrl) core.setOutput("release-url", releaseUrl);
  if (!failed) core.setOutput("status", "rendered");

  const rows = videos
    .map((v) => {
      const poster = posters.find((p) => p.size === v.size);
      const img = poster?.url
        ? `<a href="${escape(v.url ?? poster.url)}"><img src="${escape(poster.url)}" alt="${escape(v.size)} poster" width="320"></a>`
        : escape(path.basename(poster?.path ?? ""));
      const link = v.url
        ? `<a href="${escape(v.url)}">${escape(path.basename(v.path))}</a>`
        : escape(path.basename(v.path));
      return `<tr><td>${escape(v.size)}</td><td>${link}</td><td>${img}</td></tr>`;
    })
    .join("");
  await core.summary(
    `<h2>Release video for ${escape(tag)}</h2>` +
      `<table><tr><th>Size</th><th>Video</th><th>Poster</th></tr>${rows}</table>` +
      `<p>Rendered in ${result.seconds ?? "?"} s${
        artifactId !== undefined ? ". The files are also in the workflow artifact" : ""
      }.</p>`,
  );
}
