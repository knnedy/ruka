import "server-only";
import { asc, and, eq, ilike, or } from "drizzle-orm";
import db from "@/server/db";
import { pages } from "@/server/db/schema";
import { searchLinkRows } from "@/server/data/link-list";
import type { Actor } from "@/server/auth/session";
import { requireRole } from "./access";

/** What the jump menu offers for what's typed: Links and link in bio Pages in this Workspace. */
export async function jumpSearch(actor: Actor, raw: string) {
  await requireRole(actor, "viewer");
  const term = raw.trim().slice(0, 100);
  const like = `%${term.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
  const [linkRows, pageRows] = await Promise.all([
    searchLinkRows(actor.workspaceId, term, term ? 6 : 4),
    db.select({ id: pages.id, handle: pages.handle, name: pages.name }).from(pages)
      .where(and(eq(pages.workspaceId, actor.workspaceId), term ? or(ilike(pages.handle, like), ilike(pages.name, like)) : undefined))
      .orderBy(asc(pages.createdAt)).limit(term ? 4 : 2),
  ]);
  return {
    links: linkRows.map((l) => ({ id: l.id, slug: l.slug, host: l.host, destination: l.destination, title: l.title ?? l.previewTitle, hasQr: l.hasQr })),
    pages: pageRows,
  };
}
export type JumpResults = Awaited<ReturnType<typeof jumpSearch>>;
