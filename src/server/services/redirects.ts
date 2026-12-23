import "server-only";
import { normalizeSlug, SLUG_MAX } from "@/lib/links/slug";
import { findLinkForRedirect } from "@/server/data/redirects";
import { verifyUnlockToken } from "./unlock";

// Set when a visitor chooses to continue past a warning; scoped to that Link's path.
export const CONTINUE_COOKIE = "ruka_continue";

export type RedirectRequest = {
  host: string | null;
  slug: string;
  // Read by the route from the visitor's cookies.
  unlockToken?: string | null;
  warningAccepted?: boolean;
};

export type ResolvedLink = { id: string; workspaceId: string; slug: string };

// Gated outcomes carry the Slug only, never the Destination.
export type RedirectOutcome =
  | { kind: "redirect"; status: 301 | 302; destination: string; link: ResolvedLink; preview?: { title: string | null; description: string | null } }
  | { kind: "password" | "warning" | "blocked" | "paused" | "expired"; slug: string }
  | { kind: "not_found" };

const SLUG_SHAPE = /^[a-z0-9_-]+$/;

// Decides what a request for a Link gets. Never touches the auth session (spec: redirect path).
export async function resolveRedirect(request: RedirectRequest): Promise<RedirectOutcome> {
  const slug = normalizeSlug(request.slug);
  const hostname = request.host?.trim().toLowerCase();
  if (!hostname || slug.length > SLUG_MAX || !SLUG_SHAPE.test(slug)) return { kind: "not_found" };

  const link = await findLinkForRedirect(hostname, slug);
  if (!link) return { kind: "not_found" };

  if (link.flag === "blocked") return { kind: "blocked", slug };
  if (link.status === "paused") return { kind: "paused", slug };
  if (link.expiresAt && link.expiresAt.getTime() <= Date.now()) return { kind: "expired", slug };
  if (link.flag === "warned" && !request.warningAccepted) return { kind: "warning", slug };
  if (link.passwordHash && !verifyUnlockToken(request.unlockToken, link)) return { kind: "password", slug };

  return {
    kind: "redirect",
    status: link.redirectStatus === 301 ? 301 : 302,
    destination: link.destination,
    link: { id: link.id, workspaceId: link.workspaceId, slug: link.slug },
    ...(link.previewTitle || link.previewDescription
      ? { preview: { title: link.previewTitle, description: link.previewDescription } }
      : {}),
  };
}

// Only warned Links show their Destination on the warning page; blocked ones never do.
export async function getWarning(request: { host: string | null; slug: string }) {
  const slug = normalizeSlug(request.slug);
  const link = await findLinkForRedirect(request.host?.trim().toLowerCase() ?? "", slug);
  if (!link || link.flag !== "warned") return null;
  return { slug, destination: link.destination, reason: link.flagReason };
}
