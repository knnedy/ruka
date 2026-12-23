import "server-only";
import type { Actor } from "@/server/auth/session";
import db from "@/server/db";
import { findWorkspaceLinks, lockSlug, retireAndDeleteLink, setLinksStatus } from "@/server/data/links";
import { addTagsToLinks, removeTagsFromLinks } from "@/server/data/tags";
import { AppError } from "@/server/errors";
import { requireRole } from "./access";

export const BULK_MAX = 100;

export type BulkChange = { status?: "active" | "paused"; addTags?: string[]; removeTagIds?: string[] };

function checkIds(ids: string[]) {
  if (ids.length === 0) throw new AppError("invalid", "Select at least one link.");
  if (ids.length > BULK_MAX) throw new AppError("invalid", `Select at most ${BULK_MAX} links at a time.`);
  return [...new Set(ids)];
}

/** Pauses, resumes or re-tags several Links; ids outside the Workspace are skipped. */
export async function bulkUpdateLinks(actor: Actor, ids: string[], change: BulkChange) {
  const unique = checkIds(ids);
  if (!change.status && !change.addTags?.length && !change.removeTagIds?.length) throw new AppError("invalid", "Choose what to change.");
  await requireRole(actor, "editor");
  return db.transaction(async (tx) => {
    const found = (await findWorkspaceLinks(tx, actor.workspaceId, unique)).map((l) => l.id);
    if (found.length === 0) return { updated: 0 };
    if (change.status) await setLinksStatus(tx, found, change.status);
    if (change.removeTagIds?.length) await removeTagsFromLinks(tx, found, change.removeTagIds);
    if (change.addTags?.length) await addTagsToLinks(tx, actor.workspaceId, found, change.addTags);
    return { updated: found.length };
  });
}

// Every Slug is retired in the same transaction, so none can be issued again (ADR 0004).
export async function bulkDeleteLinks(actor: Actor, ids: string[]) {
  const unique = checkIds(ids);
  await requireRole(actor, "editor");
  return db.transaction(async (tx) => {
    const found = await findWorkspaceLinks(tx, actor.workspaceId, unique);
    // Locks taken in one order, so two overlapping deletes can't deadlock.
    found.sort((a, b) => `${a.domainId}/${a.slug}`.localeCompare(`${b.domainId}/${b.slug}`));
    for (const link of found) {
      await lockSlug(tx, link.domainId, link.slug);
      await retireAndDeleteLink(tx, link);
    }
    return { deleted: found.length };
  });
}
