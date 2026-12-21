import "server-only";
import { getSessionCookie } from "better-auth/cookies";
import { and, asc, between, desc, eq, sql } from "drizzle-orm";
import { userAgent } from "next/server";
import { botReason } from "@/server/analytics/bots";
import { locationFrom } from "@/server/analytics/geo";
import { categorizeReferrer } from "@/server/analytics/referrers";
import { addClickToRollups, addPageClickToRollups, addPageViewToRollups } from "@/server/analytics/rollups";
import { utcDay, visitorKey } from "@/server/analytics/visitors";
import { auth } from "@/server/auth/auth";
import db from "@/server/db";
import type { Actor } from "@/server/auth/session";
import { findWorkspaceLink } from "@/server/data/links";
import { analyticsEvents, dailyLinkStats, members, pages } from "@/server/db/schema";
import { AppError } from "@/server/errors";
import { requireRole } from "./access";
import type { ResolvedLink } from "./redirects";

export type VisitRequest = { method: string; url: string; headers: Headers };

const UTM_MAX = 200;

function param(url: URL, name: string) {
  return url.searchParams.get(name)?.slice(0, UTM_MAX) || null;
}

function deviceType(type: string | undefined) {
  if (type === "mobile" || type === "tablet") return type;
  return type ? "other" : "desktop";
}

// Only consulted after the response, so the redirect never waits on the session.
async function isWorkspaceMember(headers: Headers, workspaceId: string) {
  if (!getSessionCookie(headers)) return false;
  const session = await auth.api.getSession({ headers, query: { disableRefresh: true } }).catch(() => null);
  if (!session) return false;
  const [member] = await db
    .select({ id: members.id })
    .from(members)
    .where(and(eq(members.userId, session.user.id), eq(members.workspaceId, workspaceId)));
  return Boolean(member);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// `?via=<pageId>` marks a Click from a Page's Link button; trusted only for the same Workspace.
async function viaPage(url: URL, workspaceId: string) {
  const id = url.searchParams.get("via");
  if (!id || !UUID.test(id)) return null;
  const [page] = await db.select({ id: pages.id }).from(pages).where(and(eq(pages.id, id), eq(pages.workspaceId, workspaceId)));
  return page?.id ?? null;
}

type VisitFields = Omit<typeof analyticsEvents.$inferInsert, "kind" | "workspaceId" | "occurredAt" | "linkId" | "pageId" | "viaPageId" | "surface"> & { visitorKey: string };

async function visitFields(request: VisitRequest, workspaceId: string, day: string): Promise<VisitFields> {
  const url = new URL(request.url);
  const agent = userAgent({ headers: request.headers });
  const reason = botReason(request.method, request.headers);
  const utmSource = param(url, "utm_source");
  const referrer = categorizeReferrer(request.headers.get("referer"), utmSource);
  return {
    ...locationFrom(request.headers),
    deviceType: deviceType(agent.device.type),
    browser: agent.browser.name ?? null,
    os: agent.os.name ?? null,
    referrerHost: referrer.host,
    referrerCategory: referrer.category,
    utmSource,
    utmMedium: param(url, "utm_medium"),
    utmCampaign: param(url, "utm_campaign"),
    utmTerm: param(url, "utm_term"),
    utmContent: param(url, "utm_content"),
    visitorKey: await visitorKey({ headers: request.headers, workspaceId, day }),
    isBot: reason !== null,
    botReason: reason,
    isOwner: await isWorkspaceMember(request.headers, workspaceId),
  };
}

export async function recordClick(input: { link: ResolvedLink; request: VisitRequest; occurredAt?: Date }) {
  const { link, request } = input;
  const occurredAt = input.occurredAt ?? new Date();
  const url = new URL(request.url);
  const day = utcDay(occurredAt);
  const viaPageId = await viaPage(url, link.workspaceId);
  const values = {
    kind: "click",
    occurredAt,
    workspaceId: link.workspaceId,
    linkId: link.id,
    viaPageId,
    surface: viaPageId ? "page" : url.searchParams.get("qr") === "1" ? "qr" : "direct",
    ...(await visitFields(request, link.workspaceId, day)),
  } satisfies typeof analyticsEvents.$inferInsert;

  // Event and rollups commit together, so a retry can never count a Click twice.
  const event = await db.transaction(async (tx) => {
    const [row] = await tx.insert(analyticsEvents).values(values).returning();
    await addClickToRollups(tx, row, day);
    await addPageClickToRollups(tx, row, day);
    return row;
  });
  return event;
}

export async function recordPageView(input: { page: { id: string; workspaceId: string }; request: VisitRequest; occurredAt?: Date }) {
  const occurredAt = input.occurredAt ?? new Date();
  const day = utcDay(occurredAt);
  const values = {
    kind: "page_view",
    occurredAt,
    workspaceId: input.page.workspaceId,
    pageId: input.page.id,
    ...(await visitFields(input.request, input.page.workspaceId, day)),
  } satisfies typeof analyticsEvents.$inferInsert;
  return db.transaction(async (tx) => {
    const [row] = await tx.insert(analyticsEvents).values(values).returning();
    await addPageViewToRollups(tx, row, day);
    return row;
  });
}

export async function recordPageViewSafely(input: Parameters<typeof recordPageView>[0]) {
  try {
    return await recordPageView(input);
  } catch (error) {
    console.error("Page view not recorded", { pageId: input.page.id, error });
  }
}

// Runs inside after(): one retry, then the Click is dropped and logged (spec: rare loss accepted).
export async function recordClickSafely(input: Parameters<typeof recordClick>[0]) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      return await recordClick(input);
    } catch (error) {
      if (attempt === 2) console.error("Click not recorded", { linkId: input.link.id, error });
    }
  }
}

