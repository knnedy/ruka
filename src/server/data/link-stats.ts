import "server-only";
import { and, desc, eq, gte, inArray, isNotNull, lt, sql, type SQL } from "drizzle-orm";
import db from "@/server/db";
import { analyticsEvents as e, domains, links } from "@/server/db/schema";
import type { FilterKey, SeriesRow, StatsFilters } from "@/lib/links/link-stats";

// Facebook and Instagram send people through l./lm. hosts; those count as the site itself.
export const sourceExpr = sql<string>`case
  when ${e.surface} = 'qr' then 'qr'
  when ${e.surface} = 'page' then 'page'
  when ${e.referrerHost} is not null then regexp_replace(${e.referrerHost}, '^(www|m|l|lm|mobile)\\.', '')
  else 'direct' end`;

const FILTER_EXPR: Record<FilterKey, SQL> = {
  source: sourceExpr,
  country: sql`${e.country}`,
  city: sql`${e.city}`,
  browser: sql`${e.browser}`,
  os: sql`${e.os}`,
  device: sql`${e.deviceType}::text`,
  campaign: sql`${e.utmCampaign}`,
};

/** Whose Clicks: one Link's, or every Link in a Workspace. */
export type ClickTarget = string | { workspaceId: string };

/** Human Clicks in [from, to), narrowed by the filters. Bots and owners never count. */
export function clickScope(target: ClickTarget, from: Date, to: Date, filters: StatsFilters = {}) {
  const parts: SQL[] = [
    typeof target === "string" ? eq(e.linkId, target) : eq(e.workspaceId, target.workspaceId),
    eq(e.kind, "click"),
    eq(e.isBot, false),
    eq(e.isOwner, false),
    gte(e.occurredAt, from),
    lt(e.occurredAt, to),
  ];
  for (const [key, value] of Object.entries(filters) as [FilterKey, string][]) parts.push(sql`${FILTER_EXPR[key]} = ${value}`);
  return and(...parts) as SQL;
}

const utcDay = sql`to_char(${e.occurredAt} at time zone 'UTC', 'YYYY-MM-DD')`;
// Visitor keys rotate every UTC day, so a person counts once per day they clicked.
const people = sql<number>`count(distinct (${utcDay} || ${e.visitorKey}))::int`;
const clicks = sql<number>`count(*)::int`;
const qr = sql<number>`(count(*) filter (where ${e.surface} = 'qr'))::int`;
const bio = sql<number>`(count(*) filter (where ${e.surface} = 'page'))::int`;

export async function clickTotals(scope: SQL) {
  const [row] = await db.select({ clicks, people, qr, bio }).from(e).where(scope);
  return row ?? { clicks: 0, people: 0, qr: 0, bio: 0 };
}

export async function clickSeries(scope: SQL, unit: "hour" | "day"): Promise<SeriesRow[]> {
  const bucket = unit === "day" ? utcDay : sql`to_char(${e.occurredAt} at time zone 'UTC', 'YYYY-MM-DD"T"HH24')`;
  return db
    .select({ bucket: sql<string>`${bucket}`, clicks, people, qr, bio })
    .from(e)
    .where(scope)
    .groupBy(bucket);
}

export type BreakdownRow = { value: string; clicks: number; country?: string | null };

/** The top values of one dimension, plus how many different values there were. */
export async function clickBreakdown(scope: SQL, key: FilterKey, limit = 6): Promise<{ rows: BreakdownRow[]; distinct: number }> {
  const expr = FILTER_EXPR[key];
  const where = and(scope, sql`${expr} is not null`);
  const country = key === "city" ? sql<string | null>`min(${e.country})` : sql<null>`null`;
  const [rows, [count]] = await Promise.all([
    db
      .select({ value: sql<string>`${expr}`, clicks, country })
      .from(e)
      .where(where)
      .groupBy(expr)
      .orderBy(desc(clicks), sql`${expr}`)
      .limit(limit),
    db.select({ n: sql<number>`count(distinct ${expr})::int` }).from(e).where(where),
  ]);
  return { rows, distinct: count?.n ?? 0 };
}

