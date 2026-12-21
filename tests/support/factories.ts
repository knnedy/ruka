import { auth } from "@/server/auth/auth";
import type { Actor } from "@/server/auth/session";
import { listMemberships } from "@/server/services/workspaces";

let counter = 0;

// Signs up through Better Auth, so the personal Workspace hook runs as in production.
export async function createMember(name = "Test User") {
  counter += 1;
  const email = `user${counter}-${Date.now()}@ruka.test`;
  const { user } = await auth.api.signUpEmail({ body: { name, email, password: "test-password-1" } });
  const [membership] = await listMemberships(user.id);
  const actor: Actor = { userId: user.id, workspaceId: membership.workspaceId, role: membership.role };
  return { user, actor };
}
