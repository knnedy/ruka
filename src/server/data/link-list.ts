import "server-only";
import { and, asc, desc, eq, gte, ilike, inArray, isNotNull, isNull, lte, or, sql, type SQL } from "drizzle-orm";
import db from "@/server/db";
import { dailyLinkStats } from "@/server/db/schema/analytics";
import { domains, links, linkTags, tags } from "@/server/db/schema/links";

export type LinkStatusFilter = "all" | "active" | "paused" | "expired";
export type LinkSort = "recent" | "clicks";

function escapeLike(term: string) {
  return term.replace(/[\\%_]/g, (c) => `\\${c}`);
}

function statusCondition(status: LinkStatusFilter, now: Date): SQL | undefined {
  const expired = and(isNotNull(links.expiresAt), lte(links.expiresAt, now));
  if (status === "expired") return expired;
  if (status === "paused") return eq(links.status, "paused");
  if (status === "active") return and(eq(links.status, "active"), or(isNull(links.expiresAt), sql`${links.expiresAt} > ${now}`));
  return undefined;
}

// Clicks per Link from the daily "total" rollups: all time and since `weekStart`.
function clickTotals(workspaceId: string, weekStart: string) {
  return db
    .select({
      linkId: dailyLinkStats.linkId,
      clicks: sql<number>`sum(${dailyLinkStats.clicks})::int`.as("clicks"),
      week: sql<number>`coalesce(sum(${dailyLinkStats.clicks}) filter (where ${dailyLinkStats.day} >= ${weekStart}), 0)::int`.as("week"),
    })
    .from(dailyLinkStats)
    .where(and(eq(dailyLinkStats.workspaceId, workspaceId), eq(dailyLinkStats.dimension, "total")))
    .groupBy(dailyLinkStats.linkId)
    .as("totals");
}

export async function queryLinks(input: {
  workspaceId: string;
  q?: string;
  status: LinkStatusFilter;
  tagId?: string;
  sort: LinkSort;
  limit: number;
  offset: number;
  now: Date;
  weekStart: string;
}) {
  const totals = clickTotals(input.workspaceId, input.weekStart);
  const term = input.q?.trim();
  const where = and(
    eq(links.workspaceId, input.workspaceId),
    statusCondition(input.status, input.now),
    term
      ? or(
          ilike(links.slug, `%${escapeLike(term)}%`),
          ilike(links.destination, `%${escapeLike(term)}%`),
          ilike(links.title, `%${escapeLike(term)}%`),
        )
      : undefined,
    input.tagId
      ? inArray(links.id, db.select({ id: linkTags.linkId }).from(linkTags).where(eq(linkTags.tagId, input.tagId)))
      : undefined,
  );
  const clicks = sql<number>`coalesce(${totals.clicks}, 0)`;

  const rows = await db
    .select({
      id: links.id,
      slug: links.slug,
      host: domains.hostname,
      destination: links.destination,
      title: links.title,
      status: links.status,
      expiresAt: links.expiresAt,
      hasPassword: sql<boolean>`${links.passwordHash} is not null`,
      flag: links.flag,
      createdAt: links.createdAt,
      clicks,
      weekClicks: sql<number>`coalesce(${totals.week}, 0)`,
      total: sql<number>`count(*) over ()::int`,
    })
    .from(links)
    .innerJoin(domains, eq(domains.id, links.domainId))
    .leftJoin(totals, eq(totals.linkId, links.id))
    .where(where)
    .orderBy(...(input.sort === "clicks" ? [desc(clicks), desc(links.createdAt)] : [desc(links.createdAt)]), asc(links.id))
    .limit(input.limit)
    .offset(input.offset);

  const tagRows = rows.length
    ? await db
        .select({ linkId: linkTags.linkId, id: tags.id, name: tags.name })
        .from(linkTags)
        .innerJoin(tags, eq(tags.id, linkTags.tagId))
        .where(inArray(linkTags.linkId, rows.map((r) => r.id)))
        .orderBy(asc(tags.name))
    : [];

  return { rows, tagRows };
}

