import "server-only";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { domainRecords, normalizeHostname, type DnsRecord } from "@/lib/domains/hostname";
import { env } from "@/lib/env";
import type { Actor } from "@/server/auth/session";
import db from "@/server/db";
import { domains, links, pages } from "@/server/db/schema";
import {
  clearDefaultDomain,
  countLinksOnDomain,
  findDomainRoot,
  findDefaultDomain,
  findDomainByHostname,
  findWorkspaceDomain,
  insertOrClaimDomain,
  listWorkspaceDomains,
  retireDomainLinks,
  updateDomainRow,
  type DomainRow,
} from "@/server/data/domains";
import { AppError } from "@/server/errors";
import { domainHost, txtRecords } from "@/server/integrations/domain-host";
import { requireRole } from "./access";

// The shared short Domain from config, created on first use (spec: configured in one place).
export async function getSharedDomain() {
  const hostname = env.NEXT_PUBLIC_SHORT_DOMAIN.toLowerCase();
  const existing = await findDomainByHostname(hostname);
  if (existing) return existing;
  await db.insert(domains).values({ hostname }).onConflictDoNothing();
  return (await findDomainByHostname(hostname))!;
}

/** The Domain new Links go on: the Workspace's connected default, else the shared one. */
export async function getDefaultDomain(workspaceId: string) {
  return (await findDefaultDomain(workspaceId)) ?? (await getSharedDomain());
}

export type DomainStatus = "pending" | "connected";
export type DomainView = {
  id: string; hostname: string; status: DomainStatus; isDefault: boolean; links: number;
  createdAt: Date; verifiedAt: Date | null; lastCheckedAt: Date | null;
  root: { mode: "page" | "link" | "none"; pageId: string | null; linkId: string | null };
  records: DnsRecord[];
};

function view(d: DomainRow, n: number): DomainView {
  return {
    id: d.id, hostname: d.hostname, status: d.verifiedAt ? "connected" : "pending", isDefault: d.isDefault, links: n,
    createdAt: d.createdAt, verifiedAt: d.verifiedAt, lastCheckedAt: d.lastCheckedAt,
    root: { mode: d.rootMode, pageId: d.rootPageId, linkId: d.rootLinkId },
    records: domainRecords(d.hostname, d.verificationToken ?? "", domainHost.target),
  };
}

export async function listDomains(actor: Actor) {
  await requireRole(actor, "viewer");
  const shared = await getSharedDomain();
  const rows = await listWorkspaceDomains(actor.workspaceId);
  const sharedLinks = await countLinksOnDomain(actor.workspaceId, shared.id);
  const custom = rows.map((r) => view(r.domain, r.links));
  return { shared: { hostname: shared.hostname, links: sharedLinks, isDefault: !custom.some((c) => c.isDefault && c.status === "connected") }, custom };
}

const token = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");

/** Claims a hostname for the Workspace. An unverified claim elsewhere can be taken over: the first to verify keeps it. */
export async function addDomain(actor: Actor, raw: string) {
  await requireRole(actor, "editor");
  const blocked = [env.NEXT_PUBLIC_SHORT_DOMAIN, new URL(env.BETTER_AUTH_URL).hostname, "vercel.app", "localhost"];
  const check = normalizeHostname(raw, blocked);
  if (!check.ok) throw new AppError("invalid", check.message, { hostname: [check.message] });
  const hostname = check.hostname;

  const existing = await findDomainByHostname(hostname);
  if (existing && !existing.removedAt) {
    if (existing.workspaceId === actor.workspaceId) throw new AppError("conflict", "You've already added that one.", { hostname: ["You've already added that one."] });
    if (existing.workspaceId === null || existing.verifiedAt) throw new AppError("conflict", "Another workspace is using that domain.", { hostname: ["Another workspace is using that domain."] });
  }
  const attached = await domainHost.add(hostname);
  if (!attached.ok) throw new AppError("conflict", attached.message, { hostname: [attached.message] });
  const row = await db.transaction((tx) => insertOrClaimDomain(tx, { hostname, workspaceId: actor.workspaceId, verificationToken: token() }));
  return view(row, 0);
}

/** Looks up the records; the Domain connects once both are in place. */
export async function checkDomain(actor: Actor, id: string, now = new Date()) {
  await requireRole(actor, "editor");
  const d = await findWorkspaceDomain(actor.workspaceId, id);
  if (!d) throw new AppError("not_found", "That domain isn't in this workspace.");
  if (d.verifiedAt) return { domain: view(d, await countLinksOnDomain(actor.workspaceId, d.id)), found: { routing: true, ownership: true } };
  const [txt, routing] = await Promise.all([txtRecords(`_ruka.${d.hostname}`), domainHost.configured(d.hostname)]);
  const ownership = txt.includes(`ruka-verify=${d.verificationToken}`);
  const verifiedAt = ownership && routing ? now : null;
  const row = await updateDomainRow(db, d.id, { lastCheckedAt: now, verifiedAt });
  return { domain: view(row, 0), found: { routing, ownership } };
}

