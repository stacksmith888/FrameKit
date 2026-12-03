// The headless Chrome that renders the videos: downloaded once by Remotion into FrameKit's cache
// (not the repository's node_modules), then reused.
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { ensureBrowser, type LogLevel } from "@remotion/renderer";

/** FrameKit's cache: FRAMEKIT_CACHE_DIR, else the platform's user cache folder. */
export function cacheDir(env: NodeJS.ProcessEnv = process.env): string {
  if (env.FRAMEKIT_CACHE_DIR) return path.resolve(env.FRAMEKIT_CACHE_DIR);
  const home = os.homedir();
  if (process.platform === "win32") {
    return path.join(env.LOCALAPPDATA || path.join(home, "AppData", "Local"), "framekit", "Cache");
  }
  if (process.platform === "darwin") return path.join(home, "Library", "Caches", "framekit");
  return path.join(env.XDG_CACHE_HOME || path.join(home, ".cache"), "framekit");
}

/**
 * Where Remotion keeps the browser. Remotion downloads into node_modules/.remotion next to the
 * nearest package.json above the working directory, so this folder gets its own package.json.
 */
export function browserDir(env: NodeJS.ProcessEnv = process.env): string {
  return path.join(cacheDir(env), "browser");
}

const EXECUTABLES = new Set(["chrome-headless-shell", "chrome-headless-shell.exe"]);

/** The cached browser's executable, if one was downloaded. */
export function findCachedBrowser(env: NodeJS.ProcessEnv = process.env): string | undefined {
  const root = path.join(browserDir(env), "node_modules", ".remotion");
  const walk = (dir: string, depth: number): string | undefined => {
    if (depth > 4 || !existsSync(dir)) return undefined;
    for (const name of readdirSync(dir)) {
      const p = path.join(dir, name);
      if (EXECUTABLES.has(name) && statSync(p).isFile()) return p;
      if (statSync(p).isDirectory()) {
        const found = walk(p, depth + 1);
        if (found) return found;
      }
    }
    return undefined;
  };
  return walk(root, 0);
}

let pending: Promise<string> | undefined;

/**
 * The browser's executable, downloading it into the cache if needed (about 100 MB, once).
 * FRAMEKIT_BROWSER_EXECUTABLE uses an existing Chrome Headless Shell instead.
 */
export function ensureCachedBrowser({
  logLevel = "warn",
  onProgress,
  env = process.env,
}: {
  logLevel?: LogLevel;
  onProgress?: (percent: number) => void;
  env?: NodeJS.ProcessEnv;
} = {}): Promise<string> {
  if (env.FRAMEKIT_BROWSER_EXECUTABLE) return Promise.resolve(env.FRAMEKIT_BROWSER_EXECUTABLE);
  pending ??= (async () => {
    const dir = browserDir(env);
    mkdirSync(dir, { recursive: true });
    const pkg = path.join(dir, "package.json");
    if (!existsSync(pkg)) {
      writeFileSync(pkg, '{ "name": "framekit-browser-cache", "private": true }\n');
    }
    const cwd = process.cwd();
    process.chdir(dir);
    try {
      const status = await ensureBrowser({
        logLevel,
        onBrowserDownload: () => ({
          version: null,
          onProgress: ({ percent, alreadyAvailable }) => {
            if (!alreadyAvailable) onProgress?.(percent);
          },
        }),
      });
      if (status.type === "local-puppeteer-browser" || status.type === "user-defined-path") {
        return status.path;
      }
      throw new Error(`The browser could not be installed (${status.type}).`);
    } finally {
      process.chdir(cwd);
    }
  })();
  pending.catch(() => (pending = undefined));
  return pending;
}
