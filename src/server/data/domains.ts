import "server-only";
import { and, count, eq, isNull, sql } from "drizzle-orm";
import db from "@/server/db";
import { domains, links, retiredSlugs } from "@/server/db/schema";
import type { Tx } from "./workspaces";

export type DomainRow = typeof domains.$inferSelect;

export async function findDomainByHostname(hostname: string, client: typeof db | Tx = db) {
  const [row] = await client.select().from(domains).where(eq(domains.hostname, hostname));
  return row;
}

export async function findWorkspaceDomain(workspaceId: string, id: string) {
  const [row] = await db.select().from(domains).where(and(eq(domains.id, id), eq(domains.workspaceId, workspaceId), isNull(domains.removedAt)));
  return row;
}

/** The Workspace's custom Domains (not removed), oldest first, with how many Links each has. */
export async function listWorkspaceDomains(workspaceId: string) {
  const n = db.$with("n").as(db.select({ domainId: links.domainId, links: count().as("links") }).from(links).where(eq(links.workspaceId, workspaceId)).groupBy(links.domainId));
  return db
    .with(n)
    .select({ domain: domains, links: sql<number>`coalesce(${n.links}, 0)::int` })
    .from(domains)
    .leftJoin(n, eq(n.domainId, domains.id))
    .where(and(eq(domains.workspaceId, workspaceId), isNull(domains.removedAt)))
    .orderBy(domains.createdAt);
}

export async function countLinksOnDomain(workspaceId: string, domainId: string) {
  const [row] = await db.select({ n: count() }).from(links).where(and(eq(links.workspaceId, workspaceId), eq(links.domainId, domainId)));
  return row?.n ?? 0;
}

export async function insertOrClaimDomain(tx: Tx, values: { hostname: string; workspaceId: string; verificationToken: string }) {
  const [row] = await tx
    .insert(domains)
    .values(values)
    .onConflictDoUpdate({
      target: domains.hostname,
      set: { workspaceId: values.workspaceId, verificationToken: values.verificationToken, verifiedAt: null, removedAt: null, lastCheckedAt: null, isDefault: false, rootMode: "page", rootPageId: null, rootLinkId: null, createdAt: new Date() },
    })
    .returning();
  return row;
}

export async function updateDomainRow(client: typeof db | Tx, id: string, values: Partial<typeof domains.$inferInsert>) {
  const [row] = await client.update(domains).set(values).where(eq(domains.id, id)).returning();
  return row;
}

export async function clearDefaultDomain(tx: Tx, workspaceId: string) {
  await tx.update(domains).set({ isDefault: false }).where(and(eq(domains.workspaceId, workspaceId), eq(domains.isDefault, true)));
}

/** The connected custom Domain new Links use, if the Workspace picked one. */
export async function findDefaultDomain(workspaceId: string) {
  const [row] = await db
    .select()
    .from(domains)
    .where(and(eq(domains.workspaceId, workspaceId), eq(domains.isDefault, true), isNull(domains.removedAt), sql`${domains.verifiedAt} is not null`));
  return row;
}

/** Retires every Slug on the Domain and deletes its Links; the Domain row stays (ADR 0012). */
export async function retireDomainLinks(tx: Tx, workspaceId: string, domainId: string) {
  await tx.execute(sql`
    insert into ${retiredSlugs} (domain_id, slug)
    select domain_id, slug from ${links} where workspace_id = ${workspaceId} and domain_id = ${domainId}
    on conflict do nothing`);
  await tx.delete(links).where(and(eq(links.workspaceId, workspaceId), eq(links.domainId, domainId)));
}

/** What a custom Domain opens at its root, for the public route. */
export async function findDomainRoot(hostname: string) {
  const [row] = await db
    .select({ mode: domains.rootMode, pageId: domains.rootPageId, linkId: domains.rootLinkId, workspaceId: domains.workspaceId })
    .from(domains)
    .where(and(eq(domains.hostname, hostname), isNull(domains.removedAt), sql`${domains.verifiedAt} is not null`, sql`${domains.workspaceId} is not null`));
  return row;
}

export async function hostnameOf(domainId: string) {
  const [row] = await db.select({ hostname: domains.hostname }).from(domains).where(eq(domains.id, domainId));
  return row?.hostname ?? "";
}
