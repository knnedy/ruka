import "server-only";
import { and, eq } from "drizzle-orm";
import { normalizeSlug } from "@/lib/links/slug";
import { scopedIpHash, utcDay } from "@/server/analytics/visitors";
import { findLinkForRedirect } from "@/server/data/redirects";
import db from "@/server/db";
import { linkReports } from "@/server/db/schema";
import { AppError } from "@/server/errors";
import { checkRateLimit } from "./rate-limits";

export type LinkInspection = {
  slug: string;
  shortUrl: string;
  destination: string | null;
  title: string | null;
  status: "active" | "paused" | "expired" | "password" | "warned" | "blocked";
  createdAt: Date;
};

function find(host: string | null, slug: string) {
  return findLinkForRedirect(host?.trim().toLowerCase() ?? "", normalizeSlug(slug));
}

async function limit(scope: string, headers: Headers, max: number, windowSeconds: number) {
  const result = await checkRateLimit(scope, headers, { limit: max, windowSeconds });
  if (!result.allowed) throw new AppError("limit_exceeded", "Too many requests. Try again in a little while.");
}

// The `+` inspector. Password and blocked Links keep their Destination hidden.
export async function inspectLink(input: { host: string | null; slug: string; headers: Headers }) {
  await limit("inspect", input.headers, 60, 60);
  const link = await find(input.host, input.slug);
  if (!link) return null;

  const status: LinkInspection["status"] =
    link.flag === "blocked" ? "blocked"
    : link.passwordHash ? "password"
    : link.status === "paused" ? "paused"
    : link.expiresAt && link.expiresAt.getTime() <= Date.now() ? "expired"
    : link.flag === "warned" ? "warned"
    : "active";
  const hidden = status === "blocked" || status === "password";
  return {
    slug: link.slug,
    shortUrl: `${input.host?.toLowerCase()}/${link.slug}`,
    destination: hidden ? null : link.destination,
    title: hidden ? null : link.title,
    status,
    createdAt: link.createdAt,
  } satisfies LinkInspection;
}

export const REPORT_REASONS = ["phishing", "malware", "spam", "illegal", "other"] as const;

export async function reportLink(input: {
  host: string | null;
  slug: string;
  reason: (typeof REPORT_REASONS)[number];
  details?: string;
  headers: Headers;
}) {
  await limit("report", input.headers, 5, 3600);
  const link = await find(input.host, input.slug);
  if (!link) throw new AppError("not_found", "That Link doesn't exist.");

  // Pseudonymous and per day: enough to collapse repeats, useless for tracking.
  const reporterKey = await scopedIpHash(`report:${link.id}`, input.headers, utcDay(new Date()));
  const [existing] = await db
    .select({ id: linkReports.id })
    .from(linkReports)
    .where(and(eq(linkReports.linkId, link.id), eq(linkReports.reporterKey, reporterKey), eq(linkReports.status, "open")));
  if (existing) return;

  await db.insert(linkReports).values({
    linkId: link.id,
    reason: input.reason,
    details: input.details?.trim().slice(0, 1000) || null,
    reporterKey,
  });
}
