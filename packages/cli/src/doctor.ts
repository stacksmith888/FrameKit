// `framekit doctor`: checks what a render needs and says how to fix what is missing. Prints
// whether secrets are set, never their values.
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import { cachedBundle } from "./bundle/download.js";
import { BUNDLE_VERSIONS } from "./bundle/versions.js";
import { loadConfig } from "./config/load.js";
import { apiUrl, checkLicense, LicenseError, LICENSE_KEY } from "./license.js";
import { ensureCachedBrowser, findCachedBrowser } from "./render/browser.js";
import type { Logger } from "./log.js";

export type Status = "ok" | "warn" | "fail";
export type Check = { name: string; status: Status; detail: string; fix?: string };

export type DoctorOptions = {
  root: string;
  configPath?: string;
  bundleDir?: string;
  /** Download the browser if it is missing. */
  fix?: boolean;
  env?: NodeJS.ProcessEnv;
  fetch?: typeof fetch;
  log: Logger;
};

const LINUX_DEPS = "https://www.remotion.dev/docs/miscellaneous/linux-dependencies";

function checkNode(): Check {
  const major = Number(process.versions.node.split(".")[0]);
  return major >= 22
    ? { name: "Node.js", status: "ok", detail: process.versions.node }
    : {
        name: "Node.js",
        status: "fail",
        detail: `${process.versions.node} is too old`,
        fix: "Install Node.js 22 or newer (actions/setup-node with node-version: 24).",
      };
}

/** Shared libraries the browser needs but the system lacks (Linux only). */
async function missingLibraries(executable: string): Promise<string[]> {
  if (process.platform !== "linux") return [];
  try {
    const { stdout } = await promisify(execFile)("ldd", [executable]);
    return stdout
      .split("\n")
      .filter((l) => l.includes("not found"))
      .map((l) => l.trim().split(/\s/)[0]!);
  } catch {
    return [];
  }
}

async function checkBrowser(o: DoctorOptions, env: NodeJS.ProcessEnv): Promise<Check> {
  let executable = env.FRAMEKIT_BROWSER_EXECUTABLE || findCachedBrowser(env);
  if (executable && !existsSync(executable)) {
    return {
      name: "Browser",
      status: "fail",
      detail: `FRAMEKIT_BROWSER_EXECUTABLE points to a missing file`,
      fix: "Unset it to let FrameKit download Chrome Headless Shell.",
    };
  }
  if (!executable && o.fix) {
    o.log.info("Downloading Chrome Headless Shell (about 100 MB, once)…");
    executable = await ensureCachedBrowser({
      env,
      onProgress: (p) => o.log.progress("Downloading the browser", p > 1 ? p / 100 : p),
    });
  }
  if (!executable) {
    return {
      name: "Browser",
      status: "warn",
      detail: "not downloaded yet (the first render downloads it, about 100 MB)",
      fix: "Run `framekit doctor --fix` to download it now.",
    };
  }
  const missing = await missingLibraries(executable);
  if (missing.length > 0) {
    return {
      name: "Browser",
      status: "fail",
      detail: `missing system libraries: ${missing.join(", ")}`,
      fix: `Install the packages that provide them: see ${LINUX_DEPS}`,
    };
  }
  return { name: "Browser", status: "ok", detail: executable };
}

function checkBundle(bundleDir: string | undefined, env: NodeJS.ProcessEnv): Check {
  if (!bundleDir) {
    const cached = Object.entries(BUNDLE_VERSIONS)
      .map(([slug, version]) => `${slug}@${version}`)
      .filter((id) => cachedBundle(id, env));
    if (cached.length > 0) {
      return { name: "Templates", status: "ok", detail: `cached: ${cached.join(", ")}` };
    }
    return apiUrl(env)
      ? {
          name: "Templates",
          status: "ok",
          detail: "not cached yet (downloaded with your license key on the first render)",
        }
      : {
          name: "Templates",
          status: "warn",
          detail: "FRAMEKIT_API_URL is not set, so templates cannot be downloaded",
          fix: "Set FRAMEKIT_API_URL, or pass --bundle <dir> with a template bundle folder.",
        };
  }
  return existsSync(path.join(bundleDir, "index.html"))
    ? { name: "Template bundle", status: "ok", detail: bundleDir }
    : {
        name: "Template bundle",
        status: "fail",
        detail: `${bundleDir} has no index.html`,
        fix: "Point --bundle / FRAMEKIT_BUNDLE_DIR at a template bundle folder.",
      };
}

