import "server-only";
import { env } from "@/lib/env";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { siteHost } from "@/lib/links/site-color";
import { normalizeSlug, slugProblem } from "@/lib/links/slug";
import { shapeBlockStats, shapePageWeeks, statWindows, type BlockStats } from "@/lib/pages/block-stats";
import { pageDocumentSchema, type PageDocument } from "@/lib/pages/document";
import { checkPageContrast, effectiveTheme, pageFonts, pageThemes, type ContrastIssue } from "@/lib/pages/themes";
import type { Actor } from "@/server/auth/session";
import db from "@/server/db";
import { pageClicksByLinkDay, pageTotalsByDay } from "@/server/data/page-stats";
import { isUniqueViolation } from "@/server/db/errors";
import { domains, links, pages, uploads } from "@/server/db/schema";
import { AppError } from "@/server/errors";
import { cachedFaviconUrl } from "@/server/preview/favicon";
import { storage } from "@/server/storage";
import { requireRole } from "./access";
import { LIMITS } from "./limits";

export function handleProblem(handle: string) {
  return slugProblem(handle)?.replace("Slug", "address") ?? null;
}

function invalidHandle(message: string) {
  return new AppError("invalid", message, { handle: [message] });
}

export function emptyDocument(displayName: string): PageDocument {
  return pageDocumentSchema.parse({ profile: { displayName }, theme: { baseThemeId: "paper" }, seo: {}, blocks: [] });
}

/** Stored documents may predate the theme and font registries; map unknown IDs to defaults. */
export function readDocument(raw: unknown): PageDocument {
  const doc = structuredClone(raw) as PageDocument;
  if (!pageThemes.some((t) => t.id === doc.theme?.baseThemeId)) doc.theme = { ...doc.theme, baseThemeId: "paper" };
  if (doc.theme.overrides?.fontId && !(doc.theme.overrides.fontId in pageFonts)) delete doc.theme.overrides.fontId;
  return pageDocumentSchema.parse(doc);
}

async function requireWorkspacePage(actor: Actor, id: string) {
  const [page] = await db.select().from(pages).where(and(eq(pages.id, id), eq(pages.workspaceId, actor.workspaceId)));
  if (!page) throw new AppError("not_found", "That Page doesn't exist.");
  return page;
}

export async function listPages(actor: Actor) {
  await requireRole(actor, "viewer");
  return db
    .select({ id: pages.id, handle: pages.handle, name: pages.name, publishedAt: pages.publishedAt, updatedAt: pages.updatedAt })
    .from(pages)
    .where(eq(pages.workspaceId, actor.workspaceId))
    .orderBy(asc(pages.createdAt));
}

/** Everything the Pages overview shows: each Page's draft for a preview, status and its week. */
export async function listPageSummaries(actor: Actor, now = new Date()) {
  await requireRole(actor, "viewer");
  const rows = await db.select().from(pages).where(eq(pages.workspaceId, actor.workspaceId)).orderBy(asc(pages.createdAt));
  const w = statWindows(now);
  const day = (d: Date) => d.toISOString().slice(0, 10);
  const weeks = shapePageWeeks(await pageTotalsByDay(actor.workspaceId, rows.map((r) => r.id), day(w.from), w.days[w.days.length - 1]), rows.map((r) => r.id), w.days);
  return Promise.all(rows.map(async (row) => {
    const draft = readDocument(row.draft);
    const published = row.published ? readDocument(row.published) : null;
    const clicks = shapeBlockStats(await pageClicksByLinkDay(actor.workspaceId, row.id, w.from, w.to), w.days).links;
    const [topId, top] = Object.entries(clicks).sort((a, b) => b[1].clicks - a[1].clicks)[0] ?? [];
    const topBlock = topId ? draft.blocks.find((b) => b.type === "link" && b.linkId === topId) : undefined;
    return {
      id: row.id,
      handle: row.handle,
      name: row.name,
      updatedAt: row.updatedAt,
      publishedAt: row.publishedAt,
      hasChanges: JSON.stringify(published) !== JSON.stringify(draft),
      draft,
      refs: await resolveRefs(actor.workspaceId, row.id, draft),
      week: weeks[row.id],
      topLink: top && top.clicks > 0 ? { label: topBlock?.type === "link" ? topBlock.label : "A removed link", clicks: top.clicks } : null,
    };
  }));
}

