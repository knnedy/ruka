import { sql } from "drizzle-orm";
import { check, index, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import type { PageDocument } from "@/lib/pages/document";
import { createdAt, id, updatedAt } from "./columns";
import { workspaces } from "./workspaces";

// Visitors only ever see `published`; the editor writes `draft` (ADR 0003, 0005).
export const pages = pgTable(
  "pages",
  {
    id: id(),
    workspaceId: uuid()
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    // Lowercase, unique on the shared Domain; served at /@handle.
    handle: text().notNull(),
    name: text().notNull(),
    draft: jsonb().$type<PageDocument>().notNull(),
    published: jsonb().$type<PageDocument>(),
    publishedAt: timestamp({ withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex().on(t.handle),
    index().on(t.workspaceId),
    check("pages_handle_lowercase", sql`${t.handle} = lower(${t.handle})`),
  ],
);
