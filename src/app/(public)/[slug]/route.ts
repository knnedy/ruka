import { after } from "next/server";
import type { NextRequest } from "next/server";
import { recordClickSafely } from "@/server/services/analytics";
import { allowRedirect } from "@/server/services/rate-limits";
import { CONTINUE_COOKIE, resolveRedirect, type RedirectOutcome } from "@/server/services/redirects";
import { UNLOCK_COOKIE } from "@/server/services/unlock";
import { isPreviewFetcher, socialPreviewHtml } from "@/server/preview/social";

// Short Links resolve here (ADR 0008). App routes always take precedence over this segment.
const INTERSTITIAL: Record<Exclude<RedirectOutcome["kind"], "redirect" | "not_found">, string> = {
  password: "unlock",
  warning: "warning",
  blocked: "blocked",
  paused: "unavailable",
  expired: "expired",
};

// Never cached by browsers or CDNs: edits, pauses and blocks must apply on the next click.
const NO_STORE = { "Cache-Control": "private, no-store", "Referrer-Policy": "strict-origin-when-cross-origin" };

async function handle(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  if (!allowRedirect(request.headers)) {
    return new Response("Too many requests", { status: 429, headers: { ...NO_STORE, "Retry-After": "60" } });
  }
  const { slug } = await params;
  const outcome = await resolveRedirect({
    host: request.headers.get("host"),
    slug,
    unlockToken: request.cookies.get(UNLOCK_COOKIE)?.value,
    warningAccepted: request.cookies.get(CONTINUE_COOKIE)?.value === "1",
  });

  if (outcome.kind === "not_found") {
    // Route handlers can't render the 404 page, so a page does (with a 404 status).
    return new Response(null, { status: 302, headers: { ...NO_STORE, Location: `/${encodeURIComponent(slug)}/missing` } });
  }
  if (outcome.kind === "redirect") {
    // Recorded after the response is sent: the redirect never waits on analytics.
    const visit = { method: request.method, url: request.url, headers: new Headers(request.headers) };
    after(() => recordClickSafely({ link: outcome.link, request: visit }));
    // Chat apps get the Link's own preview card; everyone else goes straight through.
    if (outcome.preview && request.method === "GET" && isPreviewFetcher(request.headers.get("user-agent"))) {
      const html = socialPreviewHtml({ ...outcome.preview, shortUrl: `https://${request.headers.get("host")}/${outcome.link.slug}`, destination: outcome.destination });
      return new Response(html, { status: 200, headers: { ...NO_STORE, "Content-Type": "text/html; charset=utf-8" } });
    }
    return new Response(null, { status: outcome.status, headers: { ...NO_STORE, Location: outcome.destination } });
  }
  // Relative, so it resolves against whatever host the visitor used.
  const location = `/${outcome.slug}/${INTERSTITIAL[outcome.kind]}`;
  return new Response(null, { status: 302, headers: { ...NO_STORE, Location: location } });
}

export const GET = handle;
export const HEAD = handle;