export async function createPage(actor: Actor, input: { handle: string; name: string; displayName?: string }) {
  await requireRole(actor, "editor");
  const handle = normalizeSlug(input.handle);
  const problem = handleProblem(handle);
  if (problem) throw invalidHandle(problem);
  const name = input.name.trim().slice(0, 80) || handle;
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${`pages/${actor.workspaceId}`}, 0))`);
    const [{ count }] = await tx.select({ count: sql<number>`count(*)::int` }).from(pages).where(eq(pages.workspaceId, actor.workspaceId));
    if (count >= LIMITS.pagesPerWorkspace) throw new AppError("limit_exceeded", `A Workspace can have up to ${LIMITS.pagesPerWorkspace} Pages.`);
    const [page] = await tx
      .insert(pages)
      .values({ workspaceId: actor.workspaceId, handle, name, draft: emptyDocument(input.displayName ?? name) })
      .returning()
      .catch((error: unknown) => {
        if (isUniqueViolation(error)) throw invalidHandle("That address is taken.");
        throw error;
      });
    return page;
  });
}

export async function getPage(actor: Actor, id: string) {
  await requireRole(actor, "viewer");
  const page = await requireWorkspacePage(actor, id);
  const draft = readDocument(page.draft);
  return { ...page, draft, published: page.published ? readDocument(page.published) : null, hasChanges: JSON.stringify(page.published ? readDocument(page.published) : null) !== JSON.stringify(draft) };
}

export async function saveDraft(actor: Actor, id: string, input: unknown): Promise<{ warnings: ContrastIssue[] }> {
  await requireRole(actor, "editor");
  await requireWorkspacePage(actor, id);
  const parsed = pageDocumentSchema.safeParse(input);
  if (!parsed.success) throw new AppError("invalid", parsed.error.issues[0]?.message ?? "That Page isn't valid.");
  const doc = parsed.data;

  // Link and image Blocks may only point at this Workspace's Links and uploads.
  const linkIds = [...new Set(doc.blocks.flatMap((b) => (b.type === "link" || (b.type === "image" && b.linkId) ? [b.linkId as string] : [])))];
  if (linkIds.length) {
    const owned = await db.select({ id: links.id }).from(links).where(and(eq(links.workspaceId, actor.workspaceId), inArray(links.id, linkIds)));
    if (owned.length !== linkIds.length) throw new AppError("invalid", "A Block points at a Link that isn't in this Workspace.");
  }
  const uploadIds = [...new Set([doc.profile.avatarUploadId, doc.profile.coverUploadId, doc.seo.imageUploadId, ...doc.blocks.flatMap((b) => (b.type === "image" ? [b.uploadId] : b.type === "link" && b.thumbnailUploadId ? [b.thumbnailUploadId] : [])), doc.theme.overrides?.background?.kind === "image" ? doc.theme.overrides.background.uploadId : null].filter((x): x is string => Boolean(x)))];
  if (uploadIds.length) {
    const owned = await db.select({ id: uploads.id }).from(uploads).where(and(eq(uploads.workspaceId, actor.workspaceId), inArray(uploads.id, uploadIds)));
    if (owned.length !== uploadIds.length) throw new AppError("invalid", "An image isn't in this Workspace.");
  }

  await db.update(pages).set({ draft: doc }).where(eq(pages.id, id));
  return { warnings: checkPageContrast(effectiveTheme(doc)) };
}

export async function publishPage(actor: Actor, id: string) {
  await requireRole(actor, "editor");
  const page = await requireWorkspacePage(actor, id);
  const [row] = await db.update(pages).set({ published: page.draft, publishedAt: new Date() }).where(eq(pages.id, id)).returning();
  return { handle: row.handle, publishedAt: row.publishedAt };
}

export async function discardDraft(actor: Actor, id: string) {
  await requireRole(actor, "editor");
  const page = await requireWorkspacePage(actor, id);
  if (!page.published) throw new AppError("invalid", "This Page has never been published, so there's nothing to go back to.");
  await db.update(pages).set({ draft: page.published }).where(eq(pages.id, id));
}

export async function renamePage(actor: Actor, id: string, input: { handle?: string; name?: string }) {
  await requireRole(actor, "editor");
  await requireWorkspacePage(actor, id);
  const values: { handle?: string; name?: string } = {};
  if (input.name !== undefined) values.name = input.name.trim().slice(0, 80) || "Untitled";
  if (input.handle !== undefined) {
    const handle = normalizeSlug(input.handle);
    const problem = handleProblem(handle);
    if (problem) throw invalidHandle(problem);
    values.handle = handle;
  }
  const [row] = await db.update(pages).set(values).where(eq(pages.id, id)).returning().catch((error: unknown) => {
    if (isUniqueViolation(error)) throw invalidHandle("That address is taken.");
    throw error;
  });
  return row;
}

export async function deletePage(actor: Actor, id: string) {
  await requireRole(actor, "editor");
  await requireWorkspacePage(actor, id);
  await db.delete(pages).where(eq(pages.id, id));
}

/** Clicks on each of a Page's Links over the last 7 days, for the editor. */
export async function getPageBlockStats(actor: Actor, id: string, now = new Date()): Promise<BlockStats> {
  await requireRole(actor, "viewer");
  await requireWorkspacePage(actor, id);
  const w = statWindows(now);
  return shapeBlockStats(await pageClicksByLinkDay(actor.workspaceId, id, w.from, w.to), w.days);
}

export type RenderLink = { id: string; href: string; active: boolean; host: string; icon: string | null };

/** Everything a published Page needs: document, Link targets and image URLs. Null if unpublished. */
export async function getPublishedPage(handle: string, servedOn?: string) {
  const [page] = await db.select().from(pages).where(eq(pages.handle, normalizeSlug(handle)));
  if (!page?.published) return null;
  const doc = readDocument(page.published);
  return { id: page.id, workspaceId: page.workspaceId, handle: page.handle, document: doc, ...(await resolveRefs(page.workspaceId, page.id, doc, servedOn)) };
}

/** A published Page by id, for the root of a custom Domain. */
export async function getPublishedPageById(id: string, servedOn: string) {
  const [page] = await db.select({ handle: pages.handle }).from(pages).where(eq(pages.id, id));
  return page ? getPublishedPage(page.handle, servedOn) : null;
}

/** Link targets and image URLs for a document, read from this Workspace only. */
export async function resolveRefs(workspaceId: string, pageId: string, doc: PageDocument, servedOn = env.NEXT_PUBLIC_SHORT_DOMAIN.toLowerCase()) {
  const linkIds = doc.blocks.flatMap((b) => (b.type === "link" || (b.type === "image" && b.linkId) ? [b.linkId as string] : []));
  const uploadIds = [doc.profile.avatarUploadId, doc.profile.coverUploadId, doc.seo.imageUploadId, doc.theme.overrides?.background?.kind === "image" ? doc.theme.overrides.background.uploadId : null, ...doc.blocks.flatMap((b) => (b.type === "image" ? [b.uploadId] : b.type === "link" && b.thumbnailUploadId ? [b.thumbnailUploadId] : []))].filter((x): x is string => Boolean(x));

  const linkRows = linkIds.length
    ? await db
        .select({ id: links.id, slug: links.slug, domain: domains.hostname, destination: links.destination, status: links.status, expiresAt: links.expiresAt, flag: links.flag })
        .from(links)
        .innerJoin(domains, eq(domains.id, links.domainId))
        .where(and(eq(links.workspaceId, workspaceId), inArray(links.id, linkIds)))
    : [];
  const uploadRows = uploadIds.length
    ? await db.select({ id: uploads.id, key: uploads.storageKey }).from(uploads).where(and(eq(uploads.workspaceId, workspaceId), inArray(uploads.id, uploadIds)))
    : [];

  const now = Date.now();
  // Only icons Ruka already cached; rendering a Page never fetches another site.
  const hosts = [...new Set(linkRows.map((l) => siteHost(l.destination)).filter(Boolean))];
  const icons = new Map(await Promise.all(hosts.map(async (h) => [h, await cachedFaviconUrl(h)] as const)));
  // Page Clicks go through the Link, marked with the Page, so they land in the Link's stats too.
  const linkMap: Record<string, RenderLink> = Object.fromEntries(
    linkRows.map((l) => {
      const host = siteHost(l.destination);
      const active = l.status === "active" && l.flag !== "blocked" && !(l.expiresAt && l.expiresAt.getTime() <= now);
      // Relative on the Domain serving the Page; a Link on another Domain needs its full address.
      const path = `/${l.slug}?via=${pageId}`;
      const href = l.domain === servedOn ? path : `${l.domain.startsWith("localhost") ? "http" : "https"}://${l.domain}${path}`;
      return [l.id, { id: l.id, href, active, host, icon: icons.get(host) ?? null }];
    }),
  );
  const images: Record<string, string> = Object.fromEntries(uploadRows.map((u) => [u.id, storage.url(u.key)]));
  return { links: linkMap, images };
}
