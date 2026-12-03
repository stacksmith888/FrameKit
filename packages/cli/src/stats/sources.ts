// Runs the stats sources that are set up (GitHub, Stripe, Plausible) for a window of months
// ending with `month`. Shared by `render stats` and `render year`. A source that fails is
// reported and left out; the numbers stay on this machine.
import type { BrandConfig } from "../config/schema.js";
import type { Logger } from "../log.js";
import { githubStats } from "./github.js";
import type { Http } from "./http.js";
import type { Month } from "./month.js";
import { plausibleStats } from "./plausible.js";
import type { SourceOutcome } from "./props.js";
import { stripeStats } from "./stripe.js";
import { SOURCES, type SourceName, type SourceResult } from "./types.js";

export type SourceStatus = Partial<Record<SourceName, "ok" | "failed" | "skipped">>;

export async function collectSources(o: {
  month: Month;
  /** Months in the charts; default 6. */
  window?: number;
  wanted: readonly SourceName[];
  repo?: string;
  config: BrandConfig;
  env: NodeJS.ProcessEnv;
  http: Http;
  log: Logger;
  /** What is being read, for the log: "November 2026". */
  label: string;
}): Promise<{ outcomes: Partial<Record<SourceName, SourceOutcome>>; sources: SourceStatus }> {
  const { env, config, http, month } = o;
  const window = o.window ? { window: o.window } : {};
  const siteId = env.PLAUSIBLE_SITE_ID || config.stats?.plausible?.siteId;
  const token = env.GITHUB_TOKEN || env.GH_TOKEN;
  const jobs: Partial<Record<SourceName, () => Promise<SourceResult>>> = {};
  const outcomes: Partial<Record<SourceName, SourceOutcome>> = {};
  const skip = (s: SourceName, why: string) => (outcomes[s] = { skipped: why });
  if (o.wanted.includes("github")) {
    if (o.repo) {
      const repo = o.repo;
      jobs.github = () =>
        githubStats({
          repo,
          month,
          ...window,
          http,
          ...(token ? { token } : {}),
          ...(env.GITHUB_API_URL ? { apiUrl: env.GITHUB_API_URL } : {}),
        });
    } else skip("github", "no repository (pass --repo owner/name)");
  }
  if (o.wanted.includes("stripe")) {
    const key = env.STRIPE_RESTRICTED_KEY;
    if (key) {
      jobs.stripe = () =>
        stripeStats({
          key,
          month,
          ...window,
          http,
          ...(config.stats?.currency ? { currency: config.stats.currency } : {}),
        });
    } else skip("stripe", "STRIPE_RESTRICTED_KEY is not set");
  }
  if (o.wanted.includes("plausible")) {
    const key = env.PLAUSIBLE_API_KEY;
    const baseUrl = env.PLAUSIBLE_BASE_URL || config.stats?.plausible?.baseUrl;
    if (key && siteId) {
      jobs.plausible = () =>
        plausibleStats({ key, siteId, month, ...window, http, ...(baseUrl ? { baseUrl } : {}) });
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

  o.log.info(`Reading ${o.label} from ${Object.keys(jobs).join(", ")}…`);
  const names = Object.keys(jobs) as SourceName[];
  const settled = await Promise.allSettled(names.map((n) => jobs[n]!()));
  const sources: SourceStatus = {};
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
  return { outcomes, sources };
}

export { SOURCES };
