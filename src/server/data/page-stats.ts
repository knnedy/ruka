import "server-only";
import { and, between, eq, gte, inArray, isNotNull, lt, sql } from "drizzle-orm";
import db from "@/server/db";
import { analyticsEvents, dailyPageStats } from "@/server/db/schema";
import type { BlockStatRow, PageDayRow } from "@/lib/pages/block-stats";

const day = sql<string>`to_char(${analyticsEvents.occurredAt} at time zone 'UTC', 'YYYY-MM-DD')`;

/** Human Clicks made from a Page, per Link and UTC day. Owners and bots never count. */
export async function pageClicksByLinkDay(workspaceId: string, pageId: string, from: Date, to: Date): Promise<BlockStatRow[]> {
  const rows = await db
    .select({ linkId: analyticsEvents.linkId, day, clicks: sql<number>`count(*)::int` })
    .from(analyticsEvents)
    .where(and(
      eq(analyticsEvents.viaPageId, pageId),
      eq(analyticsEvents.workspaceId, workspaceId),
      eq(analyticsEvents.kind, "click"),
      eq(analyticsEvents.isBot, false),
      eq(analyticsEvents.isOwner, false),
      isNotNull(analyticsEvents.linkId),
      gte(analyticsEvents.occurredAt, from),
      lt(analyticsEvents.occurredAt, to),
    ))
    .groupBy(analyticsEvents.linkId, day);
  return rows.map((r) => ({ linkId: r.linkId as string, day: r.day, clicks: r.clicks }));
}

/** Daily Page views and Clicks from the rollups, for several Pages at once. */
export async function pageTotalsByDay(workspaceId: string, pageIds: string[], from: string, to: string): Promise<PageDayRow[]> {
  if (!pageIds.length) return [];
  return db
    .select({ pageId: dailyPageStats.pageId, day: dailyPageStats.day, views: dailyPageStats.views, clicks: dailyPageStats.clicks })
    .from(dailyPageStats)
    .where(and(
      eq(dailyPageStats.workspaceId, workspaceId),
      inArray(dailyPageStats.pageId, pageIds),
      eq(dailyPageStats.dimension, "total"),
      between(dailyPageStats.day, from, to),
    ));
}
