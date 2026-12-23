import "server-only";
import type { Actor } from "@/server/auth/session";
import { csvLine } from "@/lib/csv/csv";
import { clickExportRows, type ClickCursor } from "@/server/data/exports";
import { queryLinks } from "@/server/data/link-list";
import { requireRole } from "./access";
import { getLink } from "./links";
import { monthsBefore, RETENTION } from "./maintenance";

const PAGE = 1_000;
const iso = (d: Date | null) => (d ? d.toISOString() : "");

// The first four columns are the ones import reads, so an export imports straight back in.
export const LINK_COLUMNS = ["Destination", "Slug", "Title", "Tags", "Short link", "Status", "Clicks", "Password", "Expires", "Created"];

/** Every Link in the Workspace as CSV lines, newest first, a page at a time. */
export async function* exportLinksCsv(actor: Actor, now = new Date()) {
  await requireRole(actor, "viewer");
  yield csvLine(LINK_COLUMNS);
  for (let offset = 0; ; offset += PAGE) {
    const { rows, tagRows } = await queryLinks({ workspaceId: actor.workspaceId, status: "all", sort: "recent", limit: PAGE, offset, now, weekStart: now.toISOString().slice(0, 10) });
    for (const l of rows) {
      const tags = tagRows.filter((t) => t.linkId === l.id).map((t) => t.name).join(", ");
      const status = l.flag === "blocked" ? "blocked" : l.status === "paused" ? "paused" : l.expiresAt && l.expiresAt <= now ? "expired" : "active";
      yield csvLine([l.destination, l.slug, l.title, tags, `https://${l.host}/${l.slug}`, status, l.clicks, l.hasPassword ? "yes" : "no", iso(l.expiresAt), iso(l.createdAt)]);
    }
    if (rows.length < PAGE) return;
  }
}

export const CLICK_COLUMNS = ["Time (UTC)", "Short link", "Via", "Source", "Source type", "Country", "Region", "City", "Device", "Browser", "OS", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];

/** People's Clicks within retention, for the Workspace or one of its Links, oldest first. */
export async function* exportClicksCsv(actor: Actor, linkId?: string, now = new Date()) {
  await requireRole(actor, "viewer");
  if (linkId) await getLink(actor, linkId);
  yield csvLine(CLICK_COLUMNS);
  const from = monthsBefore(now, RETENTION.eventMonths);
  let after: ClickCursor | undefined;
  for (;;) {
    const rows = await clickExportRows({ workspaceId: actor.workspaceId, linkId, from, after, limit: PAGE });
    for (const c of rows) {
      yield csvLine([iso(c.at), `https://${c.host}/${c.slug}`, c.surface, c.referrerHost, c.referrerCategory, c.country, c.region, c.city, c.device, c.browser, c.os, c.utmSource, c.utmMedium, c.utmCampaign, c.utmTerm, c.utmContent]);
    }
    if (rows.length < PAGE) return;
    after = { at: rows[rows.length - 1].at, id: rows[rows.length - 1].id };
  }
}
