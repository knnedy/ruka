import "server-only";
import { eq } from "drizzle-orm";
import { env } from "@/lib/env";
import db from "@/server/db";
import { domains } from "@/server/db/schema";

// The shared short Domain from config, created on first use (spec: configured in one place).
export async function getSharedDomain() {
  const hostname = env.NEXT_PUBLIC_SHORT_DOMAIN.toLowerCase();
  const [existing] = await db.select().from(domains).where(eq(domains.hostname, hostname));
  if (existing) return existing;
  await db.insert(domains).values({ hostname }).onConflictDoNothing();
  const [created] = await db.select().from(domains).where(eq(domains.hostname, hostname));
  return created;
}
