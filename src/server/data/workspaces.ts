import "server-only";
import { asc, eq, sql } from "drizzle-orm";
import db from "@/server/db";
import { members, workspaces } from "@/server/db/schema";

export type Db = typeof db;
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

export async function listMemberships(userId: string, client: Db | Tx = db) {
  return client
    .select({ workspaceId: workspaces.id, workspaceName: workspaces.name, role: members.role })
    .from(members)
    .innerJoin(workspaces, eq(workspaces.id, members.workspaceId))
    .where(eq(members.userId, userId))
    .orderBy(asc(members.createdAt));
}

export async function createWorkspaceWithOwner(tx: Tx, input: { name: string; userId: string }) {
  const [workspace] = await tx.insert(workspaces).values({ name: input.name }).returning();
  await tx.insert(members).values({ workspaceId: workspace.id, userId: input.userId, role: "owner" });
  return workspace;
}

// Serialises Workspace bootstrap per user for the rest of the transaction.
export async function lockUser(tx: Tx, userId: string) {
  await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${userId}, 0))`);
}

export async function renameWorkspaceRow(workspaceId: string, name: string) {
  await db.update(workspaces).set({ name, updatedAt: new Date() }).where(eq(workspaces.id, workspaceId));
}