/** Picks the Domain new Links use; null goes back to the shared Domain. */
export async function setDefaultDomain(actor: Actor, id: string | null) {
  await requireRole(actor, "editor");
  if (id) {
    const d = await findWorkspaceDomain(actor.workspaceId, id);
    if (!d) throw new AppError("not_found", "That domain isn't in this workspace.");
    if (!d.verifiedAt) throw new AppError("invalid", "Connect the domain before using it for new links.");
  }
  await db.transaction(async (tx) => {
    await clearDefaultDomain(tx, actor.workspaceId);
    if (id) await updateDomainRow(tx, id, { isDefault: true });
  });
}

const rootSchema = z.discriminatedUnion("mode", [
  z.object({ mode: z.literal("page"), pageId: z.uuid() }),
  z.object({ mode: z.literal("link"), linkId: z.uuid() }),
  z.object({ mode: z.literal("none") }),
]);

/** What the Domain opens with no path: a link in bio, a Link, or a not-found page. */
export async function setDomainRoot(actor: Actor, id: string, input: unknown) {
  await requireRole(actor, "editor");
  const parsed = rootSchema.safeParse(input);
  if (!parsed.success) throw new AppError("invalid", "Pick what the domain should open.");
  const d = await findWorkspaceDomain(actor.workspaceId, id);
  if (!d) throw new AppError("not_found", "That domain isn't in this workspace.");
  const root = parsed.data;
  if (root.mode === "page") {
    const [p] = await db.select({ id: pages.id }).from(pages).where(and(eq(pages.id, root.pageId), eq(pages.workspaceId, actor.workspaceId)));
    if (!p) throw new AppError("not_found", "That link in bio isn't in this workspace.");
  }
  if (root.mode === "link") {
    const [l] = await db.select({ id: links.id }).from(links).where(and(eq(links.id, root.linkId), eq(links.workspaceId, actor.workspaceId)));
    if (!l) throw new AppError("not_found", "That link isn't in this workspace.");
  }
  await updateDomainRow(db, d.id, {
    rootMode: root.mode,
    rootPageId: root.mode === "page" ? root.pageId : null,
    rootLinkId: root.mode === "link" ? root.linkId : null,
  });
}

/** Removes the Domain: its Links stop working and their Slugs stay retired (ADR 0004, 0012). */
export async function removeDomain(actor: Actor, id: string) {
  await requireRole(actor, "owner");
  const d = await findWorkspaceDomain(actor.workspaceId, id);
  if (!d) throw new AppError("not_found", "That domain isn't in this workspace.");
  await db.transaction(async (tx) => {
    await retireDomainLinks(tx, actor.workspaceId, d.id);
    await updateDomainRow(tx, d.id, { removedAt: new Date(), isDefault: false, verifiedAt: null, verificationToken: null, rootPageId: null, rootLinkId: null });
  });
  await domainHost.remove(d.hostname);
}

export type DomainRoot = { kind: "page"; pageId: string } | { kind: "link"; href: string } | null;

/** What a connected custom Domain opens with no path. "page" with none picked uses the oldest Page. */
export async function resolveDomainRoot(hostname: string): Promise<DomainRoot> {
  const root = await findDomainRoot(hostname.toLowerCase());
  if (!root?.workspaceId) return null;
  if (root.mode === "page") {
    const [p] = root.pageId ? [{ id: root.pageId }] : await db.select({ id: pages.id }).from(pages).where(eq(pages.workspaceId, root.workspaceId)).orderBy(pages.createdAt).limit(1);
    return p ? { kind: "page", pageId: p.id } : null;
  }
  if (root.mode === "link" && root.linkId) {
    const [l] = await db.select({ slug: links.slug, host: domains.hostname }).from(links).innerJoin(domains, eq(domains.id, links.domainId)).where(eq(links.id, root.linkId));
    if (!l) return null;
    return { kind: "link", href: l.host === hostname ? `/${l.slug}` : `${l.host.startsWith("localhost") ? "http" : "https"}://${l.host}/${l.slug}` };
  }
  return null;
}

/** The host new Links get, for screens that show the address before it exists. */
export async function defaultHostname(actor: Actor) {
  await requireRole(actor, "viewer");
  return (await getDefaultDomain(actor.workspaceId)).hostname;
}
