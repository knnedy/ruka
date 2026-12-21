import { count, eq } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import { afterEach, describe, expect, it } from "vitest";
import db from "@/server/db";
import { analyticsEvents, dailyLinkStats, dailyVisitors, links, rateLimitBuckets, visitorKeySecrets } from "@/server/db/schema";
import { recordClick } from "@/server/services/analytics";
import { createLink } from "@/server/services/links";
import { runMaintenance } from "@/server/services/maintenance";
import { resolveRedirect } from "@/server/services/redirects";
import { setThreatChecker } from "@/server/services/safety";
import { createMember } from "./support/factories";
import { visit } from "./support/requests";

const NOW = new Date("2028-06-15T03:00:00Z");
const monthsAgo = (m: number) => new Date(Date.UTC(2028, 5 - m, 15, 12));
const total = async (table: PgTable) => (await db.select({ n: count() }).from(table))[0].n;

async function promo() {
  const { actor } = await createMember();
  await createLink(actor, { destination: "https://example.com/", slug: "promo" });
  const outcome = await resolveRedirect({ host: "ruka.test", slug: "promo" });
  if (outcome.kind !== "redirect") throw new Error("expected a redirect");
  return outcome.link;
}

describe("runMaintenance: retention", () => {
  it("deletes Click events after 13 months and daily totals after 25", async () => {
    const link = await promo();
    for (const m of [26, 14, 12, 0]) await recordClick({ link, request: visit(), occurredAt: monthsAgo(m) });

    const result = await runMaintenance(NOW);
    const remainingDays = (await db.select({ day: dailyLinkStats.day }).from(dailyLinkStats).where(eq(dailyLinkStats.dimension, "total")))
      .map((r) => r.day)
      .sort();

    expect(await total(analyticsEvents)).toBe(2);
    expect(remainingDays).toEqual(["2027-04-15", "2027-06-15", "2028-06-15"]);
    expect(result.eventsDeleted).toBe(2);
    expect(result.rollupsDeleted).toBeGreaterThan(0);
  });

  it("deletes past visitor-key secrets and visitor lists, so old keys can't be recomputed", async () => {
    const link = await promo();
    await recordClick({ link, request: visit(), occurredAt: new Date("2028-06-14T22:00:00Z") });
    await recordClick({ link, request: visit(), occurredAt: new Date("2028-06-15T01:00:00Z") });

    await runMaintenance(NOW);
    expect((await db.select().from(visitorKeySecrets)).map((s) => s.day)).toEqual(["2028-06-15"]);
    expect((await db.select().from(dailyVisitors)).map((v) => v.day)).toEqual(["2028-06-15"]);
  });

  it("drops rate-limit windows older than a day", async () => {
    await db.insert(rateLimitBuckets).values([
      { key: "old", windowStart: new Date("2028-06-13T00:00:00Z"), count: 1 },
      { key: "new", windowStart: new Date("2028-06-15T02:59:00Z"), count: 1 },
    ]);
    await runMaintenance(NOW);
    expect((await db.select().from(rateLimitBuckets)).map((b) => b.key)).toEqual(["new"]);
  });
});

describe("runMaintenance: safety rechecks", () => {
  afterEach(() => setThreatChecker(null));

  async function failOpenLink() {
    setThreatChecker({ check: async () => "unknown" });
    const { actor } = await createMember();
    const link = await createLink(actor, { destination: "https://example.com/later", slug: "later" });
    expect(link.safetyCheckedAt).toBeNull();
    return link;
  }

  it("blocks fail-open Links the checker now flags", async () => {
    const link = await failOpenLink();
    setThreatChecker({ check: async () => "block" });
    const result = await runMaintenance(NOW);

    const [row] = await db.select().from(links).where(eq(links.id, link.id));
    expect(row).toMatchObject({ flag: "blocked" });
    expect(row.safetyCheckedAt).toBeInstanceOf(Date);
    expect(result.linksRechecked).toBe(1);
  });

  it("leaves Links unchecked while the checker is still unavailable", async () => {
    const link = await failOpenLink();
    await runMaintenance(NOW);
    const [row] = await db.select().from(links).where(eq(links.id, link.id));
    expect(row).toMatchObject({ flag: "none", safetyCheckedAt: null });
  });
});
