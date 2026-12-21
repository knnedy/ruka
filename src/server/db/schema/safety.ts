import { index, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { createdAt, id } from "./columns";
import { links } from "./links";

export const reportReason = pgEnum("report_reason", [
  "phishing",
  "malware",
  "spam",
  "illegal",
  "other",
]);
export const reportStatus = pgEnum("report_status", ["open", "dismissed", "actioned"]);

// Abuse reports sent from a Link's `+` inspector page.
export const linkReports = pgTable(
  "link_reports",
  {
    id: id(),
    linkId: uuid()
      .notNull()
      .references(() => links.id, { onDelete: "cascade" }),
    reason: reportReason().notNull(),
    details: text(),
    // Daily visitor key, only to stop one visitor filing the same report repeatedly.
    reporterKey: text(),
    status: reportStatus().notNull().default("open"),
    createdAt: createdAt(),
    resolvedAt: timestamp({ withTimezone: true }),
  },
  (t) => [index().on(t.linkId), index().on(t.status, t.createdAt)],
);
