import "server-only";
import { and, asc, eq, gt, gte, or } from "drizzle-orm";
import db from "@/server/db";
import { analyticsEvents, domains, links } from "@/server/db/schema";

export type ClickCursor = { at: Date; id: string };

/** People's Clicks oldest first (bots and owner visits left out, as Stats does), a page at a time. */
export async function clickExportRows(input: { workspaceId: string; linkId?: string; from: Date; after?: ClickCursor; limit: number }) {
  const e = analyticsEvents;
  return db
    .select({
      id: e.id,
      at: e.occurredAt,
      host: domains.hostname,
      slug: links.slug,
      surface: e.surface,
      referrerHost: e.referrerHost,
      referrerCategory: e.referrerCategory,
      country: e.country,
      region: e.region,
      city: e.city,
      device: e.deviceType,
      browser: e.browser,
      os: e.os,
      utmSource: e.utmSource,
      utmMedium: e.utmMedium,
      utmCampaign: e.utmCampaign,
      utmTerm: e.utmTerm,
      utmContent: e.utmContent,
    })
    .from(e)
    .innerJoin(links, eq(links.id, e.linkId))
    .innerJoin(domains, eq(domains.id, links.domainId))
    .where(
      and(
        eq(e.workspaceId, input.workspaceId),
        eq(e.kind, "click"),
        eq(e.isBot, false),
        eq(e.isOwner, false),
        gte(e.occurredAt, input.from),
        input.linkId ? eq(e.linkId, input.linkId) : undefined,
        input.after ? or(gt(e.occurredAt, input.after.at), and(eq(e.occurredAt, input.after.at), gt(e.id, input.after.id))) : undefined,
      ),
    )
    .orderBy(asc(e.occurredAt), asc(e.id))
    .limit(input.limit);
}

