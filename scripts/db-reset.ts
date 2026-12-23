import { loadEnvConfig } from "@next/env";
import { Client } from "pg";

// Local-only: drops every table, type and migration record. Refuses non-local hosts.
loadEnvConfig(process.cwd());
const url = process.env.DATABASE_URL_DIRECT ?? process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");

const host = new URL(url).hostname;
if (!["localhost", "127.0.0.1", "[::1]"].includes(host) || process.env.NODE_ENV === "production") {
  throw new Error(`Refusing to reset non-local database host "${host}"`);
}

async function main(url: string) {
  const client = new Client({ connectionString: url });
  await client.connect();
  try {
    await client.query("DROP SCHEMA IF EXISTS drizzle CASCADE");
    await client.query("DROP SCHEMA public CASCADE");
    await client.query("CREATE SCHEMA public");
  } finally {
    await client.end();
  }
  console.log(`Reset database on ${host}. Run pnpm db:migrate next.`);
}

main(url).catch((error) => {
  console.error(error);
  process.exit(1);
});
