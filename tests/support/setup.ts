import { afterAll, beforeEach } from "vitest";
import { testDatabaseUrl, testEnv } from "./test-env";

// Must run before any app module reads the environment.
Object.assign(process.env, testEnv, { DATABASE_URL: testDatabaseUrl().url });

const { default: db } = await import("@/server/db");
const { sql } = await import("drizzle-orm");

// Every test starts from empty tables.
beforeEach(async () => {
  const { rows } = await db.$client.query<{ tablename: string }>(
    "select tablename from pg_tables where schemaname = 'public'",
  );
  const tables = rows.map((r) => `"public"."${r.tablename}"`).join(", ");
  if (tables) await db.execute(sql.raw(`truncate ${tables} restart identity cascade`));
});

afterAll(async () => {
  await db.$client.end();
});
