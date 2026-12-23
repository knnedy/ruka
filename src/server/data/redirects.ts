import "server-only";
import { and, eq, isNotNull, isNull, or } from "drizzle-orm";
import db from "@/server/db";
import { domains, links } from "@/server/db/schema";

// The hot path: one indexed query on hostname + Slug (both stored lowercase).
export async function findLinkForRedirect(hostname: string, slug: string) {
  const [row] = await db
    .select({
      id: links.id,
      workspaceId: links.workspaceId,
      slug: links.slug,
      destination: links.destination,
      status: links.status,
      expiresAt: links.expiresAt,
      passwordHash: links.passwordHash,
      redirectStatus: links.redirectStatus,
      flag: links.flag,
      flagReason: links.flagReason,
      title: links.title,
      previewTitle: links.previewTitle,
      previewDescription: links.previewDescription,
      createdAt: links.createdAt,
    })
    .from(links)
    .innerJoin(domains, eq(domains.id, links.domainId))
    // Custom Domains redirect only while connected; shared Domains (no Workspace) always do.
    .where(and(eq(domains.hostname, hostname), eq(links.slug, slug), isNull(domains.removedAt), or(isNull(domains.workspaceId), isNotNull(domains.verifiedAt))))
    .limit(1);
  return row;
}
