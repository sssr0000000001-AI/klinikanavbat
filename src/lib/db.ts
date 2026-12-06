import { mkdirSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { migrate as migratePglite } from "drizzle-orm/pglite/migrator";
import { drizzle as drizzlePg, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@/db/schema";

export type Db = PostgresJsDatabase<typeof schema>;

const MIGRATIONS_FOLDER = path.join(process.cwd(), "drizzle");

type Globals = typeof globalThis & {
  __knDb?: Db;
  __knDbReady?: Promise<Db>;
};

async function createDb(): Promise<Db> {
  const url = process.env.DATABASE_URL?.trim();

  if (url) {
    const client = postgres(url, {
      max: 1,
      // Neon and other poolers reject the extended prepare protocol.
      prepare: false,
      idle_timeout: 20,
      connect_timeout: 15,
    });
    return drizzlePg(client, { schema });
  }

  // Local development without a hosted database: an embedded PostgreSQL that
  // keeps its files in ./.data. Same SQL dialect, same migrations.
  const dataDir = path.join(process.cwd(), ".data");
  mkdirSync(dataDir, { recursive: true });
  const client = new PGlite(path.join(dataDir, "pg"));
  const pgliteDb = drizzlePglite(client, { schema });
  await migratePglite(pgliteDb, { migrationsFolder: MIGRATIONS_FOLDER });
  return pgliteDb as unknown as Db;
}

/** Used by the test suite to run against an in-memory database. */
export function setDbForTesting(db: Db): void {
  const globals = globalThis as Globals;
  globals.__knDb = db;
  globals.__knDbReady = Promise.resolve(db);
}

export async function getDb(): Promise<Db> {
  const globals = globalThis as Globals;
  if (globals.__knDb) return globals.__knDb;
  if (!globals.__knDbReady) {
    globals.__knDbReady = createDb().then((db) => {
      globals.__knDb = db;
      return db;
    });
  }
  return globals.__knDbReady;
}