export async function countLinksByStatus(workspaceId: string, now: Date) {
  const [row] = await db
    .select({
      all: sql<number>`count(*)::int`,
      active: sql<number>`count(*) filter (where ${statusCondition("active", now)})::int`,
      paused: sql<number>`count(*) filter (where ${statusCondition("paused", now)})::int`,
      expired: sql<number>`count(*) filter (where ${statusCondition("expired", now)})::int`,
    })
    .from(links)
    .where(eq(links.workspaceId, workspaceId));
  return row ?? { all: 0, active: 0, paused: 0, expired: 0 };
}

export async function sumWorkspaceClicks(workspaceId: string, from: string, to: string) {
  const [row] = await db
    .select({ clicks: sql<number>`coalesce(sum(${dailyLinkStats.clicks}), 0)::int` })
    .from(dailyLinkStats)
    .where(and(eq(dailyLinkStats.workspaceId, workspaceId), eq(dailyLinkStats.dimension, "total"), gte(dailyLinkStats.day, from), lte(dailyLinkStats.day, to)));
  return row?.clicks ?? 0;
}

// The busiest Link in a window and its biggest source (surface, then referrer).
export async function topLinkInWindow(workspaceId: string, from: string, to: string) {
  const inWindow = and(eq(dailyLinkStats.workspaceId, workspaceId), gte(dailyLinkStats.day, from), lte(dailyLinkStats.day, to));
  const clicks = sql<number>`sum(${dailyLinkStats.clicks})::int`;
  const [top] = await db
    .select({ linkId: dailyLinkStats.linkId, slug: links.slug, host: domains.hostname, clicks })
    .from(dailyLinkStats)
    .innerJoin(links, eq(links.id, dailyLinkStats.linkId))
    .innerJoin(domains, eq(domains.id, links.domainId))
    .where(and(inWindow, eq(dailyLinkStats.dimension, "total")))
    .groupBy(dailyLinkStats.linkId, links.slug, domains.hostname)
    .orderBy(desc(clicks))
    .limit(1);
  if (!top || top.clicks === 0) return null;

  const sources = await db
    .select({ dimension: dailyLinkStats.dimension, value: dailyLinkStats.value, clicks })
    .from(dailyLinkStats)
    .where(and(inWindow, eq(dailyLinkStats.linkId, top.linkId), inArray(dailyLinkStats.dimension, ["surface", "referrer_category", "referrer_host"])))
    .groupBy(dailyLinkStats.dimension, dailyLinkStats.value)
    .orderBy(desc(clicks));
  return { ...top, sources };
}

export async function listWorkspaceTags(workspaceId: string) {
  return db
    .select({ id: tags.id, name: tags.name, color: tags.color, count: sql<number>`count(${linkTags.linkId})::int` })
    .from(tags)
    .leftJoin(linkTags, eq(linkTags.tagId, tags.id))
    .where(eq(tags.workspaceId, workspaceId))
    .groupBy(tags.id)
    .orderBy(asc(tags.name));
}

/** Links matching a few typed letters, exact Slug first; the newest when nothing is typed. */
export async function searchLinkRows(workspaceId: string, term: string, limit: number) {
  const like = `%${escapeLike(term)}%`;
  return db
    .select({ id: links.id, slug: links.slug, host: domains.hostname, destination: links.destination, title: links.title, previewTitle: links.previewTitle, hasQr: sql<boolean>`${links.qrStyle} is not null` })
    .from(links)
    .innerJoin(domains, eq(domains.id, links.domainId))
    .where(and(eq(links.workspaceId, workspaceId), term ? or(ilike(links.slug, like), ilike(links.destination, like), ilike(links.title, like), ilike(links.previewTitle, like)) : undefined))
    .orderBy(...(term ? [sql`${links.slug} = ${term.toLowerCase()} desc`, sql`${links.slug} ilike ${`${escapeLike(term)}%`} desc`, sql`length(${links.slug})`] : []), desc(links.createdAt))
    .limit(limit);
}
