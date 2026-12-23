import "server-only";
import { and, isNull, lt, sql } from "drizzle-orm";
import { utcDay } from "@/server/analytics/visitors";
import db from "@/server/db";
import {
  analyticsEvents,
  dailyLinkStats,
  dailyPageStats,
  dailyVisitors,
  links,
  rateLimitBuckets,
  visitorKeySecrets,
} from "@/server/db/schema";
import { checkThreat } from "./safety";

// Retention promised in ADR 0002, inside the CNIL audience-measurement limits.
export const RETENTION = { eventMonths: 13, rollupMonths: 25 } as const;
const BATCH = 5_000;
const RECHECK_BATCH = 200;

export function monthsBefore(now: Date, months: number) {
  const d = new Date(now);
  d.setUTCMonth(d.getUTCMonth() - months);
  return d;
}

// Batched so a large purge never holds one long lock on the events table.
async function purgeEvents(before: Date) {
  let deleted = 0;
  for (;;) {
    const result = await db.execute(sql`
      delete from ${analyticsEvents} where ${analyticsEvents.id} in (
        select ${analyticsEvents.id} from ${analyticsEvents}
        where ${analyticsEvents.occurredAt} < ${before} limit ${BATCH})`);
    deleted += result.rowCount ?? 0;
    if ((result.rowCount ?? 0) < BATCH) return deleted;
  }
}

// Fail-open Links get the threat check they missed (spec: fail open, then recheck).
async function recheckLinks() {
  const pending = await db
    .select({ id: links.id, destination: links.destination })
    .from(links)
    .where(isNull(links.safetyCheckedAt))
    .limit(RECHECK_BATCH);
  let rechecked = 0;
  for (const link of pending) {
    const verdict = await checkThreat(link.destination);
    if (verdict === "unknown") continue;
    const flag = verdict === "block" ? "blocked" : verdict === "warn" ? "warned" : undefined;
    await db
      .update(links)
      .set({
        safetyCheckedAt: new Date(),
        ...(flag && { flag, flaggedAt: new Date(), flagReason: "Flagged by the threat check" }),
      })
      .where(and(sql`${links.id} = ${link.id}`, isNull(links.safetyCheckedAt)));
    rechecked += 1;
  }
  return rechecked;
}

export async function runMaintenance(now = new Date()) {
  const today = utcDay(now);
  const rollupCutoff = utcDay(monthsBefore(now, RETENTION.rollupMonths));

  const eventsDeleted = await purgeEvents(monthsBefore(now, RETENTION.eventMonths));
  const linkRollups = await db.delete(dailyLinkStats).where(lt(dailyLinkStats.day, rollupCutoff));
  const pageRollups = await db.delete(dailyPageStats).where(lt(dailyPageStats.day, rollupCutoff));
  await db.delete(visitorKeySecrets).where(lt(visitorKeySecrets.day, today));
  await db.delete(dailyVisitors).where(lt(dailyVisitors.day, today));
  await db.delete(rateLimitBuckets).where(lt(rateLimitBuckets.windowStart, new Date(now.getTime() - 86_400_000)));

  return {
    eventsDeleted,
    rollupsDeleted: (linkRollups.rowCount ?? 0) + (pageRollups.rowCount ?? 0),
    linksRechecked: await recheckLinks(),
  };
}
