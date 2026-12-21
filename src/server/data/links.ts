import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { links, retiredSlugs } from "@/server/db/schema";
import type { Tx } from "./workspaces";

export type NewLink = typeof links.$inferInsert;

// Serialises create and delete for one Domain + Slug, so a Retired slug can't slip back in.
export async function lockSlug(tx: Tx, domainId: string, slug: string) {
  await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${`${domainId}/${slug}`}, 0))`);
}

export async function isSlugRetired(tx: Tx, domainId: string, slug: string) {
  const [row] = await tx
    .select({ slug: retiredSlugs.slug })
    .from(retiredSlugs)
    .where(and(eq(retiredSlugs.domainId, domainId), eq(retiredSlugs.slug, slug)));
  return Boolean(row);
}

export async function isSlugInUse(tx: Tx, domainId: string, slug: string) {
  const [row] = await tx
    .select({ id: links.id })
    .from(links)
    .where(and(eq(links.domainId, domainId), eq(links.slug, slug)));
  return Boolean(row);
}

export async function insertLink(tx: Tx, values: NewLink) {
  const [link] = await tx.insert(links).values(values).returning();
  return link;
}
