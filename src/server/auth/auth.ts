import "server-only";
import db from "@/server/db";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { env } from "@/lib/env";

export const auth = betterAuth({
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  database: drizzleAdapter(db, {
    provider: "pg",
    usePlural: true,
  }),
  emailAndPassword: {
    enabled: true,
  },
  advanced: {
    database: {
      generateId: false,
    },
  },
  databaseHooks: {
    session: {
      // Never store raw IP addresses; rate limiting still reads them from the request.
      create: { before: async (session) => ({ data: { ...session, ipAddress: null } }) },
    },
  },
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