/** Clicks per UTC hour of the week, index = weekday (Sunday 0) * 24 + hour. */
export async function clickHeat(scope: SQL): Promise<number[]> {
  const dow = sql<number>`extract(dow from ${e.occurredAt} at time zone 'UTC')::int`;
  const hour = sql<number>`extract(hour from ${e.occurredAt} at time zone 'UTC')::int`;
  const rows = await db.select({ dow, hour, clicks }).from(e).where(scope).groupBy(dow, hour);
  const week = new Array<number>(168).fill(0);
  for (const r of rows) week[r.dow * 24 + r.hour] = r.clicks;
  return week;
}

export async function recentClicks(target: ClickTarget, limit = 6) {
  return db
    .select({
      id: e.id,
      slug: links.slug,
      occurredAt: e.occurredAt,
      city: e.city,
      country: e.country,
      deviceType: e.deviceType,
      os: e.os,
      source: sourceExpr,
    })
    .from(e)
    .innerJoin(links, eq(links.id, e.linkId))
    .where(and(
      typeof target === "string" ? eq(e.linkId, target) : eq(e.workspaceId, target.workspaceId),
      eq(e.kind, "click"), eq(e.isBot, false), eq(e.isOwner, false), isNotNull(e.occurredAt),
    ))
    .orderBy(desc(e.occurredAt))
    .limit(limit);
}

/** The most-clicked Links in scope, with how their Clicks split by surface. */
export async function topLinks(scope: SQL, limit = 6) {
  const where = and(scope, isNotNull(e.linkId));
  const [rows, [count]] = await Promise.all([
    db
      .select({ linkId: sql<string>`${e.linkId}`, slug: links.slug, host: domains.hostname, destination: links.destination, title: links.title, clicks, qr, bio })
      .from(e)
      .innerJoin(links, eq(links.id, e.linkId))
      .innerJoin(domains, eq(domains.id, links.domainId))
      .where(where)
      .groupBy(e.linkId, links.slug, domains.hostname, links.destination, links.title)
      .orderBy(desc(clicks), links.slug)
      .limit(limit),
    db.select({ n: sql<number>`count(distinct ${e.linkId})::int` }).from(e).where(where),
  ]);
  return { rows, distinct: count?.n ?? 0 };
}

/** Clicks per Link and bucket, for the given Links only. */
export async function clickSeriesByLink(scope: SQL, linkIds: string[], unit: "hour" | "day") {
  if (!linkIds.length) return [];
  const bucket = unit === "day" ? utcDay : sql`to_char(${e.occurredAt} at time zone 'UTC', 'YYYY-MM-DD"T"HH24')`;
  return db
    .select({ linkId: sql<string>`${e.linkId}`, bucket: sql<string>`${bucket}`, clicks })
    .from(e)
    .where(and(scope, inArray(e.linkId, linkIds)))
    .groupBy(e.linkId, bucket);
}

const viewScope = (workspaceId: string, from: Date, to: Date) => and(
  eq(e.workspaceId, workspaceId), eq(e.kind, "page_view"), eq(e.isBot, false), eq(e.isOwner, false),
  gte(e.occurredAt, from), lt(e.occurredAt, to),
);

/** Human Page views per bucket across a Workspace's Pages. */
export async function viewSeries(workspaceId: string, from: Date, to: Date, unit: "hour" | "day") {
  const bucket = unit === "day" ? utcDay : sql`to_char(${e.occurredAt} at time zone 'UTC', 'YYYY-MM-DD"T"HH24')`;
  return db.select({ bucket: sql<string>`${bucket}`, views: clicks }).from(e).where(viewScope(workspaceId, from, to)).groupBy(bucket);
}

/** Views per Page, and Clicks made from each Page, in [from, to). */
export async function pageActivity(workspaceId: string, from: Date, to: Date) {
  const [views, taps] = await Promise.all([
    db.select({ pageId: sql<string>`${e.pageId}`, n: clicks }).from(e).where(viewScope(workspaceId, from, to)).groupBy(e.pageId),
    db.select({ pageId: sql<string>`${e.viaPageId}`, linkId: sql<string>`${e.linkId}`, n: clicks })
      .from(e)
      .where(and(clickScope({ workspaceId }, from, to), isNotNull(e.viaPageId)))
      .groupBy(e.viaPageId, e.linkId),
  ]);
  return { views, taps };
}
