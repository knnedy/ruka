import { auth } from "@/server/auth/auth";
import type { Actor } from "@/server/auth/session";
import { listMemberships } from "@/server/services/workspaces";

let counter = 0;
export const TEST_PASSWORD = "test-password-1";

// Signs up through Better Auth, so the personal Workspace hook runs as in production.
export async function createMember(name = "Test User") {
  counter += 1;
  const email = `user${counter}-${Date.now()}@ruka.test`;
  const { user } = await auth.api.signUpEmail({ body: { name, email, password: TEST_PASSWORD } });
  const [membership] = await listMemberships(user.id);
  const actor: Actor = { userId: user.id, workspaceId: membership.workspaceId, role: membership.role };
  return { user, actor };
}

// A real signed-in session cookie for the user, as a browser would send it.
export async function sessionCookie(email: string) {
  const response = await auth.api.signInEmail({ body: { email, password: TEST_PASSWORD }, asResponse: true });
  return response.headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .join("; ");
}
