import "server-only";
import { sql } from "drizzle-orm";
import type { Tx } from "@/server/data/workspaces";
import { analyticsEvents, dailyLinkStats, dailyPageStats, dailyVisitors } from "@/server/db/schema";

type Event = typeof analyticsEvents.$inferSelect;
type Dimension = (typeof dailyLinkStats.$inferInsert)["dimension"];

// Values per dimension; region and city are prefixed with the country to stay unambiguous.
function dimensionValues(e: Event): [Dimension, string | null][] {
  return [
    ["total", ""],
    ["country", e.country],
    ["region", e.country && e.region ? `${e.country}/${e.region}` : null],
    ["city", e.country && e.city ? `${e.country}/${e.city}` : null],
    ["referrer_host", e.referrerHost],
    ["referrer_category", e.referrerCategory],
    ["device_type", e.deviceType],
    ["browser", e.browser],
    ["os", e.os],
    ["utm_source", e.utmSource],
    ["utm_medium", e.utmMedium],
    ["utm_campaign", e.utmCampaign],
    ["surface", e.surface],
  ];
}

// A visitor counts once per Link per day, in every dimension of their first Click that day.
export async function addClickToRollups(tx: Tx, event: Event, day: string) {
  if (event.isOwner || !event.linkId) return;
  let firstVisitToday = false;
  if (!event.isBot) {
    const inserted = await tx
      .insert(dailyVisitors)
      .values({ subjectId: event.linkId, day, visitorKey: event.visitorKey })
      .onConflictDoNothing()
      .returning({ day: dailyVisitors.day });
    firstVisitToday = inserted.length > 0;
  }

  const rows = dimensionValues(event)
    .filter((pair): pair is [Dimension, string] => pair[1] !== null)
    .map(([dimension, value]) => ({
      linkId: event.linkId!,
      workspaceId: event.workspaceId,
      day,
      dimension,
      value,
      clicks: event.isBot ? 0 : 1,
      visitors: firstVisitToday ? 1 : 0,
      botClicks: event.isBot ? 1 : 0,
    }));

  await tx
    .insert(dailyLinkStats)
    .values(rows)
    .onConflictDoUpdate({
      target: [dailyLinkStats.linkId, dailyLinkStats.day, dailyLinkStats.dimension, dailyLinkStats.value],
      set: {
        clicks: sql`${dailyLinkStats.clicks} + excluded.clicks`,
        visitors: sql`${dailyLinkStats.visitors} + excluded.visitors`,
        botClicks: sql`${dailyLinkStats.botClicks} + excluded.bot_clicks`,
      },
    });
}

// A Click on a Page's Link button also counts toward that Page's daily total.
export async function addPageClickToRollups(tx: Tx, event: Event, day: string) {
  if (event.isOwner || event.isBot || !event.viaPageId) return;
  await tx
    .insert(dailyPageStats)
    .values({ pageId: event.viaPageId, workspaceId: event.workspaceId, day, dimension: "total", value: "", clicks: 1 })
    .onConflictDoUpdate({
      target: [dailyPageStats.pageId, dailyPageStats.day, dailyPageStats.dimension, dailyPageStats.value],
      set: { clicks: sql`${dailyPageStats.clicks} + 1` },
    });
}

// Page views: same dimensions and visitor rule as Clicks, counted per Page.
export async function addPageViewToRollups(tx: Tx, event: Event, day: string) {
  if (event.isOwner || !event.pageId) return;
  let firstVisitToday = false;
  if (!event.isBot) {
    const inserted = await tx
      .insert(dailyVisitors)
      .values({ subjectId: event.pageId, day, visitorKey: event.visitorKey })
      .onConflictDoNothing()
      .returning({ day: dailyVisitors.day });
    firstVisitToday = inserted.length > 0;
  }
  const rows = dimensionValues(event)
    .filter((pair): pair is [Dimension, string] => pair[1] !== null && pair[0] !== "surface")
    .map(([dimension, value]) => ({
      pageId: event.pageId!,
      workspaceId: event.workspaceId,
      day,
      dimension,
      value,
      views: event.isBot ? 0 : 1,
      visitors: firstVisitToday ? 1 : 0,
      botViews: event.isBot ? 1 : 0,
    }));
  await tx
    .insert(dailyPageStats)
    .values(rows)
    .onConflictDoUpdate({
      target: [dailyPageStats.pageId, dailyPageStats.day, dailyPageStats.dimension, dailyPageStats.value],
      set: {
        views: sql`${dailyPageStats.views} + excluded.views`,
        visitors: sql`${dailyPageStats.visitors} + excluded.visitors`,
        botViews: sql`${dailyPageStats.botViews} + excluded.bot_views`,
      },
    });
}
