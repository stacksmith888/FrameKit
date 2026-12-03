// `framekit render stats`: a month's numbers from GitHub, Stripe and Plausible → props.json →
// one MP4 and one poster per size. The numbers stay on this machine: they are only sent to the
// local renderer.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { bundledTemplate } from "../bundle/bundled.js";
import { loadConfig } from "../config/load.js";
import type { BrandConfigInput, SizeName } from "../config/schema.js";
import type { Logger } from "../log.js";
import { renderTemplate, type RenderedSize } from "../render/render.js";
import { defaultHttp, type Http } from "../stats/http.js";
import { isPartial, parseMonth, previousMonth, type Month } from "../stats/month.js";
import { toStatsProps } from "../stats/props.js";
import { collectSources, type SourceStatus } from "../stats/sources.js";
import type { StatsRecapProps } from "../stats/template-schema.js";
import { SOURCES, type Metric, type SourceName } from "../stats/types.js";

/** Seconds into the Stats Recap video that make a good poster (the KPIs, counted up). */
export const STATS_POSTER_SECONDS = 7.5;

export type StatsOptions = {
  root: string;
  /** "YYYY-MM"; default: last month. */
  month?: string;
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

export type StatsResult = {
  month: Month;
  props: StatsRecapProps;
  propsFile: string;
  kpis: Metric[];
  sources: SourceStatus;
  warnings: string[];
  bundle?: { dir: string; source: "bundled" | "local"; id?: string };
  rendered: RenderedSize[];
  seconds: number;
};

export async function renderStats(o: StatsOptions): Promise<StatsResult> {
  const started = performance.now();
  const env = o.env ?? process.env;
  const now = o.now ?? new Date();
  const month = o.month ? parseMonth(o.month, now) : previousMonth(now);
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
  const { outcomes, sources } = await collectSources({
    month,
    wanted: o.sources ?? config.stats?.sources ?? [...SOURCES],
    ...(repo ? { repo } : {}),
    config,
    env,
    http,
    log: o.log,
    label: month.long,
  });

  const partial = isPartial(month, now);
  const mapped = toStatsProps(outcomes, {
    month,
    partial,
    stats: config.stats,
    brand: {
      name: config.productName ?? repo?.split("/")[1] ?? path.basename(path.resolve(o.root)),
      theme: config.theme,
      ...(config.accentColor ? { accent: config.accentColor } : {}),
      ...(logo ? { logo } : {}),
      ...(config.outro?.url ? { url: config.outro.url } : {}),
    },
  });
  const warnings = [...mapped.warnings];
  if (partial) warnings.unshift(`${month.long} has not ended: the numbers are partial.`);
  for (const w of warnings) o.log.warn(w);
  for (const k of mapped.kpis) {
    o.log.info(
      `  ${k.label}: ${k.value === null ? "—" : `${k.prefix ?? ""}${k.value}${k.suffix ?? ""}`}`,
    );
  }

  await mkdir(o.outDir, { recursive: true });
  const propsFile = path.join(o.outDir, "props.json");
  await writeFile(propsFile, `${JSON.stringify(mapped.props, null, 2)}\n`);

  let rendered: RenderedSize[] = [];
  let bundle: StatsResult["bundle"];
  if (!o.propsOnly) {
    bundle = o.bundleDir
      ? { dir: o.bundleDir, source: "local" }
      : { ...bundledTemplate("stats-recap"), source: "bundled" };
    rendered = await renderTemplate({
      bundleDir: bundle.dir,
      template: "StatsRecap",
      inputProps: mapped.props,
      sizes: config.sizes as SizeName[],
      fps: config.fps,
      outDir: o.outDir,
      name: `stats-${month.id}`,
      posterSeconds: STATS_POSTER_SECONDS,
      log: o.log,
      ...(o.concurrency ? { concurrency: o.concurrency } : {}),
      ...(o.previewSeconds ? { previewSeconds: o.previewSeconds } : {}),
      ...(env.REMOTION_LICENSE_KEY ? { remotionLicenseKey: env.REMOTION_LICENSE_KEY } : {}),
    });
  }
  return {
    month,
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
