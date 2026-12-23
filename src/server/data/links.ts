import "server-only";
import { and, eq, inArray, sql } from "drizzle-orm";
import { links, retiredSlugs } from "@/server/db/schema";
import type { Db, Tx } from "./workspaces";

export type NewLink = typeof links.$inferInsert;

// Serialises create and delete for one Domain + Slug, so a Retired slug can't slip back in.
export async function lockSlug(tx: Tx, domainId: string, slug: string) {
  await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${`${domainId}/${slug}`}, 0))`);
}

export async function isSlugRetired(tx: Db | Tx, domainId: string, slug: string) {
  const [row] = await tx
    .select({ slug: retiredSlugs.slug })
    .from(retiredSlugs)
    .where(and(eq(retiredSlugs.domainId, domainId), eq(retiredSlugs.slug, slug)));
  return Boolean(row);
}

export async function isSlugInUse(tx: Db | Tx, domainId: string, slug: string) {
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

export async function findWorkspaceLink(client: Db | Tx, workspaceId: string, id: string) {
  const [link] = await client
    .select()
    .from(links)
    .where(and(eq(links.id, id), eq(links.workspaceId, workspaceId)));
  return link;
}

export async function updateLinkRow(tx: Tx, id: string, values: Partial<NewLink>) {
  const [link] = await tx.update(links).set(values).where(eq(links.id, id)).returning();
  return link;
}

export async function retireAndDeleteLink(tx: Tx, link: { id: string; domainId: string; slug: string }) {
  await tx.insert(retiredSlugs).values({ domainId: link.domainId, slug: link.slug }).onConflictDoNothing();
  await tx.delete(links).where(eq(links.id, link.id));
}

/** The subset of ids that belong to the Workspace, with what deleting them needs. */
export async function findWorkspaceLinks(client: Db | Tx, workspaceId: string, ids: string[]) {
  if (ids.length === 0) return [];
  return client
    .select({ id: links.id, domainId: links.domainId, slug: links.slug })
    .from(links)
    .where(and(eq(links.workspaceId, workspaceId), inArray(links.id, ids)));
}

export async function setLinksStatus(tx: Tx, ids: string[], status: "active" | "paused") {
  await tx.update(links).set({ status }).where(inArray(links.id, ids));
}
