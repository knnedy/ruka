import "server-only";
import { and, eq } from "drizzle-orm";
import type { Actor, MemberRole } from "@/server/auth/session";
import db from "@/server/db";
import { members } from "@/server/db/schema";
import { AppError } from "@/server/errors";

const RANK: Record<MemberRole, number> = { viewer: 0, editor: 1, owner: 2 };

// Checks the database, never the actor object alone: membership may have changed (ADR 0009).
export async function requireRole(actor: Actor, minimum: MemberRole) {
  const [member] = await db
    .select({ role: members.role })
    .from(members)
    .where(and(eq(members.userId, actor.userId), eq(members.workspaceId, actor.workspaceId)));
  if (!member || RANK[member.role] < RANK[minimum]) {
    throw new AppError("forbidden", "You don't have permission to do that in this Workspace.");
  }
  return member.role;
}
