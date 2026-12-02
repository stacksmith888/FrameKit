// Applies the committed migrations (./drizzle) to DATABASE_URL. Run it as a deploy step:
//   DATABASE_URL=postgres://... pnpm --filter @framekit/docs db:migrate
// Embedded (pglite://) databases are migrated automatically on first use.
import { resolve } from "node:path";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url || !/^postgres(ql)?:\/\//.test(url)) {
  console.error("Set DATABASE_URL to a postgres:// URL. pglite:// databases migrate themselves.");
  process.exit(1);
}
const client = postgres(url, { max: 1 });
await migrate(drizzle({ client }), {
  migrationsFolder: resolve(import.meta.dirname, "../drizzle"),
});
await client.end();
console.log("Migrations applied.");
