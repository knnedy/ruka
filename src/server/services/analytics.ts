import "server-only";
import { getSessionCookie } from "better-auth/cookies";
import { and, eq } from "drizzle-orm";
import { userAgent } from "next/server";
import { botReason } from "@/server/analytics/bots";
import { locationFrom } from "@/server/analytics/geo";
import { categorizeReferrer } from "@/server/analytics/referrers";
import { utcDay, visitorKey } from "@/server/analytics/visitors";
import { auth } from "@/server/auth/auth";
import db from "@/server/db";
import { analyticsEvents, members } from "@/server/db/schema";
import type { ResolvedLink } from "./redirects";

export type VisitRequest = { method: string; url: string; headers: Headers };

const UTM_MAX = 200;

function param(url: URL, name: string) {
  return url.searchParams.get(name)?.slice(0, UTM_MAX) || null;
}

function deviceType(type: string | undefined) {
  if (type === "mobile" || type === "tablet") return type;
  return type ? "other" : "desktop";
}

// Only consulted after the response, so the redirect never waits on the session.
async function isWorkspaceMember(headers: Headers, workspaceId: string) {
  if (!getSessionCookie(headers)) return false;
  const session = await auth.api.getSession({ headers, query: { disableRefresh: true } }).catch(() => null);
  if (!session) return false;
  const [member] = await db
    .select({ id: members.id })
    .from(members)
    .where(and(eq(members.userId, session.user.id), eq(members.workspaceId, workspaceId)));
  return Boolean(member);
}

export async function recordClick(input: { link: ResolvedLink; request: VisitRequest; occurredAt?: Date }) {
  const { link, request } = input;
  const occurredAt = input.occurredAt ?? new Date();
  const url = new URL(request.url);
  const agent = userAgent({ headers: request.headers });
  const reason = botReason(request.method, request.headers);
  const utmSource = param(url, "utm_source");
  const referrer = categorizeReferrer(request.headers.get("referer"), utmSource);

  const [event] = await db
    .insert(analyticsEvents)
    .values({
      kind: "click",
      occurredAt,
      workspaceId: link.workspaceId,
      linkId: link.id,
      surface: url.searchParams.get("qr") === "1" ? "qr" : "direct",
      ...locationFrom(request.headers),
      deviceType: deviceType(agent.device.type),
      browser: agent.browser.name ?? null,
      os: agent.os.name ?? null,
      referrerHost: referrer.host,
      referrerCategory: referrer.category,
      utmSource,
      utmMedium: param(url, "utm_medium"),
      utmCampaign: param(url, "utm_campaign"),
      utmTerm: param(url, "utm_term"),
      utmContent: param(url, "utm_content"),
      visitorKey: await visitorKey({ headers: request.headers, workspaceId: link.workspaceId, day: utcDay(occurredAt) }),
      isBot: reason !== null,
      botReason: reason,
      isOwner: await isWorkspaceMember(request.headers, link.workspaceId),
    })
    .returning();
  return event;
}

// Runs inside after(): one retry, then the Click is dropped and logged (spec: rare loss accepted).
export async function recordClickSafely(input: Parameters<typeof recordClick>[0]) {
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      return await recordClick(input);
    } catch (error) {
      if (attempt === 2) console.error("Click not recorded", { linkId: input.link.id, error });
    }
  }
}
