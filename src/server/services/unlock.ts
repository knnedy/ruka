import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { verifyPassword } from "better-auth/crypto";
import { env } from "@/lib/env";
import { normalizeSlug } from "@/lib/links/slug";
import { findLinkForRedirect } from "@/server/data/redirects";
import { AppError } from "@/server/errors";
import { checkRateLimit } from "./rate-limits";

export const UNLOCK_COOKIE = "ruka_unlock";
export const UNLOCK_TTL_SECONDS = 3600;
const ATTEMPTS = { limit: 10, windowSeconds: 15 * 60 };

type Lockable = { id: string; passwordHash: string | null };

// Bound to the current password hash, so changing the password revokes every unlock.
function sign(link: Lockable, expires: number) {
  return createHmac("sha256", env.BETTER_AUTH_SECRET)
    .update(`ruka:link-unlock|${link.id}|${link.passwordHash}|${expires}`)
    .digest("base64url");
}

export function verifyUnlockToken(token: string | null | undefined, link: Lockable, now = Date.now()) {
  if (!token || !link.passwordHash) return false;
  const [expiresText, signature] = token.split(".");
  const expires = Number(expiresText);
  if (!Number.isFinite(expires) || expires * 1000 <= now || !signature) return false;
  const expected = Buffer.from(sign(link, expires));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export async function unlockLink(input: { host: string | null; slug: string; password: string; headers: Headers; now?: Date }) {
  const now = input.now ?? new Date();
  const slug = normalizeSlug(input.slug);
  const link = await findLinkForRedirect(input.host?.toLowerCase() ?? "", slug);
  if (!link?.passwordHash) throw new AppError("not_found", "That Link doesn't exist.");

  const limit = await checkRateLimit(`unlock:${link.id}`, input.headers, { ...ATTEMPTS, now });
  if (!limit.allowed) {
    throw new AppError("limit_exceeded", `Too many attempts. Try again in ${Math.ceil(limit.retryAfterSeconds / 60)} minutes.`);
  }
  if (!(await verifyPassword({ hash: link.passwordHash, password: input.password }))) {
    throw new AppError("invalid", "That password isn't right.", { password: ["That password isn't right."] });
  }
  const expires = Math.floor(now.getTime() / 1000) + UNLOCK_TTL_SECONDS;
  return { slug, token: `${expires}.${sign(link, expires)}`, maxAge: UNLOCK_TTL_SECONDS };
}
