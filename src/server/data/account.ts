import "server-only";
import { and, eq, inArray, ne, sql } from "drizzle-orm";
import db from "@/server/db";
import { domains, links, members, retiredSlugs, uploads, users, workspaces } from "@/server/db/schema";
import type { Tx } from "./workspaces";

/** Workspaces the user owns with no other owner; they go when the user does. */
export async function soleOwnedWorkspaces(tx: Tx, userId: string) {
  const owned = await tx.select({ id: members.workspaceId }).from(members).where(and(eq(members.userId, userId), eq(members.role, "owner")));
  if (owned.length === 0) return [];
  const others = await tx
    .select({ id: members.workspaceId })
    .from(members)
    .where(and(inArray(members.workspaceId, owned.map((o) => o.id)), eq(members.role, "owner"), ne(members.userId, userId)));
  const shared = new Set(others.map((o) => o.id));
  return owned.map((o) => o.id).filter((id) => !shared.has(id));
}

/**
 * Deletes a Workspace and everything in it; returns the storage keys of its uploads.
 * Slugs on shared Domains are retired first; its own Domains go with it (ADR 0012).
 */
export async function deleteWorkspaceRows(tx: Tx, workspaceId: string) {
  const files = await tx.select({ key: uploads.storageKey }).from(uploads).where(eq(uploads.workspaceId, workspaceId));
  await tx.execute(sql`
    insert into ${retiredSlugs} (domain_id, slug)
    select l.domain_id, l.slug from ${links} l join ${domains} d on d.id = l.domain_id
    where l.workspace_id = ${workspaceId} and d.workspace_id is null
    on conflict do nothing`);
  await tx.delete(links).where(eq(links.workspaceId, workspaceId));
  const own = tx.select({ id: domains.id }).from(domains).where(eq(domains.workspaceId, workspaceId));
  await tx.delete(retiredSlugs).where(inArray(retiredSlugs.domainId, own));
  await tx.delete(workspaces).where(eq(workspaces.id, workspaceId));
  return files.map((f) => f.key);
}


export async function updateUserRow(userId: string, values: { name?: string; image?: string | null }) {
  await db.update(users).set({ ...values, updatedAt: new Date() }).where(eq(users.id, userId));
}
