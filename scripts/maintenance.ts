import { loadEnvConfig } from "@next/env";

// Runs the daily retention and safety rechecks locally (production uses Vercel Cron).
loadEnvConfig(process.cwd());

async function main() {
  const { runMaintenance } = await import("@/server/services/maintenance");
  const { default: db } = await import("@/server/db");
  try {
    console.log(await runMaintenance());
  } finally {
    await db.$client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
