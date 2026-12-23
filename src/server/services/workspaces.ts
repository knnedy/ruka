import "server-only";
import db from "@/server/db";
import { createWorkspaceWithOwner, listMemberships, lockUser } from "@/server/data/workspaces";

export function personalWorkspaceName(userName: string) {
  const first = userName.trim().split(/\s+/)[0];
  return first ? `${first}'s workspace` : "My workspace";
}

// Idempotent and safe to call concurrently: creates a Workspace only if the user has none (ADR 0010).
export async function ensurePersonalWorkspace(user: { id: string; name: string }) {
  return db.transaction(async (tx) => {
    await lockUser(tx, user.id);
    const existing = await listMemberships(user.id, tx);
    if (existing.length > 0) return { created: false, workspaceId: existing[0].workspaceId };
    const workspace = await createWorkspaceWithOwner(tx, {
      name: personalWorkspaceName(user.name),
      userId: user.id,
    });
    return { created: true, workspaceId: workspace.id };
  });
}

export { listMemberships };