export type StatsRange = { from: string; to: string; includeBots?: boolean };
type Breakdown = { value: string; clicks: number; visitors: number };

const BREAKDOWN_LIMIT = 10;

// Charts read daily rollups. Visitors over a range are the sum of daily uniques (keys rotate daily).
export async function getLinkStats(actor: Actor, linkId: string, range: StatsRange) {
  await requireRole(actor, "viewer");
  if (!(await findWorkspaceLink(db, actor.workspaceId, linkId))) {
    throw new AppError("not_found", "That Link doesn't exist.");
  }
  const clicks = range.includeBots
    ? sql<number>`sum(${dailyLinkStats.clicks} + ${dailyLinkStats.botClicks})::int`
    : sql<number>`sum(${dailyLinkStats.clicks})::int`;
  const visitors = sql<number>`sum(${dailyLinkStats.visitors})::int`;
  const inRange = and(eq(dailyLinkStats.linkId, linkId), between(dailyLinkStats.day, range.from, range.to));

  const timeseries = await db
    .select({ day: dailyLinkStats.day, clicks, visitors })
    .from(dailyLinkStats)
    .where(and(inRange, eq(dailyLinkStats.dimension, "total")))
    .groupBy(dailyLinkStats.day)
    .orderBy(asc(dailyLinkStats.day));

  const [totalsRow] = await db
    .select({ clicks, visitors, botClicks: sql<number>`sum(${dailyLinkStats.botClicks})::int` })
    .from(dailyLinkStats)
    .where(and(inRange, eq(dailyLinkStats.dimension, "total")));

  const grouped = await db
    .select({ dimension: dailyLinkStats.dimension, value: dailyLinkStats.value, clicks, visitors })
    .from(dailyLinkStats)
    .where(and(inRange, sql`${dailyLinkStats.dimension} <> 'total'`))
    .groupBy(dailyLinkStats.dimension, dailyLinkStats.value)
    .orderBy(desc(clicks), asc(dailyLinkStats.value));

  const breakdowns: Record<string, Breakdown[]> = {};
  for (const { dimension, value, clicks: c, visitors: v } of grouped) {
    const list = (breakdowns[dimension] ??= []);
    if (c > 0 && list.length < BREAKDOWN_LIMIT) list.push({ value, clicks: c, visitors: v });
  }

  return {
    totals: {
      clicks: totalsRow?.clicks ?? 0,
      visitors: totalsRow?.visitors ?? 0,
      botClicks: totalsRow?.botClicks ?? 0,
    },
    timeseries,
    breakdowns,
  };
}
