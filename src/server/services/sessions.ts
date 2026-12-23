import "server-only";
import { and, desc, eq, gt } from "drizzle-orm";
import { headers } from "next/headers";
import { describeDevice } from "@/lib/settings/device";
import { auth } from "@/server/auth/auth";
import db from "@/server/db";
import { accounts, sessions } from "@/server/db/schema";
import { AppError } from "@/server/errors";

/** Where the user is signed in, newest first. Tokens never leave the server. */
export async function listDevices(userId: string, currentSessionId: string, now = new Date()) {
  const rows = await db
    .select({ id: sessions.id, userAgent: sessions.userAgent, createdAt: sessions.createdAt, updatedAt: sessions.updatedAt })
    .from(sessions)
    .where(and(eq(sessions.userId, userId), gt(sessions.expiresAt, now)))
    .orderBy(desc(sessions.updatedAt));
  return rows
    .map((r) => ({ id: r.id, ...describeDevice(r.userAgent), current: r.id === currentSessionId, signedInAt: r.createdAt, lastUsedAt: r.updatedAt }))
    .sort((a, b) => Number(b.current) - Number(a.current));
}

/** Signs one of the user's other devices out, through Better Auth. */
export async function signOutDevice(userId: string, sessionId: string) {
  const [row] = await db.select({ token: sessions.token }).from(sessions).where(and(eq(sessions.id, sessionId), eq(sessions.userId, userId)));
  if (!row) throw new AppError("not_found", "That device is already signed out.");
  await auth.api.revokeSession({ headers: await headers(), body: { token: row.token } });
}

export async function passwordChangedAt(userId: string) {
  const [row] = await db.select({ at: accounts.updatedAt }).from(accounts).where(and(eq(accounts.userId, userId), eq(accounts.providerId, "credential")));
  return row?.at ?? null;
}
