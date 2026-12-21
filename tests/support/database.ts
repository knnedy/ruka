import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client } from "pg";

// Drops and recreates a `_test` database, then applies every migration.
export async function recreateDatabase(url: string, name: string) {
  if (!name.endsWith("_test")) throw new Error(`Refusing to recreate "${name}"`);
  const admin = new URL(url);
  admin.pathname = "/postgres";

  const server = new Client({ connectionString: admin.toString() });
  await server.connect();
  await server.query(`drop database if exists "${name}" with (force)`);
  await server.query(`create database "${name}"`);
  await server.end();

  const client = new Client({ connectionString: url });
  await client.connect();
  await migrate(drizzle({ client }), { migrationsFolder: "./drizzle/migrations" });
  await client.end();
}
