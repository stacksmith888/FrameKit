import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // `server-only` throws outside a React Server build; tests import server modules directly.
      "server-only": fileURLToPath(new URL("./src/test/server-only.ts", import.meta.url)),
    },
  },
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
    env: { DATABASE_URL: "pglite://memory", EMAIL_PROVIDER: "console" },
    // Store tests start embedded Postgres (WebAssembly) and migrate it; several files do this
    // in parallel, which can take a few seconds on a busy machine.
    testTimeout: 20_000,
    hookTimeout: 30_000,
  },
});
