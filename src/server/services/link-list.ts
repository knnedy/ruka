import "server-only";
import type { Actor } from "@/server/auth/session";
import {
  countLinksByStatus,
  listWorkspaceTags,
  queryLinks,
  sumWorkspaceClicks,
  topLinkInWindow,
  type LinkSort,
  type LinkStatusFilter,
} from "@/server/data/link-list";
import { and, desc, eq } from "drizzle-orm";
import db from "@/server/db";
import { links } from "@/server/db/schema";
import { requireRole } from "./access";

export const LINKS_PAGE_SIZE = 50;

/** UTC calendar day, `days` before `now`. Rollups are keyed by UTC day. */
function dayBefore(now: Date, days: number) {
  return new Date(now.getTime() - days * 86_400_000).toISOString().slice(0, 10);
}

export type LinkListQuery = { q?: string; status?: LinkStatusFilter; tagId?: string; sort?: LinkSort; page?: number };

export async function listLinks(actor: Actor, query: LinkListQuery = {}, now = new Date()) {
  await requireRole(actor, "viewer");
  const page = Math.max(1, Math.floor(query.page ?? 1));
  const { rows, tagRows } = await queryLinks({
    workspaceId: actor.workspaceId,
    q: query.q,
    status: query.status ?? "all",
    tagId: query.tagId,
    sort: query.sort ?? "recent",
    limit: LINKS_PAGE_SIZE,
    offset: (page - 1) * LINKS_PAGE_SIZE,
    now,
    weekStart: dayBefore(now, 6),
  });
  const counts = await countLinksByStatus(actor.workspaceId, now);
  return {
    links: rows.map((row) => ({
      ...row,
      expired: row.expiresAt !== null && row.expiresAt.getTime() <= now.getTime(),
      tags: tagRows.filter((t) => t.linkId === row.id).map(({ id, name }) => ({ id, name })),
    })),
    total: rows[0]?.total ?? 0,
    page,
    pageSize: LINKS_PAGE_SIZE,
    counts,
  };
}

export type LinkSource =
  | { kind: "qr" }
  | { kind: "host"; host: string }
  | { kind: "category"; category: string }
  | null;

/** The facts behind the one-line summary on the Links page: last 7 days against the 7 before. */
export async function getLinksSummary(actor: Actor, now = new Date()) {
  await requireRole(actor, "viewer");
  const [thisFrom, today, prevFrom, prevTo] = [dayBefore(now, 6), dayBefore(now, 0), dayBefore(now, 13), dayBefore(now, 7)];
  const [week, previousWeek, top] = await Promise.all([
    sumWorkspaceClicks(actor.workspaceId, thisFrom, today),
    sumWorkspaceClicks(actor.workspaceId, prevFrom, prevTo),
    topLinkInWindow(actor.workspaceId, thisFrom, today),
  ]);

  let source: LinkSource = null;
  if (top) {
    const qr = top.sources.find((s) => s.dimension === "surface" && s.value === "qr")?.clicks ?? 0;
    const host = top.sources.find((s) => s.dimension === "referrer_host" && s.value !== "");
    const category = top.sources.find((s) => s.dimension === "referrer_category");
    if (qr * 2 > top.clicks) source = { kind: "qr" };
    else if (host && host.clicks * 2 > top.clicks) source = { kind: "host", host: host.value };
    else if (category && category.clicks * 2 > top.clicks) source = { kind: "category", category: category.value };
  }

  return {
    week,
    previousWeek,
    change: previousWeek > 0 ? Math.round(((week - previousWeek) / previousWeek) * 100) : null,
    topLink: top && top.clicks * 2 > week ? { slug: top.slug, host: top.host, clicks: top.clicks, source } : null,
  };
}

export async function listTags(actor: Actor) {
  await requireRole(actor, "viewer");
  return listWorkspaceTags(actor.workspaceId);
}

/** Links for pickers (Page editor): newest first, with whether each still redirects. */
export async function listLinkOptions(actor: Actor, now = new Date()) {
  await requireRole(actor, "viewer");
  const rows = await db
    .select({ id: links.id, slug: links.slug, destination: links.destination, title: links.title, previewTitle: links.previewTitle, status: links.status, expiresAt: links.expiresAt, flag: links.flag })
    .from(links)
    .where(and(eq(links.workspaceId, actor.workspaceId)))
    .orderBy(desc(links.createdAt))
    .limit(500);
  return rows.map((l) => ({ id: l.id, slug: l.slug, destination: l.destination, title: l.title ?? l.previewTitle, active: l.status === "active" && l.flag !== "blocked" && !(l.expiresAt && l.expiresAt <= now) }));
}

export async function countWorkspaceLinks(actor: Actor) {
  await requireRole(actor, "viewer");
  return (await countLinksByStatus(actor.workspaceId, new Date())).all;
}
