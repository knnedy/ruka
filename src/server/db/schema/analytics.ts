import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { createdAt, id } from "./columns";
import { links } from "./links";
import { pages } from "./pages";
import { workspaces } from "./workspaces";

export const eventKind = pgEnum("event_kind", ["click", "page_view"]);
export const eventSurface = pgEnum("event_surface", ["direct", "page", "qr"]);
export const deviceType = pgEnum("device_type", ["desktop", "mobile", "tablet", "other"]);
export const referrerCategory = pgEnum("referrer_category", [
  "direct",
  "search",
  "social",
  "email",
  "ai",
  "other",
]);

// Clicks and Page views (ADR 0002): never an IP, coordinates, postcode or full user agent.
export const analyticsEvents = pgTable(
  "analytics_events",
  {
    id: id(),
    occurredAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    kind: eventKind().notNull(),
    workspaceId: uuid()
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    // Set for Clicks only.
    linkId: uuid().references(() => links.id, { onDelete: "cascade" }),
    // Set for Page views only.
    pageId: uuid().references(() => pages.id, { onDelete: "cascade" }),
    // The Page a Click came from; kept as Link history if the Page is deleted.
    viaPageId: uuid().references(() => pages.id, { onDelete: "set null" }),
    surface: eventSurface().notNull().default("direct"),
    country: text(),
    region: text(),
    city: text(),
    deviceType: deviceType(),
    browser: text(),
    os: text(),
    referrerHost: text(),
    referrerCategory: referrerCategory().notNull().default("direct"),
    utmSource: text(),
    utmMedium: text(),
    utmCampaign: text(),
    utmTerm: text(),
    utmContent: text(),
    // HMAC of IP, user agent and Workspace under that day's secret; unlinkable across days.
    visitorKey: text().notNull(),
    isBot: boolean().notNull().default(false),
    botReason: text(),
    isOwner: boolean().notNull().default(false),
  },
  (t) => [
    index().on(t.workspaceId, t.occurredAt),
    index().on(t.linkId, t.occurredAt),
    index().on(t.pageId, t.occurredAt),
    index().on(t.viaPageId, t.occurredAt),
    index("analytics_events_occurred_at_brin").using("brin", t.occurredAt),
    check(
      "analytics_events_subject",
      sql`(${t.kind} = 'click' and ${t.linkId} is not null and ${t.pageId} is null)
        or (${t.kind} = 'page_view' and ${t.pageId} is not null and ${t.linkId} is null)`,
    ),
  ],
);

export const statDimension = pgEnum("stat_dimension", [
  "total",
  "country",
  "region",
  "city",
  "referrer_host",
  "referrer_category",
  "device_type",
  "browser",
  "os",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "surface",
]);

// One row per Link, day, dimension and value ("" for total). Owner visits are never counted.
export const dailyLinkStats = pgTable(
  "daily_link_stats",
  {
    linkId: uuid()
      .notNull()
      .references(() => links.id, { onDelete: "cascade" }),
    workspaceId: uuid()
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    day: date({ mode: "string" }).notNull(),
    dimension: statDimension().notNull(),
    value: text().notNull().default(""),
    clicks: integer().notNull().default(0),
    visitors: integer().notNull().default(0),
    botClicks: integer().notNull().default(0),
  },
  (t) => [
    primaryKey({ columns: [t.linkId, t.day, t.dimension, t.value] }),
    index().on(t.workspaceId, t.day),
  ],
);

// Same shape for Pages; `clicks` counts Clicks on the Page's Link button Blocks.
export const dailyPageStats = pgTable(
  "daily_page_stats",
  {
    pageId: uuid()
      .notNull()
      .references(() => pages.id, { onDelete: "cascade" }),
    workspaceId: uuid()
      .notNull()
      .references(() => workspaces.id, { onDelete: "cascade" }),
    day: date({ mode: "string" }).notNull(),
    dimension: statDimension().notNull(),
    value: text().notNull().default(""),
    views: integer().notNull().default(0),
    visitors: integer().notNull().default(0),
    botViews: integer().notNull().default(0),
    clicks: integer().notNull().default(0),
  },
  (t) => [
    primaryKey({ columns: [t.pageId, t.day, t.dimension, t.value] }),
    index().on(t.workspaceId, t.day),
  ],
);

// Counts each visitor once per Link or Page per day. Purged once the day has passed.
export const dailyVisitors = pgTable(
  "daily_visitors",
  {
    subjectId: uuid().notNull(),
    day: date({ mode: "string" }).notNull(),
    visitorKey: text().notNull(),
  },
  (t) => [primaryKey({ columns: [t.day, t.subjectId, t.visitorKey] })],
);

// One secret per day (base64); deleted once the day has passed so keys can't be recomputed.
export const visitorKeySecrets = pgTable("visitor_key_secrets", {
  day: date({ mode: "string" }).primaryKey(),
  secret: text().notNull(),
  createdAt: createdAt(),
});
