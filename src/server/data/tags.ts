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
