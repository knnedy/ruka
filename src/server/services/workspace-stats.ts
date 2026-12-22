import "server-only";
import { asc, eq } from "drizzle-orm";
import { percentOf, shapeSeries, statsWindow, type StatsQuery } from "@/lib/links/link-stats";
import { trendOf, withViews } from "@/lib/links/workspace-stats";
import { readDocument } from "./pages";
import type { Actor } from "@/server/auth/session";
import db from "@/server/db";
import {
  clickHeat, clickScope, clickSeries, clickSeriesByLink, clickTotals, pageActivity, recentClicks, topLinks, viewSeries,
} from "@/server/data/link-stats";
import { pages } from "@/server/db/schema";
import { requireRole } from "./access";
import { breakdownsFor, recentView } from "./link-details";

/** Everything the workspace Stats screen shows, for one range and set of filters. */
export async function getWorkspaceStats(actor: Actor, query: StatsQuery, now = new Date()) {
  await requireRole(actor, "viewer");
  const target = { workspaceId: actor.workspaceId };
  const win = statsWindow(query.range, now);
  const scope = clickScope(target, win.from, win.to, query.filters);
  const prevScope = clickScope(target, win.prevFrom, win.from, query.filters);
  // The weekly pattern needs a full week even when the range is a day.
  const heatScope = query.range === "24h" ? clickScope(target, new Date(win.to.getTime() - 7 * 86_400_000), win.to, query.filters) : scope;

  const [totals, previous, rows, prevRows, views, prevViews, heat, recent, top, activity, pageRows, breakdowns] = await Promise.all([
    clickTotals(scope),
    clickTotals(prevScope),
    clickSeries(scope, win.unit),
    clickSeries(prevScope, win.unit),
    viewSeries(actor.workspaceId, win.from, win.to, win.unit),
    viewSeries(actor.workspaceId, win.prevFrom, win.from, win.unit),
    clickHeat(heatScope),
    recentClicks(target),
    topLinks(scope),
    pageActivity(actor.workspaceId, win.from, win.to),
    db.select({ id: pages.id, handle: pages.handle, name: pages.name, publishedAt: pages.publishedAt, draft: pages.draft, published: pages.published })
      .from(pages).where(eq(pages.workspaceId, actor.workspaceId)).orderBy(asc(pages.createdAt)),
    breakdownsFor(scope),
  ]);

  const ids = top.rows.map((r) => r.linkId);
  const [trendRows, prevTrendRows] = await Promise.all([clickSeriesByLink(scope, ids, win.unit), clickSeriesByLink(prevScope, ids, win.unit)]);
  const links = top.rows.map((r) => {
    const before = prevTrendRows.filter((t) => t.linkId === r.linkId).reduce((s, t) => s + t.clicks, 0);
    return { ...r, direct: r.clicks - r.qr - r.bio, previous: before, trend: trendOf(win, trendRows.filter((t) => t.linkId === r.linkId)) };
  });

  const viewTotal = views.reduce((s, v) => s + v.views, 0);
  const prevViewTotal = prevViews.reduce((s, v) => s + v.views, 0);

  // The busiest Page leads; the others are counted but not itemised.
  const viewsBy = new Map(activity.views.map((v) => [v.pageId, v.n]));
  const ranked = [...pageRows].sort((a, b) => (viewsBy.get(b.id) ?? 0) - (viewsBy.get(a.id) ?? 0));
  const lead = ranked[0];
  const bio = lead ? (() => {
    const doc = readDocument(lead.published ?? lead.draft);
    const taps = activity.taps.filter((t) => t.pageId === lead.id).sort((a, b) => b.n - a.n);
    const clicks = taps.reduce((s, t) => s + t.n, 0);
    const v = viewsBy.get(lead.id) ?? 0;
    return {
      id: lead.id,
      handle: lead.handle,
      name: lead.name,
      live: lead.publishedAt !== null,
      views: v,
      clicks,
      rate: percentOf(clicks, v),
      others: pageRows.length - 1,
      buttons: taps.slice(0, 5).map((t) => {
        const block = doc.blocks.find((b) => b.type === "link" && b.linkId === t.linkId);
        return { linkId: t.linkId, label: block?.type === "link" && block.label ? block.label : "A removed button", clicks: t.n };
      }),
    };
  })() : null;

  return {
    window: { range: query.range, unit: win.unit },
    totals: { ...totals, views: viewTotal },
    previous: { ...previous, views: prevViewTotal },
    series: withViews(win, shapeSeries(win, rows, prevRows), views, prevViews),
    heat,
    breakdowns,
    top: { links, distinct: top.distinct },
    bio,
    recent: recent.map(recentView),
  };
}

export type WorkspaceStats = Awaited<ReturnType<typeof getWorkspaceStats>>;
