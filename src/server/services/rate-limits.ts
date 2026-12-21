import "server-only";
import { createHmac, randomBytes } from "node:crypto";
import { sql } from "drizzle-orm";
import { clientIp, scopedIpHash, utcDay } from "@/server/analytics/visitors";
import db from "@/server/db";
import { rateLimitBuckets } from "@/server/db/schema";

type Options = { limit: number; windowSeconds: number; now?: Date };
export type RateLimitResult = { allowed: boolean; retryAfterSeconds: number };

// Fixed-window limit in Postgres, for low-volume endpoints. Keys never contain an IP.
export async function checkRateLimit(scope: string, headers: Headers, options: Options): Promise<RateLimitResult> {
  const now = options.now ?? new Date();
  const windowMs = options.windowSeconds * 1000;
  const windowStart = new Date(Math.floor(now.getTime() / windowMs) * windowMs);
  const key = `${scope}:${await scopedIpHash(scope, headers, utcDay(now))}`;

  const [row] = await db
    .insert(rateLimitBuckets)
    .values({ key, windowStart, count: 1 })
    .onConflictDoUpdate({
      target: [rateLimitBuckets.key, rateLimitBuckets.windowStart],
      set: { count: sql`${rateLimitBuckets.count} + 1` },
    })
    .returning({ count: rateLimitBuckets.count });

  const retryAfterSeconds = Math.ceil((windowStart.getTime() + windowMs - now.getTime()) / 1000);
  return { allowed: row.count <= options.limit, retryAfterSeconds };
}

// Redirects use a per-instance limiter instead: a database write per Click would slow every redirect.
const REDIRECT_LIMIT_PER_MINUTE = 300;
const processKey = randomBytes(32);
let redirectWindow = 0;
let redirectCounts = new Map<string, number>();

export function allowRedirect(headers: Headers, now = Date.now()) {
  const window = Math.floor(now / 60_000);
  if (window !== redirectWindow) {
    redirectWindow = window;
    redirectCounts = new Map();
  }
  const key = createHmac("sha256", processKey).update(clientIp(headers)).digest("base64url");
  const count = (redirectCounts.get(key) ?? 0) + 1;
  redirectCounts.set(key, count);
  return count <= REDIRECT_LIMIT_PER_MINUTE;
}
