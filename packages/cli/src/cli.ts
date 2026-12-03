// Command-line entry: parses arguments and runs a command. Returns the exit code.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { renderChangelog } from "./commands/changelog.js";
import { renderStats } from "./commands/stats.js";
import { renderYear } from "./commands/year.js";
import { SOURCES, type SourceName } from "./stats/types.js";
import { THEMES, type ThemeName } from "./changelog/template-schema.js";
import { SIZES, type BrandConfigInput, type SizeName } from "./config/schema.js";
import { doctor } from "./doctor.js";
import { createLogger, type Logger } from "./log.js";

const HELP = `FrameKit Automation: release notes and metrics into on-brand videos.

Usage:
  framekit render changelog --release <tag> [--repo owner/name] [--notes-file path] [--out dir]
  framekit render stats [--month YYYY-MM] [--sources github,stripe,plausible] [--out dir]
  framekit render year [--year YYYY] [--sources github,stripe,plausible] [--out dir]
  framekit doctor [--fix]

render changelog
  --release <tag>        Release tag (e.g. v2.4.0), or "latest"
  --repo <owner/name>    Repository (default: $GITHUB_REPOSITORY)
  --notes-file <path>    Read the notes from a file instead of GitHub (Markdown,
                         a whole CHANGELOG.md works)
  --date <YYYY-MM-DD>    Release date for --notes-file (default: from the notes, else today)
  --out <dir>            Output folder (default: framekit-out)
  --bundle <dir>         Use this template bundle folder instead of the one shipped
                         with the CLI (default: $FRAMEKIT_BUNDLE_DIR)
  --props-only           Write props.json only, no video
  --concurrency <n>      Frames rendered in parallel (default: CPU count, at most 8)
  --preview-seconds <n>  Render only the first n seconds of each video (quick checks)
  --json <path>          Also write the result as JSON (for scripts and the GitHub Action)

render stats
  --month <YYYY-MM>      The month (UTC; default: last month)
  --sources <list>       Comma-separated: ${SOURCES.join(",")} (default: every one set up)
  --repo <owner/name>    GitHub repository (default: $GITHUB_REPOSITORY)
  Sources: GitHub (public numbers; GITHUB_TOKEN for new contributors), Stripe
  (STRIPE_RESTRICTED_KEY), Plausible (PLAUSIBLE_API_KEY and PLAUSIBLE_SITE_ID).
  --out, --bundle, --props-only, --concurrency, --preview-seconds and --json as above.

render year
  --year <YYYY>          The year (UTC; default: this year so far, or last year in January)
  --sources, --repo      As for render stats, over twelve months; GitHub also gives
                         commits per day for the calendar heatmap.
  --out, --bundle, --props-only, --concurrency, --preview-seconds and --json as above.

Brand (override .framekit.json):
  --config <path>        Config file (default: .framekit.json)
  --theme <name>         ${THEMES.join(" | ")}
  --accent <#rrggbb>     Brand color
  --product-name <text>  Product name
  --logo <path>          Logo file, relative to the repository root
  --sizes <list>         Comma-separated: ${SIZES.join(",")}
  --fps <n>              Frames per second (24 to 60)
  --max-items <n>        Changes listed before "+ N more" (2 to 6)

doctor
  Checks Node.js, the browser, the templates, the brand config and the tokens,
  and says how to fix what is missing.
  --fix                  Download the browser if it is missing

Exit codes: 0 done, 1 failed, 2 usage error.

Environment: FRAMEKIT_BUNDLE_DIR, FRAMEKIT_CACHE_DIR, GITHUB_TOKEN, STRIPE_RESTRICTED_KEY, PLAUSIBLE_API_KEY,
PLAUSIBLE_SITE_ID, PLAUSIBLE_BASE_URL. See the README.
`;

function version(): string {
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as {
    version: string;
  };
  return pkg.version;
}

const num = (v: string | undefined, flag: string): number | undefined => {
  if (v === undefined) return undefined;
  const n = Number(v);
  if (!Number.isFinite(n)) throw new UsageError(`${flag} must be a number.`);
  return n;
};

class UsageError extends Error {}

function yearArg(text: string): number {
  if (!/^\d{4}$/.test(text.trim()))
    throw new UsageError(`--year must look like 2026 (got "${text}").`);
  return Number(text);
}

function brandOverrides(
  v: Record<string, string | boolean | undefined>,
): Partial<BrandConfigInput> {
  const s = (k: string) => (typeof v[k] === "string" ? (v[k] as string) : undefined);
  const sizes = s("sizes")
    ?.split(",")
    .map((x) => x.trim())
    .filter(Boolean) as SizeName[] | undefined;
  return {
    ...(s("theme") ? { theme: s("theme") as ThemeName } : {}),
    ...(s("accent") ? { accentColor: s("accent") } : {}),
    ...(s("product-name") ? { productName: s("product-name") } : {}),
    ...(s("logo") ? { logo: s("logo") } : {}),
    ...(sizes ? { sizes } : {}),
    ...(s("fps") ? { fps: num(s("fps"), "--fps") } : {}),
    ...(s("max-items") ? { maxItems: num(s("max-items"), "--max-items") } : {}),
  };
}

