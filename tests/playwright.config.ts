import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.FRAMEKIT_TEST_PORT ?? 3917);
// One scratch folder per run, shared with the workers (they inherit this environment): the
// server's embedded database and the emails it "sends", which the store specs read.
process.env.FRAMEKIT_TEST_DIR ??= join(tmpdir(), `framekit-e2e-${PORT}-${Date.now()}`);
const DIR = process.env.FRAMEKIT_TEST_DIR;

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
    // Test mode: the mock payment provider (never charges), a fresh embedded database, emails
    // saved as files, and the waitlist outside apps/docs/data. A server you started yourself on
    // this port is reused, so start it with the same variables.
    env: {
      WAITLIST_FILE: join(DIR, "waitlist.json"),
      PAYMENT_PROVIDER: "mock",
      ALLOW_MOCK_PAYMENTS: "1",
      DATABASE_URL: `pglite://${join(DIR, "db")}`,
      EMAIL_PROVIDER: "console",
      DEV_EMAIL_DIR: join(DIR, "emails"),
      NEXT_PUBLIC_SITE_URL: `http://localhost:${PORT}`,
    },
  },
});
