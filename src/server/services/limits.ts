import "server-only";
import { eq, sql } from "drizzle-orm";
import type { Tx } from "@/server/data/workspaces";
import { usageCounters, workspaces } from "@/server/db/schema";
import { AppError } from "@/server/errors";

// Every limit in one place. They only stop abuse; paid plans can change them later.
// Limits restrict creating and editing, never redirects (spec: permanence).
export const LIMITS = {
  linksPerDay: 100,
  linksPerDayEstablished: 500,
  establishedAfterDays: 30,
  pagesPerWorkspace: 3,
  customDomainsPerWorkspace: 1,
  uploadMaxBytes: 5 * 1024 * 1024,
  importMaxRows: 5_000,
  importMaxBytes: 2 * 1024 * 1024,
  // Its own allowance, so moving from another tool works in one go (decided 2026-12-23).
  importLinksPerDay: 5_000,
} as const;

const utcToday = sql`(now() at time zone 'utc')::date`;

export async function dailyLinkAllowance(tx: Tx, workspaceId: string) {
  const [workspace] = await tx
    .select({ createdAt: workspaces.createdAt })
    .from(workspaces)
    .where(eq(workspaces.id, workspaceId));
  const ageDays = (Date.now() - workspace.createdAt.getTime()) / 86_400_000;
  return ageDays > LIMITS.establishedAfterDays ? LIMITS.linksPerDayEstablished : LIMITS.linksPerDay;
}

// Counts one use inside the caller's transaction; if that transaction fails, nothing is used.
export async function consumeDaily(tx: Tx, workspaceId: string, metric: string, allowance: number) {
  const [row] = await tx
    .insert(usageCounters)
    .values({ workspaceId, metric, day: utcToday as unknown as string, count: 1 })
    .onConflictDoUpdate({
      target: [usageCounters.workspaceId, usageCounters.metric, usageCounters.day],
      set: { count: sql`${usageCounters.count} + 1` },
    })
    .returning({ count: usageCounters.count });
  if (row.count > allowance) {
    throw new AppError(
      "limit_exceeded",
      `You've reached today's limit of ${allowance} new Links. Existing Links keep working.`,
    );
  }
}