export async function main(
  argv: string[],
  {
    log = createLogger(),
    env = process.env,
    cwd = process.cwd(),
    fetch: doFetch,
    sleep,
  }: {
    log?: Logger;
    env?: NodeJS.ProcessEnv;
    cwd?: string;
    /** Tests: network and waits between retries. */
    fetch?: typeof fetch;
    sleep?: (ms: number) => Promise<void>;
  } = {},
): Promise<number> {
  let jsonFile: string | undefined;
  const report = (result: Record<string, unknown>) => {
    if (!jsonFile) return;
    mkdirSync(path.dirname(jsonFile), { recursive: true });
    writeFileSync(jsonFile, `${JSON.stringify(result, null, 2)}\n`);
  };
  try {
    const { values, positionals } = parseArgs({
      args: argv,
      allowPositionals: true,
      strict: true,
      options: {
        help: { type: "boolean", short: "h" },
        version: { type: "boolean", short: "v" },
        release: { type: "string" },
        repo: { type: "string" },
        "notes-file": { type: "string" },
        date: { type: "string" },
        out: { type: "string" },
        bundle: { type: "string" },
        "props-only": { type: "boolean" },
        concurrency: { type: "string" },
        config: { type: "string" },
        theme: { type: "string" },
        accent: { type: "string" },
        "product-name": { type: "string" },
        logo: { type: "string" },
        sizes: { type: "string" },
        fps: { type: "string" },
        "max-items": { type: "string" },
        fix: { type: "boolean" },
        json: { type: "string" },
        "preview-seconds": { type: "string" },
        month: { type: "string" },
        year: { type: "string" },
        sources: { type: "string" },
      },
    });
    if (values.json) jsonFile = path.resolve(cwd, values.json);
    if (values.version) {
      log.info(version());
      return 0;
    }
    const [command, target] = positionals;
    if (values.help || !command) {
      log.info(HELP);
      return values.help ? 0 : 2;
    }
    const bundleDir = values.bundle || env.FRAMEKIT_BUNDLE_DIR || undefined;

    if (command === "doctor") {
      const { ok } = await doctor({
        root: cwd,
        log,
        env,
        fix: Boolean(values.fix),
        ...(values.config ? { configPath: values.config } : {}),
        ...(bundleDir ? { bundleDir: path.resolve(cwd, bundleDir) } : {}),
      });
      return ok ? 0 : 1;
    }

    if (command === "render" && target === "changelog") {
      if (!values.release) throw new UsageError("--release <tag> is required.");
      const outDir = path.resolve(cwd, values.out || "framekit-out");
      const result = await renderChangelog({
        root: cwd,
        release: values.release,
        outDir,
        log,
        env,
        propsOnly: Boolean(values["props-only"]),
        ...(doFetch ? { fetch: doFetch } : {}),
        overrides: brandOverrides(values),
        ...(values.repo ? { repo: values.repo } : {}),
        ...(values["notes-file"] ? { notesFile: values["notes-file"] } : {}),
        ...(values.date ? { date: values.date } : {}),
        ...(values.config ? { configPath: values.config } : {}),
        ...(bundleDir ? { bundleDir: path.resolve(cwd, bundleDir) } : {}),
        ...(values.concurrency ? { concurrency: num(values.concurrency, "--concurrency") } : {}),
        ...(values["preview-seconds"]
          ? { previewSeconds: num(values["preview-seconds"], "--preview-seconds") }
          : {}),
      });
      report({
        status: "rendered",
        command: "render changelog",
        version: result.parsed.version,
        tag: values.release,
        ...(result.releaseUrl ? { releaseUrl: result.releaseUrl } : {}),
        props: result.propsFile,
        ...(result.squarePropsFile ? { squareProps: result.squarePropsFile } : {}),
        videos: result.rendered.map((r) => ({
          size: r.size,
          video: r.video,
          poster: r.poster,
          seconds: Number(r.seconds.toFixed(1)),
        })),
        ...(result.bundle
          ? {
              bundle: {
                source: result.bundle.source,
                ...(result.bundle.id ? { id: result.bundle.id } : {}),
              },
            }
          : {}),
        seconds: Number(result.seconds.toFixed(1)),
      });
      log.info(`\nWrote ${path.relative(cwd, result.propsFile) || result.propsFile}`);
      for (const r of result.rendered) {
        log.info(`      ${path.relative(cwd, r.video)}`);
        log.info(`      ${path.relative(cwd, r.poster)}`);
      }
      log.info(`Done in ${result.seconds.toFixed(1)} s.`);
      return 0;
    }

    if (command === "render" && target === "stats") {
      const sources = values.sources
        ?.split(",")
        .map((x) => x.trim())
        .filter(Boolean);
      const unknown = sources?.filter((x) => !(SOURCES as readonly string[]).includes(x));
      if (unknown?.length) {
        throw new UsageError(
          `Unknown source(s): ${unknown.join(", ")}. Use ${SOURCES.join(", ")}.`,
        );
      }
      const result = await renderStats({
        root: cwd,
        outDir: path.resolve(cwd, values.out || "framekit-out"),
        log,
        env,
        propsOnly: Boolean(values["props-only"]),
        overrides: brandOverrides(values),
        ...(doFetch ? { fetch: doFetch } : {}),
        ...(sleep ? { sleep } : {}),
        ...(values.month ? { month: values.month } : {}),
        ...(sources ? { sources: sources as SourceName[] } : {}),
        ...(values.repo ? { repo: values.repo } : {}),
        ...(values.config ? { configPath: values.config } : {}),
        ...(bundleDir ? { bundleDir: path.resolve(cwd, bundleDir) } : {}),
        ...(values.concurrency ? { concurrency: num(values.concurrency, "--concurrency") } : {}),
        ...(values["preview-seconds"]
          ? { previewSeconds: num(values["preview-seconds"], "--preview-seconds") }
          : {}),
      });
      report({
        status: "rendered",
        command: "render stats",
        month: result.month.id,
        props: result.propsFile,
        sources: result.sources,
        kpis: result.kpis.map((k) => ({ id: k.id, label: k.label, value: k.value })),
        warnings: result.warnings,
        videos: result.rendered.map((r) => ({
          size: r.size,
          video: r.video,
          poster: r.poster,
          seconds: Number(r.seconds.toFixed(1)),
        })),
        ...(result.bundle
          ? {
              bundle: {
                source: result.bundle.source,
                ...(result.bundle.id ? { id: result.bundle.id } : {}),
              },
            }
          : {}),
        seconds: Number(result.seconds.toFixed(1)),
      });
      log.info(`
Wrote ${path.relative(cwd, result.propsFile) || result.propsFile}`);
      for (const r of result.rendered) {
        log.info(`      ${path.relative(cwd, r.video)}`);
        log.info(`      ${path.relative(cwd, r.poster)}`);
      }
      log.info(`Done in ${result.seconds.toFixed(1)} s.`);
      return 0;
    }
    if (command === "render" && target === "year") {
      const sources = values.sources
        ?.split(",")
        .map((x) => x.trim())
        .filter(Boolean);
      const unknown = sources?.filter((x) => !(SOURCES as readonly string[]).includes(x));
      if (unknown?.length) {
        throw new UsageError(
          `Unknown source(s): ${unknown.join(", ")}. Use ${SOURCES.join(", ")}.`,
        );
      }
      const result = await renderYear({
        root: cwd,
        outDir: path.resolve(cwd, values.out || "framekit-out"),
        log,
        env,
        propsOnly: Boolean(values["props-only"]),
        overrides: brandOverrides(values),
        ...(doFetch ? { fetch: doFetch } : {}),
        ...(sleep ? { sleep } : {}),
        ...(values.year ? { year: yearArg(values.year) } : {}),
        ...(sources ? { sources: sources as SourceName[] } : {}),
        ...(values.repo ? { repo: values.repo } : {}),
        ...(values.config ? { configPath: values.config } : {}),
        ...(bundleDir ? { bundleDir: path.resolve(cwd, bundleDir) } : {}),
        ...(values.concurrency ? { concurrency: num(values.concurrency, "--concurrency") } : {}),
        ...(values["preview-seconds"]
          ? { previewSeconds: num(values["preview-seconds"], "--preview-seconds") }
          : {}),
      });
      report({
        status: "rendered",
        command: "render year",
        year: result.year,
        partial: result.partial,
        props: result.propsFile,
        sources: result.sources,
        kpis: result.kpis.map((k) => ({ id: k.id, label: k.label, value: k.value })),
        warnings: result.warnings,
        videos: result.rendered.map((r) => ({
          size: r.size,
          video: r.video,
          poster: r.poster,
          seconds: Number(r.seconds.toFixed(1)),
        })),
        ...(result.bundle
          ? {
              bundle: {
                source: result.bundle.source,
                ...(result.bundle.id ? { id: result.bundle.id } : {}),
              },
            }
          : {}),
        seconds: Number(result.seconds.toFixed(1)),
      });
      log.info(`
Wrote ${path.relative(cwd, result.propsFile) || result.propsFile}`);
      for (const r of result.rendered) {
        log.info(`      ${path.relative(cwd, r.video)}`);
        log.info(`      ${path.relative(cwd, r.poster)}`);
      }
      log.info(`Done in ${result.seconds.toFixed(1)} s.`);
      return 0;
    }
    if (command === "preview") {
      log.error("preview is not available yet: use --props-only and open props.json.");
      return 2;
    }
    throw new UsageError(`Unknown command: ${positionals.join(" ")}`);
  } catch (err) {
    report({ status: "failed", error: (err as Error).message });
    if (
      err instanceof UsageError ||
      (err as { code?: string }).code?.startsWith("ERR_PARSE_ARGS")
    ) {
      log.error(`${(err as Error).message}\nRun framekit --help for usage.`);
      return 2;
    }
    log.error((err as Error).message);
    if (env.FRAMEKIT_DEBUG) console.error(err);
    return 1;
  }
}
