import "server-only";
import { and, eq, inArray, sql } from "drizzle-orm";
import db from "@/server/db";
import { linkTags, tags } from "@/server/db/schema/links";
import type { Tx } from "./workspaces";

export const TAG_MAX_LENGTH = 32;
export const TAGS_PER_LINK = 10;

/** Trimmed, case-insensitively unique, at most 10, each at most 32 characters. */
export function normalizeTagNames(names: string[]) {
  const seen = new Map<string, string>();
  for (const raw of names) {
    const name = raw.trim().replace(/\s+/g, " ").slice(0, TAG_MAX_LENGTH);
    if (name && !seen.has(name.toLowerCase())) seen.set(name.toLowerCase(), name);
  }
  return [...seen.values()].slice(0, TAGS_PER_LINK);
}

async function upsertTagIds(tx: Tx, workspaceId: string, names: string[]) {
  await tx.insert(tags).values(names.map((name) => ({ workspaceId, name }))).onConflictDoNothing();
  const rows = await tx
    .select({ id: tags.id, name: tags.name })
    .from(tags)
    .where(and(eq(tags.workspaceId, workspaceId), inArray(sql`lower(${tags.name})`, names.map((n) => n.toLowerCase()))));
  // Keep the caller's order, so a Link near the cap gets the first tags asked for.
  return names.map((n) => rows.find((r) => r.name.toLowerCase() === n.toLowerCase())!.id);
}

/** Adds tags to several Links, keeping what they have and stopping at ten per Link. */
export async function addTagsToLinks(tx: Tx, workspaceId: string, linkIds: string[], names: string[]) {
  const wanted = normalizeTagNames(names);
  if (wanted.length === 0 || linkIds.length === 0) return;
  const tagIds = await upsertTagIds(tx, workspaceId, wanted);
  const existing = await tx.select({ linkId: linkTags.linkId, tagId: linkTags.tagId }).from(linkTags).where(inArray(linkTags.linkId, linkIds));
  const rows: { linkId: string; tagId: string }[] = [];
  for (const linkId of linkIds) {
    const has = new Set(existing.filter((e) => e.linkId === linkId).map((e) => e.tagId));
    const room = TAGS_PER_LINK - has.size;
    rows.push(...tagIds.filter((t) => !has.has(t)).slice(0, Math.max(0, room)).map((tagId) => ({ linkId, tagId })));
  }
  if (rows.length) await tx.insert(linkTags).values(rows).onConflictDoNothing();
}

export async function removeTagsFromLinks(tx: Tx, linkIds: string[], tagIds: string[]) {
  if (linkIds.length === 0 || tagIds.length === 0) return;
  await tx.delete(linkTags).where(and(inArray(linkTags.linkId, linkIds), inArray(linkTags.tagId, tagIds)));
}

/** Replaces a Link's tags, creating any the Workspace doesn't have yet. */
export async function setLinkTags(tx: Tx, workspaceId: string, linkId: string, names: string[]) {
  const wanted = normalizeTagNames(names);
  await tx.delete(linkTags).where(eq(linkTags.linkId, linkId));
  if (wanted.length === 0) return;
  await tx.insert(tags).values(wanted.map((name) => ({ workspaceId, name }))).onConflictDoNothing();
  const rows = await tx
    .select({ id: tags.id })
    .from(tags)
    .where(and(eq(tags.workspaceId, workspaceId), inArray(sql`lower(${tags.name})`, wanted.map((n) => n.toLowerCase()))));
  await tx.insert(linkTags).values(rows.map((t) => ({ linkId, tagId: t.id }))).onConflictDoNothing();
}

export async function getLinkTagNames(linkId: string) {
  const rows = await db
    .select({ name: tags.name })
    .from(linkTags)
    .innerJoin(tags, eq(tags.id, linkTags.tagId))
    .where(eq(linkTags.linkId, linkId))
    .orderBy(tags.name);
  return rows.map((r) => r.name);
}
