// `framekit render stats`: a month's numbers from GitHub, Stripe and Plausible → props.json →
// one MP4 and one poster per size. The numbers stay on this machine: they are only sent to the
// local renderer.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { ensureBundle, type BundleResult } from "../bundle/download.js";
import { loadConfig } from "../config/load.js";
import type { BrandConfigInput, SizeName } from "../config/schema.js";
import { apiUrl } from "../license.js";
import type { Logger } from "../log.js";
import { renderTemplate, type RenderedSize } from "../render/render.js";
import { githubStats } from "../stats/github.js";
import { defaultHttp, type Http } from "../stats/http.js";
import { isPartial, parseMonth, previousMonth, type Month } from "../stats/month.js";
import { plausibleStats } from "../stats/plausible.js";
import { toStatsProps, type SourceOutcome } from "../stats/props.js";
import { stripeStats } from "../stats/stripe.js";
import type { StatsRecapProps } from "../stats/template-schema.js";
import { SOURCES, type Metric, type SourceName, type SourceResult } from "../stats/types.js";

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
  sources: Partial<Record<SourceName, "ok" | "failed" | "skipped">>;
  warnings: string[];
  bundle?: { dir: string; source: BundleResult["source"] | "local"; id?: string; sha256?: string };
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
  const wanted = o.sources ?? config.stats?.sources ?? [...SOURCES];
  const siteId = env.PLAUSIBLE_SITE_ID || config.stats?.plausible?.siteId;
  const token = env.GITHUB_TOKEN || env.GH_TOKEN;

  const jobs: Partial<Record<SourceName, () => Promise<SourceResult>>> = {};
  const outcomes: Partial<Record<SourceName, SourceOutcome>> = {};
  const skip = (s: SourceName, why: string) => (outcomes[s] = { skipped: why });
  if (wanted.includes("github")) {
    if (repo) {
      jobs.github = () =>
        githubStats({
          repo,
          month,
          http,
          ...(token ? { token } : {}),
          ...(env.GITHUB_API_URL ? { apiUrl: env.GITHUB_API_URL } : {}),
        });
    } else skip("github", "no repository (pass --repo owner/name)");
  }
  if (wanted.includes("stripe")) {
    const key = env.STRIPE_RESTRICTED_KEY;
    if (key) {
      jobs.stripe = () =>
        stripeStats({
          key,
          month,
          http,
          ...(config.stats?.currency ? { currency: config.stats.currency } : {}),
        });
    } else skip("stripe", "STRIPE_RESTRICTED_KEY is not set");
  }
  if (wanted.includes("plausible")) {
    const key = env.PLAUSIBLE_API_KEY;
    const baseUrl = env.PLAUSIBLE_BASE_URL || config.stats?.plausible?.baseUrl;
    if (key && siteId) {
      jobs.plausible = () =>
        plausibleStats({ key, siteId, month, http, ...(baseUrl ? { baseUrl } : {}) });
    } else {
      skip("plausible", key ? "no site id (PLAUSIBLE_SITE_ID)" : "PLAUSIBLE_API_KEY is not set");
    }
  }
  if (Object.keys(jobs).length === 0) {
    throw new Error(
      `No stats source is set up: ${Object.entries(outcomes)
        .map(([s, why]) => `${s}: ${"skipped" in why! ? why.skipped : ""}`)
        .join("; ")}.`,
    );
  }

  o.log.info(`Reading ${month.long} from ${Object.keys(jobs).join(", ")}…`);
  const names = Object.keys(jobs) as SourceName[];
  const settled = await Promise.allSettled(names.map((n) => jobs[n]!()));
  const sources: StatsResult["sources"] = {};
  settled.forEach((r, i) => {
    const name = names[i]!;
    if (r.status === "fulfilled") {
      outcomes[name] = r.value;
      sources[name] = "ok";
    } else {
      const message = (r.reason as Error).message;
      outcomes[name] = { error: message };
      sources[name] = "failed";
      o.log.warn(`${name} failed, its numbers are left out: ${message}`);
    }
  });
  for (const [name, why] of Object.entries(outcomes)) {
    if ("skipped" in why) {
      sources[name as SourceName] = "skipped";
      o.log.info(`${name} skipped: ${why.skipped}.`);
    }
  }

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
    if (o.bundleDir) bundle = { dir: o.bundleDir, source: "local" };
    else {
      const got = await ensureBundle({
        slug: "stats-recap",
        key: env.FRAMEKIT_LICENSE_KEY,
        api: apiUrl(env),
        log: o.log,
        env,
        ...(o.fetch ? { fetch: o.fetch } : {}),
        ...(o.sleep ? { sleep: o.sleep } : {}),
      });
      bundle = { dir: got.dir, source: got.source, id: got.id, sha256: got.sha256 };
    }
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
