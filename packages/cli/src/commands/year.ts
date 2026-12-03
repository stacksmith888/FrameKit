// `framekit render year`: a year's numbers from GitHub, Stripe and Plausible (the same sources as
// `render stats`, over twelve months) plus GitHub commits per day → props.json → one MP4 and one
// poster per size of the Year in Review template. No key or account is needed; the numbers stay
// on this machine.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { bundledTemplate } from "../bundle/bundled.js";
import { loadConfig } from "../config/load.js";
import type { BrandConfigInput, SizeName } from "../config/schema.js";
import type { Logger } from "../log.js";
import { renderTemplate, type RenderedSize } from "../render/render.js";
import { githubDailyCommits, type DailyCounts } from "../stats/github.js";
import { defaultHttp, type Http } from "../stats/http.js";
import { month as monthOf, type Month } from "../stats/month.js";
import { collectSources, type SourceStatus } from "../stats/sources.js";
import { SOURCES, type Metric, type SourceName } from "../stats/types.js";
import { toYearProps } from "../year/props.js";
import type { YearInReviewProps } from "../year/template-schema.js";

/** Seconds into the Year in Review video that make a good poster (the KPIs, counted up). */
export const YEAR_POSTER_SECONDS = 9;

export type YearOptions = {
  root: string;
  /** Default: last year in January, else this year so far. */
  year?: number;
  sources?: SourceName[];
  repo?: string;
  outDir: string;
  configPath?: string;
  overrides?: Partial<BrandConfigInput>;
  bundleDir?: string;
  propsOnly?: boolean;
  concurrency?: number;
  previewSeconds?: number;
  env?: NodeJS.ProcessEnv;
  fetch?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  now?: Date;
  log: Logger;
};

export type YearResult = {
  year: number;
  partial: boolean;
  props: YearInReviewProps;
  propsFile: string;
  kpis: Metric[];
  sources: SourceStatus;
  warnings: string[];
  bundle?: { dir: string; source: "bundled" | "local"; id?: string };
  rendered: RenderedSize[];
  seconds: number;
};

/** The months of `year` that have started by `now` (all twelve for a past year). */
export function yearMonths(year: number, now = new Date()): Month[] {
  if (!Number.isInteger(year) || year < 2000 || year > 2099) {
    throw new Error(`--year must be a year like 2026 (got "${year}").`);
  }
  const thisYear = now.getUTCFullYear();
  if (year > thisYear) throw new Error(`${year} has not started yet.`);
  const last = year < thisYear ? 12 : now.getUTCMonth() + 1;
  return Array.from({ length: last }, (_, i) => monthOf(year, i + 1));
}

export async function renderYear(o: YearOptions): Promise<YearResult> {
  const started = performance.now();
  const env = o.env ?? process.env;
  const now = o.now ?? new Date();
  // In January, "the year" is the one that just ended.
  const year =
    o.year ?? (now.getUTCMonth() === 0 ? now.getUTCFullYear() - 1 : now.getUTCFullYear());
  const months = yearMonths(year, now);
  const last = months.at(-1)!;
  const partial = last.end > now.getTime();
  const { config, logo } = await loadConfig({
    root: o.root,
    ...(o.configPath ? { configPath: o.configPath } : {}),
    ...(o.overrides ? { overrides: o.overrides } : {}),
  });
  const http: Http = {
    fetch: o.fetch ?? defaultHttp.fetch,
    sleep: o.sleep ?? defaultHttp.sleep,
  };
  const repo = o.repo || env.GITHUB_REPOSITORY || undefined;
  const wanted = o.sources ?? config.stats?.sources ?? [...SOURCES];
  const { outcomes, sources } = await collectSources({
    month: last,
    window: months.length,
    wanted,
    ...(repo ? { repo } : {}),
    config,
    env,
    http,
    log: o.log,
    label: partial ? `${year} so far` : String(year),
  });

  let commits: DailyCounts | undefined;
  if (
    repo &&
    wanted.includes("github") &&
    config.year?.activity !== "none" &&
    sources.github === "ok"
  ) {
    try {
      const token = env.GITHUB_TOKEN || env.GH_TOKEN;
      commits = await githubDailyCommits({
        repo,
        from: months[0]!,
        to: last,
        http,
        ...(token ? { token } : {}),
        ...(env.GITHUB_API_URL ? { apiUrl: env.GITHUB_API_URL } : {}),
      });
    } catch (err) {
      o.log.warn(`GitHub commits could not be read; no heatmap: ${(err as Error).message}`);
    }
  }

  const mapped = toYearProps(outcomes, {
    year,
    months,
    partial,
    ...(config.year ? { config: config.year } : {}),
    ...(commits ? { commits } : {}),
    brand: {
      name: config.productName ?? repo?.split("/")[1] ?? path.basename(path.resolve(o.root)),
      theme: config.theme,
      ...(config.accentColor ? { accent: config.accentColor } : {}),
      ...(logo ? { logo } : {}),
      ...(config.outro?.url ? { url: config.outro.url } : {}),
    },
  });
  const warnings = [...mapped.warnings];
  if (partial)
    warnings.unshift(
      `${year} has not ended: the numbers are for ${months[0]!.short}–${last.short} so far.`,
    );
  for (const w of warnings) o.log.warn(w);
  for (const k of mapped.kpis) {
    o.log.info(
      `  ${k.label}: ${k.value === null ? "—" : `${k.prefix ?? ""}${k.value}${k.suffix ?? ""}`}`,
    );
  }
  if (commits) {
    o.log.info(`  Commits: ${commits.values.reduce((a, b) => a + b, 0)}`);
  }

  await mkdir(o.outDir, { recursive: true });
  const propsFile = path.join(o.outDir, "props.json");
  await writeFile(propsFile, `${JSON.stringify(mapped.props, null, 2)}\n`);

  let rendered: RenderedSize[] = [];
  let bundle: YearResult["bundle"];
  if (!o.propsOnly) {
    bundle = o.bundleDir
      ? { dir: o.bundleDir, source: "local" }
      : { ...bundledTemplate("year-in-review"), source: "bundled" };
    rendered = await renderTemplate({
      bundleDir: bundle.dir,
      template: "YearInReview",
      inputProps: mapped.props,
      sizes: config.sizes as SizeName[],
      fps: config.fps,
      outDir: o.outDir,
      name: `year-${year}`,
      posterSeconds: YEAR_POSTER_SECONDS,
      log: o.log,
      ...(o.concurrency ? { concurrency: o.concurrency } : {}),
      ...(o.previewSeconds ? { previewSeconds: o.previewSeconds } : {}),
      ...(env.REMOTION_LICENSE_KEY ? { remotionLicenseKey: env.REMOTION_LICENSE_KEY } : {}),
    });
  }
  return {
    year,
    partial,
    props: mapped.props,
    propsFile,
    kpis: mapped.kpis,
    sources,
    warnings,
    ...(bundle ? { bundle } : {}),
    rendered,
    seconds: (performance.now() - started) / 1000,
  };
}
