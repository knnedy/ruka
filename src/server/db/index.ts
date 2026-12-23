import "server-only";
import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { env } from "@/lib/env";
import * as schema from "./schema";

// One pool per instance; Vercel closes idle connections before suspending it (ADR 0007).
const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: 5,
  idleTimeoutMillis: 5_000,
});
attachDatabasePool(pool);

const db = drizzle({ client: pool, schema, casing: "snake_case" });

export default db;
