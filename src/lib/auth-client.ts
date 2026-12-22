import { createAuthClient } from "better-auth/react";

// Same-origin by default; Better Auth's API lives under /api/auth.
const authClient = createAuthClient();

export const { signUp, signIn, signOut, useSession, changePassword, revokeSession, revokeOtherSessions, deleteUser } = authClient;
