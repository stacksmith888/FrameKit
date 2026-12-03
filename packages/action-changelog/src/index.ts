// Entry point: the real dependencies for main.ts (Actions toolkit, npm, Node).
import { spawn, execFile } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import { DefaultArtifactClient } from "@actions/artifact";
import * as cache from "@actions/cache";
import * as core from "@actions/core";
import { githubClient } from "./github.js";
import { run } from "./main.js";

/** Set at build time from packages/cli/package.json (see scripts/build.mjs). */
declare const __CLI_VERSION__: string;

const binOf = (dir: string) => path.join(dir, "node_modules", "@framekit", "cli", "dist", "bin.js");

await run({
  core: {
    getInput: (name) => core.getInput(name),
    setOutput: (name, value) => core.setOutput(name, value),
    setSecret: (value) => core.setSecret(value),
    info: (m) => core.info(m),
    warning: (m) => core.warning(m),
    setFailed: (m) => core.setFailed(m),
    summary: async (html) => {
      await core.summary.addRaw(html, true).write();
    },
  },
  env: process.env,
  cliVersion: __CLI_VERSION__,
  async installCli(dir, version) {
    const bin = binOf(dir);
    if (existsSync(bin)) return bin;
    core.info(`Installing @framekit/cli ${version}…`);
    await promisify(execFile)(
      "npm",
      [
        "install",
        "--prefix",
        dir,
        "--no-save",
        "--no-audit",
        "--no-fund",
        "--loglevel=error",
        `@framekit/cli@${version}`,
      ],
      { shell: process.platform === "win32" },
    );
    return bin;
  },
  runCli: (bin, args, { cwd, env }) =>
    new Promise((resolve, reject) => {
      const child = spawn(process.execPath, [bin, ...args], { cwd, env, stdio: "inherit" });
      child.on("error", reject);
      child.on("close", (code) => resolve(code ?? 1));
    }),
  cache: {
    restore: (paths, key, restoreKeys) => cache.restoreCache(paths, key, restoreKeys),
    save: async (paths, key) => {
      await cache.saveCache(paths, key);
    },
  },
  artifact: {
    upload: (name, files, root) => new DefaultArtifactClient().uploadArtifact(name, files, root),
  },
  github: (token, repo) =>
    githubClient({
      token,
      repo,
      ...(process.env.GITHUB_API_URL ? { apiUrl: process.env.GITHUB_API_URL } : {}),
    }),
  readFile: (file) => readFileSync(file),
  event: () => {
    const file = process.env.GITHUB_EVENT_PATH;
    try {
      return file
        ? (JSON.parse(readFileSync(file, "utf8")) as { release?: { tag_name?: string } })
        : {};
    } catch {
      return {};
    }
  },
});
