import "server-only";
import { hostnameOf } from "@/server/data/domains";
import type { SQL } from "drizzle-orm";
import type { Actor } from "@/server/auth/session";
import { clickBreakdown, clickHeat, clickScope, clickSeries, clickTotals, recentClicks } from "@/server/data/link-stats";
import { getLinkTagNames } from "@/server/data/tags";
import {
  percentOf,
  shapeSeries,
  sourceLabel,
  statsWindow,
  type FilterKey,
  type SeriesPoint,
  type StatsQuery,
} from "@/lib/links/link-stats";
import { getLink } from "./links";

export type BreakdownItem = { value: string; label: string; clicks: number; share: number; country?: string | null };
export type Breakdown = { items: BreakdownItem[]; distinct: number };
export type RecentClick = { id: string; at: string; place: string | null; country: string | null; device: string | null; source: string; slug: string };

const countryNames = new Intl.DisplayNames(["en"], { type: "region" });
export function countryName(code: string) {
  try {
    return countryNames.of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
}

function label(key: FilterKey, value: string) {
  if (key === "source") return sourceLabel(value).label;
  if (key === "country") return countryName(value);
  if (key === "device") return ({ mobile: "Phone", desktop: "Computer", tablet: "Tablet" } as Record<string, string>)[value] ?? "Other";
  return value;
}

const BREAKDOWNS = ["source", "campaign", "country", "city", "browser", "os", "device"] as const satisfies FilterKey[];

/** The top values of every dimension, each with its share of all Clicks in scope. */
export async function breakdownsFor(scope: SQL) {
  const [totals, ...lists] = await Promise.all([clickTotals(scope), ...BREAKDOWNS.map((key) => clickBreakdown(scope, key))]);
  return Object.fromEntries(BREAKDOWNS.map((key, i) => {
    const { rows: top, distinct } = lists[i];
    return [key, {
      distinct,
      items: top.map((r) => ({ value: r.value, label: label(key, r.value), clicks: r.clicks, share: percentOf(r.clicks, totals.clicks), country: r.country })),
    }];
  })) as Record<(typeof BREAKDOWNS)[number], Breakdown>;
}

type RecentRow = Awaited<ReturnType<typeof recentClicks>>[number];
export function recentView(r: RecentRow): RecentClick {
  return {
    id: r.id,
    at: r.occurredAt.toISOString(),
    place: r.city ?? (r.country ? countryName(r.country) : null),
    country: r.country,
    device: r.os ?? (r.deviceType ? label("device", r.deviceType) : null),
    source: r.source,
    slug: r.slug,
  };
}

/** Everything the Link details screen shows, for one range and set of filters. */
export async function getLinkDetails(actor: Actor, id: string, query: StatsQuery, now = new Date()) {
  const link = await getLink(actor, id);
  const win = statsWindow(query.range, now);
  const scope = clickScope(id, win.from, win.to, query.filters);
  const prevScope = clickScope(id, win.prevFrom, win.from, query.filters);
  // The weekly pattern needs a full week even when the range is a day.
  const heatScope = query.range === "24h" ? clickScope(id, new Date(win.to.getTime() - 7 * 86_400_000), win.to, query.filters) : scope;

  const [host, tags, totals, previous, rows, prevRows, heat, recent, lastHour, breakdowns] = await Promise.all([
    hostnameOf(link.domainId),
    getLinkTagNames(id),
    clickTotals(scope),
    clickTotals(prevScope),
    clickSeries(scope, win.unit),
    clickSeries(prevScope, win.unit),
    clickHeat(heatScope),
    recentClicks(id),
    clickTotals(clickScope(id, new Date(now.getTime() - 3_600_000), now)),
    breakdownsFor(scope),
  ]);

  return {
    link,
    host,
    tags,
    window: { range: query.range, unit: win.unit },
    totals,
    previous,
    series: shapeSeries(win, rows, prevRows) satisfies SeriesPoint[],
    heat,
    breakdowns,
    lastHour: lastHour.clicks,
    recent: recent.map(recentView),
  };
}

export type LinkDetails = Awaited<ReturnType<typeof getLinkDetails>>;
