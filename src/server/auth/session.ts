import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { ensurePersonalWorkspace, listMemberships } from "@/server/services/workspaces";
import { auth } from "./auth";

export const ACTIVE_WORKSPACE_COOKIE = "ruka_workspace";

export type MemberRole = "owner" | "editor" | "viewer";

// Who is acting and in which Workspace; every service takes one (ADR 0009).
export type Actor = { userId: string; workspaceId: string; role: MemberRole };

// One session lookup per request, however many components ask.
export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }));

export async function requireSession() {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  return session;
}

// The signed-in user's active Workspace; the cookie is only trusted if they are a member (ADR 0010).
export const requireMember = cache(async () => {
  const { user } = await requireSession();
  let memberships = await listMemberships(user.id);
  if (memberships.length === 0) {
    await ensurePersonalWorkspace(user);
    memberships = await listMemberships(user.id);
  }
  const wanted = (await cookies()).get(ACTIVE_WORKSPACE_COOKIE)?.value;
  const active = memberships.find((m) => m.workspaceId === wanted) ?? memberships[0];
  const actor: Actor = { userId: user.id, workspaceId: active.workspaceId, role: active.role };
  return { user, actor, workspace: { id: active.workspaceId, name: active.workspaceName }, memberships };
});