async function checkKey(env: NodeJS.ProcessEnv, doFetch?: typeof fetch): Promise<Check> {
  const name = "License key";
  const key = env.FRAMEKIT_LICENSE_KEY?.trim();
  if (!key) {
    return {
      name,
      status: "warn",
      detail: "FRAMEKIT_LICENSE_KEY is not set",
      fix: "Add your key as a repository secret and pass it as FRAMEKIT_LICENSE_KEY.",
    };
  }
  if (!LICENSE_KEY.test(key)) {
    return {
      name,
      status: "fail",
      detail: "FRAMEKIT_LICENSE_KEY is set but is not a FrameKit key (fk_live_…)",
      fix: "Copy the key again from your FrameKit account page, without spaces or quotes.",
    };
  }
  const api = apiUrl(env);
  if (!api) {
    return {
      name,
      status: "warn",
      detail: "set, well-formed; not checked online (FRAMEKIT_API_URL is not set)",
    };
  }
  try {
    const info = await checkLicense({ key, api, ...(doFetch ? { fetch: doFetch } : {}) });
    return info.templates
      ? { name, status: "ok", detail: `active, ${info.tier} plan, templates included` }
      : {
          name,
          status: "fail",
          detail: `active, ${info.tier} plan, which does not include the video templates`,
          fix: "Upgrade to Pro or Team on the pricing page.",
        };
  } catch (err) {
    if (err instanceof LicenseError && err.code === "unavailable") {
      return { name, status: "warn", detail: `not checked: ${err.message}` };
    }
    return {
      name,
      status: "fail",
      detail: (err as Error).message,
      fix: "Check the secret's value against your FrameKit account page.",
    };
  }
}

async function checkConfig(o: DoctorOptions): Promise<Check> {
  try {
    const { file, config } = await loadConfig({ root: o.root, configPath: o.configPath });
    return {
      name: "Brand config",
      status: "ok",
      detail: `${file ? path.relative(o.root, file) || file : "no .framekit.json, defaults"} (theme ${config.theme}, ${config.sizes.join(", ")})`,
    };
  } catch (err) {
    return {
      name: "Brand config",
      status: "fail",
      detail: (err as Error).message,
      fix: "Fix the file (see schema/framekit.schema.json for every field).",
    };
  }
}

function checkTokens(env: NodeJS.ProcessEnv): Check[] {
  const github = env.GITHUB_TOKEN || env.GH_TOKEN;
  const stripe = env.STRIPE_RESTRICTED_KEY;
  return [
    github
      ? { name: "GitHub token", status: "ok", detail: "set" }
      : {
          name: "GitHub token",
          status: "warn",
          detail: "GITHUB_TOKEN is not set: public repositories only, 60 requests an hour",
          fix: "In a workflow, pass github-token: ${{ github.token }} (the default).",
        },
    !stripe
      ? { name: "Stripe key", status: "ok", detail: "not set (stats without Stripe)" }
      : stripe.startsWith("rk_")
        ? { name: "Stripe key", status: "ok", detail: "restricted key set" }
        : {
            name: "Stripe key",
            status: "warn",
            detail: "STRIPE_RESTRICTED_KEY is not a restricted key (rk_…)",
            fix: "Create a restricted key with read access to subscriptions and customers only.",
          },
    {
      name: "Plausible key",
      status: "ok",
      detail: env.PLAUSIBLE_API_KEY ? "set" : "not set (stats without Plausible)",
    },
  ];
}

export async function doctor(o: DoctorOptions): Promise<{ checks: Check[]; ok: boolean }> {
  const env = o.env ?? process.env;
  const checks = [
    checkNode(),
    await checkBrowser(o, env),
    checkBundle(o.bundleDir, env),
    await checkKey(env, o.fetch),
    await checkConfig(o),
    ...checkTokens(env),
  ];
  const mark: Record<Status, string> = { ok: "✓", warn: "!", fail: "✗" };
  for (const c of checks) {
    o.log.info(`${mark[c.status]} ${c.name}: ${c.detail}`);
    if (c.fix && c.status !== "ok") o.log.info(`    Fix: ${c.fix}`);
  }
  const failed = checks.filter((c) => c.status === "fail").length;
  const warned = checks.filter((c) => c.status === "warn").length;
  o.log.info(
    failed
      ? `\n${failed} problem(s) to fix.`
      : warned
        ? `\nReady, with ${warned} warning(s).`
        : "\nAll good.",
  );
  return { checks, ok: failed === 0 };
}
