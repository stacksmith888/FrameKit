import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { main } from "./cli.js";
import { changelogPropsSchema } from "./changelog/template-schema.js";
import type { Logger } from "./log.js";

let root: string;
let out: string[];
let errors: string[];
const log: Logger = {
  info: (m) => out.push(m),
  warn: (m) => errors.push(m),
  error: (m) => errors.push(m),
  progress: () => {},
};

beforeEach(() => {
  root = mkdtempSync(path.join(os.tmpdir(), "framekit-cli-"));
  out = [];
  errors = [];
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

const fixture = path.resolve(import.meta.dirname, "../test/fixtures/github-generated.md");
const run = (...args: string[]) => main(args, { log, env: {}, cwd: root });

describe("framekit CLI", () => {
  it("writes props.json from a notes file, with brand overrides", async () => {
    writeFileSync(path.join(root, ".framekit.json"), JSON.stringify({ productName: "Acme" }));
    const code = await run(
      "render",
      "changelog",
      "--release",
      "v2.4.0",
      "--notes-file",
      fixture,
      "--date",
      "2026-11-30",
      "--repo",
      "acme/app",
      "--theme",
      "midnight",
      "--props-only",
      "--json",
      "out/result.json",
    );
    expect(errors).toEqual([]);
    expect(code).toBe(0);
    const props = changelogPropsSchema.parse(
      JSON.parse(readFileSync(path.join(root, "framekit-out", "props.json"), "utf8")),
    );
    expect(props).toMatchObject({
      theme: "midnight",
      version: "2.4.0",
      date: "November 30, 2026",
      product: { name: "Acme", url: "github.com/acme/app/releases/tag/v2.4.0" },
    });
    expect(JSON.parse(readFileSync(path.join(root, "out", "result.json"), "utf8"))).toMatchObject({
      status: "rendered",
      version: "2.4.0",
      tag: "v2.4.0",
      releaseUrl: "https://github.com/acme/app/releases/tag/v2.4.0",
      props: path.join(root, "framekit-out", "props.json"),
      videos: [],
    });
  });

  it("asks for the license key before downloading the template", async () => {
    const code = await run("render", "changelog", "--release", "v2.4.0", "--notes-file", fixture);
    expect(code).toBe(1);
    expect(errors.join("\n")).toMatch(/FRAMEKIT_LICENSE_KEY is not set/);
  });

  it("skips with exit code 3 and a warning when FrameKit is down", async () => {
    const env = {
      FRAMEKIT_LICENSE_KEY: `fk_live_${"a".repeat(42)}`,
      FRAMEKIT_API_URL: "https://framekit.test",
      FRAMEKIT_CACHE_DIR: path.join(root, "cache"),
    };
    let calls = 0;
    const code = await main(
      ["render", "changelog", "--release", "v2.4.0", "--notes-file", fixture, "--json", "r.json"],
      {
        log,
        env,
        cwd: root,
        sleep: async () => {},
        fetch: async () => {
          calls++;
          throw new TypeError("fetch failed");
        },
      },
    );
    expect(code).toBe(3);
    expect(calls).toBe(4);
    expect(errors.join("\n")).toMatch(/^Skipped: FrameKit could not be reached/);
    expect(JSON.parse(readFileSync(path.join(root, "r.json"), "utf8"))).toMatchObject({
      status: "skipped",
      reason: expect.stringMatching(/could not be reached/),
    });
    // The props are still written, for the record.
    expect(readFileSync(path.join(root, "framekit-out", "props.json"), "utf8")).toContain("2.4.0");
  });

  it("reports usage errors with exit code 2", async () => {
    expect(await run("render", "changelog")).toBe(2);
    expect(errors.join("\n")).toMatch(/--release <tag> is required/);
    expect(await run("render", "changelog", "--release", "v1", "--nope")).toBe(2);
    expect(await run("launch")).toBe(2);
  });

  it("reports config errors clearly", async () => {
    const code = await run(
      "render",
      "changelog",
      "--release",
      "v2.4.0",
      "--notes-file",
      fixture,
      "--accent",
      "red",
      "--props-only",
    );
    expect(code).toBe(1);
    expect(errors.join("\n")).toMatch(/hex color/);
  });

  it("prints help and the version", async () => {
    expect(await run("--help")).toBe(0);
    expect(out.join("\n")).toMatch(/framekit render changelog --release <tag>/);
    out = [];
    expect(await run("--version")).toBe(0);
    expect(out[0]).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
