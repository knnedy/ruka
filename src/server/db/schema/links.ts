import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  boolean,
  check,
  index,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { QrStyle } from "@/lib/qr/style";
import { users } from "./auth";
import { createdAt, id, updatedAt } from "./columns";
import { pages } from "./pages";
import { uploads } from "./uploads";
import { workspaces } from "./workspaces";

// What a custom Domain opens with no path: a link in bio Page, a Link, or a not-found page.
export const domainRoot = pgEnum("domain_root", ["page", "link", "none"]);

// Hostnames are stored lowercase. A null workspace means a shared Ruka Domain.
// Removed Domains keep their row so retired Slugs stay retired (ADR 0004, 0012).
export const domains = pgTable(
  "domains",
  {
    id: id(),
    hostname: text().notNull().unique(),
    workspaceId: uuid().references(() => workspaces.id, { onDelete: "cascade" }),
    verifiedAt: timestamp({ withTimezone: true }),
    verificationToken: text(),
    lastCheckedAt: timestamp({ withTimezone: true }),
    removedAt: timestamp({ withTimezone: true }),
    isDefault: boolean().notNull().default(false),
    rootMode: domainRoot().notNull().default("page"),
    rootPageId: uuid().references(() => pages.id, { onDelete: "set null" }),
    rootLinkId: uuid().references((): AnyPgColumn => links.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [
    index().on(t.workspaceId),
    uniqueIndex("domains_one_default").on(t.workspaceId).where(sql`${t.isDefault}`),
    check("domains_hostname_lowercase", sql`${t.hostname} = lower(${t.hostname})`),
  ],
);

export const linkStatus = pgEnum("link_status", ["active", "paused"]);
export const linkFlag = pgEnum("link_flag", ["none", "warned", "blocked"]);

// Slugs are stored lowercase and unique per Domain (ADR 0004).
export const links = pgTable(
  "links",
  {
    id: id(),
    // Restrict: deleting a Workspace must go through the service that retires its Slugs.
    workspaceId: uuid()
      .notNull()
      .references(() => workspaces.id, { onDelete: "restrict" }),
    domainId: uuid()
      .notNull()
      .references(() => domains.id, { onDelete: "restrict" }),
    slug: text().notNull(),
    destination: text().notNull(),
    title: text(),
    description: text(),
    status: linkStatus().notNull().default("active"),
    expiresAt: timestamp({ withTimezone: true }),
    passwordHash: text(),
    redirectStatus: smallint().notNull().default(302),
    previewTitle: text(),
    previewDescription: text(),
    previewImageId: uuid().references(() => uploads.id, { onDelete: "set null" }),
    flag: linkFlag().notNull().default("none"),
    flagReason: text(),
    flaggedAt: timestamp({ withTimezone: true }),
    // Null until the threat check has run; fail-open Links are rechecked later.
    safetyCheckedAt: timestamp({ withTimezone: true }),
    qrStyle: jsonb().$type<QrStyle>(),
    createdById: uuid().references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex().on(t.domainId, t.slug),
    index().on(t.workspaceId, t.createdAt),
    index("links_safety_unchecked_index")
      .on(t.createdAt)
      .where(sql`${t.safetyCheckedAt} is null`),
    check("links_slug_lowercase", sql`${t.slug} = lower(${t.slug})`),
    check("links_redirect_status", sql`${t.redirectStatus} in (301, 302)`),
  ],
);

// A deleted Link's Slug, never issued again on its Domain (ADR 0004).
export const retiredSlugs = pgTable(
  "retired_slugs",
  {
    domainId: uuid()
      .notNull()
      .references(() => domains.id, { onDelete: "restrict" }),
    slug: text().notNull(),
    retiredAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.domainId, t.slug] }),
    check("retired_slugs_slug_lowercase", sql`${t.slug} = lower(${t.slug})`),
  ],
);

export const tags = pgTable(
  "tags",
  {
    id: id(),
    workspaceId: uuid()
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    name: text().notNull(),
    color: text(),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("tags_workspace_name_index").on(t.workspaceId, sql`lower(${t.name})`)],
);

export const linkTags = pgTable(
  "link_tags",
  {
    linkId: uuid()
      .notNull()
      .references(() => links.id, { onDelete: "cascade" }),
    tagId: uuid()
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.linkId, t.tagId] }), index().on(t.tagId)],
);
