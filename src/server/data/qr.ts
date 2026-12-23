import "server-only";
import { and, desc, eq, exists, inArray, isNotNull, or, sql } from "drizzle-orm";
import db from "@/server/db";
import { analyticsEvents as e, domains, links } from "@/server/db/schema";
import type { QrStyle } from "@/lib/qr/style";

const humanScan = and(eq(e.kind, "click"), eq(e.surface, "qr"), eq(e.isBot, false), eq(e.isOwner, false));

/** Links that are QR codes in use: styled in Ruka, or scanned at least once. */
export async function qrCodeLinks(workspaceId: string) {
  return db
    .select({ id: links.id, slug: links.slug, host: domains.hostname, destination: links.destination, title: links.title, previewTitle: links.previewTitle, qrStyle: links.qrStyle, createdAt: links.createdAt })
    .from(links)
    .innerJoin(domains, eq(domains.id, links.domainId))
    .where(and(
      eq(links.workspaceId, workspaceId),
      or(isNotNull(links.qrStyle), exists(db.select({ one: sql`1` }).from(e).where(and(eq(e.linkId, links.id), humanScan)))),
    ))
    .orderBy(desc(links.createdAt))
    .limit(200);
}

/** The newest human scan of each Link. */
export async function lastScans(linkIds: string[]) {
  if (!linkIds.length) return [];
  return db
    .select({ linkId: sql<string>`${e.linkId}`, at: sql<Date>`max(${e.occurredAt})` })
    .from(e)
    .where(and(inArray(e.linkId, linkIds), humanScan))
    .groupBy(e.linkId);
}

export async function setQrStyle(workspaceId: string, linkId: string, style: QrStyle) {
  const [row] = await db
    .update(links)
    .set({ qrStyle: style })
    .where(and(eq(links.id, linkId), eq(links.workspaceId, workspaceId)))
    .returning({ id: links.id });
  return row ?? null;
}
