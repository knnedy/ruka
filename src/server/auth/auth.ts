import "server-only";
import db from "@/server/db";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { env } from "@/lib/env";
import { lanHosts } from "@/lib/dev-origins";
import { ensurePersonalWorkspace } from "@/server/services/workspaces";
import { deleteAccountData } from "@/server/services/account";
import { PASSWORD_MAX, PASSWORD_MIN } from "@/lib/auth/password";

export const auth = betterAuth({
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  // Dev only: sign-in from a phone on the LAN sends that address as its Origin.
  trustedOrigins: env.NODE_ENV === "development" ? lanHosts().map((h) => `http://${h}:${new URL(env.BETTER_AUTH_URL).port || "3000"}`) : [],
  database: drizzleAdapter(db, {
    provider: "pg",
    usePlural: true,
  }),
  user: {
    // Ruka's own data goes first: Slugs are retired before anything is deleted (ADR 0004, 0012).
    deleteUser: { enabled: true, beforeDelete: async (user) => { await deleteAccountData(user.id); } },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: PASSWORD_MIN,
    maxPasswordLength: PASSWORD_MAX,
  },
  // The e2e suite signs up many users from one IP; production always keeps the limit.
  rateLimit: env.AUTH_RATE_LIMIT === "off" && process.env.VERCEL_ENV !== "production" ? { enabled: false } : undefined,
  advanced: {
    database: {
      generateId: false,
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Runs after sign-up commits; requireMember() retries if this fails (ADR 0010).
        after: async (user) => {
          try {
            await ensurePersonalWorkspace(user);
          } catch (error) {
            console.error("Personal Workspace bootstrap failed", error);
          }
        },
      },
    },
    session: {
      // Never store raw IP addresses; rate limiting still reads them from the request.
      create: { before: async (session) => ({ data: { ...session, ipAddress: null } }) },
    },
  },
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
