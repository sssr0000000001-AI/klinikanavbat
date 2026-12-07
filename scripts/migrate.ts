import path from "node:path";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

async function main() {
  const url = process.env.DATABASE_URL?.trim();

  if (!url) {
    console.error("DATABASE_URL is not set. Nothing to migrate.");
    process.exit(1);
  }

  const client = postgres(url, { max: 1, prepare: false });
  const db = drizzle(client);

  try {
    await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
    console.log("Migrations applied.");
  } finally {
    await client.end();
  }
}

// tsx compiles this file as CommonJS, where top level await is not allowed.
main().catch((error) => {
  console.error(error);
  process.exit(1);
});
