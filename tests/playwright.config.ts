import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.FRAMEKIT_TEST_PORT ?? 3917);

// Snapshots are rendered by the production docs build (`pnpm build` first).
// Baselines are per-platform (Playwright adds a -win32 / -linux suffix to file names).
export default defineConfig({
  testDir: "./specs",
  snapshotPathTemplate: "{testDir}/__snapshots__/{testFilePath}/{arg}-{platform}{ext}",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.01 } },
  use: {
    baseURL: `http://localhost:${PORT}`,
    reducedMotion: "no-preference",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], deviceScaleFactor: 1 } }],
  webServer: {
    command: `pnpm --filter @framekit/docs exec next start --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    // The waitlist API writes here instead of apps/docs/data during tests.
    env: { WAITLIST_FILE: join(tmpdir(), `framekit-waitlist-${PORT}-${Date.now()}.json`) },
  },
});
