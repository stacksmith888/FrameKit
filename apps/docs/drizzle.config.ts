import { defineConfig } from "drizzle-kit";

// `pnpm db:generate` writes SQL migrations for src/server/db/schema.ts into ./drizzle (committed).
// `pnpm db:migrate` applies them to DATABASE_URL (see scripts/db-migrate.ts).
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/server/db/schema.ts",
  out: "./drizzle",
});
