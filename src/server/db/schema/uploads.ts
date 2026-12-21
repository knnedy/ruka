import { index, integer, pgEnum, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { createdAt, id } from "./columns";
import { workspaces } from "./workspaces";

export const uploadPurpose = pgEnum("upload_purpose", [
  "avatar",
  "cover",
  "background",
  "block_image",
  "social_preview",
  "qr_logo",
]);

// Files held by the storage module (local disk in development, Vercel Blob later).
export const uploads = pgTable(
  "uploads",
  {
    id: id(),
    workspaceId: uuid()
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    storageKey: text().notNull().unique(),
    purpose: uploadPurpose().notNull(),
    contentType: text().notNull(),
    byteSize: integer().notNull(),
    width: integer(),
    height: integer(),
    createdById: uuid().references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [index().on(t.workspaceId)],
);
