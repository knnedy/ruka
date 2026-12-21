import "server-only";
import { sql } from "drizzle-orm";
import type { Tx } from "@/server/data/workspaces";
import { analyticsEvents, dailyLinkStats, dailyVisitors } from "@/server/db/schema";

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
