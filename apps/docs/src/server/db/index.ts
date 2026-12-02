import "server-only";
// Database connection. DATABASE_URL picks the driver:
//   postgres://… or postgresql://…  Postgres (production) through postgres.js
//   pglite://memory                 embedded Postgres in memory (tests)
//   pglite://<dir>                  embedded Postgres on disk (development, e2e)
// Unset outside production means pglite://.data/pglite. Embedded databases are migrated on
// first use; real Postgres is migrated by `pnpm db:migrate` as a deploy step.
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { env } from "../env";
import * as schema from "./schema";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

const MIGRATIONS = resolve(/*turbopackIgnore: true*/ process.cwd(), "drizzle");

export function databaseUrl(e = env()): string {
  if (e.DATABASE_URL) return e.DATABASE_URL;
  if (e.NODE_ENV === "production" && !e.ALLOW_MOCK_PAYMENTS) {
    throw new Error("DATABASE_URL is required in production (see apps/docs/.env.example)");
  }
  return "pglite://.data/pglite";
}

/** Opens a database for `url` (migrating embedded ones). Callers normally use getDb(). */
export async function openDb(url: string, migrationsFolder = MIGRATIONS): Promise<Db> {
  if (url.startsWith("pglite://")) {
    const target = url.slice("pglite://".length);
    const { PGlite } = await import("@electric-sql/pglite");
    const { drizzle } = await import("drizzle-orm/pglite");
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    let client;
    if (target === "memory") client = new PGlite();
    else {
      // PGlite does not create missing parent folders.
      const dir = resolve(/*turbopackIgnore: true*/ target);
      await mkdir(dir, { recursive: true });
      client = new PGlite(dir);
    }
    const db = drizzle({ client, schema });
    await migrate(db, { migrationsFolder });
    return db as unknown as Db;
  }
  if (/^postgres(ql)?:\/\//.test(url)) {
    const { default: postgres } = await import("postgres");
    const { drizzle } = await import("drizzle-orm/postgres-js");
    return drizzle({ client: postgres(url, { max: 5, prepare: false }), schema }) as unknown as Db;
  }
  throw new Error("DATABASE_URL must start with postgres://, postgresql:// or pglite://");
}

// One connection (pool) per server process, kept across hot reloads in development.
const holder = globalThis as unknown as { __framekitDb?: Promise<Db> };

export function getDb(): Promise<Db> {
  holder.__framekitDb ??= openDb(databaseUrl()).catch((error: unknown) => {
    holder.__framekitDb = undefined;
    throw error;
  });
  return holder.__framekitDb;
}

/** Tests: use this database for getDb(). */
export function setDbForTests(db: Db | null): void {
  holder.__framekitDb = db ? Promise.resolve(db) : undefined;
}

export { schema };
