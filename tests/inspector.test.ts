import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import db from "@/server/db";
import { linkReports, links } from "@/server/db/schema";
import { AppError } from "@/server/errors";
import { inspectLink, reportLink } from "@/server/services/inspector";
import { createLink, updateLink } from "@/server/services/links";
import { createMember } from "./support/factories";
import { visit } from "./support/requests";

const host = "ruka.test";

async function promo() {
  const { actor } = await createMember();
  const link = await createLink(actor, { destination: "https://example.com/promo", slug: "promo", title: "Spring sale" });
  return { actor, link };
}

describe("inspectLink", () => {
  it("shows where an active Link goes before visiting", async () => {
    await promo();
    expect(await inspectLink({ host, slug: "PROMO", headers: visit().headers })).toMatchObject({
      slug: "promo",
      shortUrl: "ruka.test/promo",
      destination: "https://example.com/promo",
      title: "Spring sale",
      status: "active",
    });
  });

  it("hides the Destination of password-protected and blocked Links", async () => {
    const { actor, link } = await promo();
    await updateLink(actor, link.id, { password: "open-sesame" });
    expect(await inspectLink({ host, slug: "promo", headers: visit().headers })).toMatchObject({
      status: "password",
      destination: null,
    });

    await db.update(links).set({ flag: "blocked", passwordHash: null }).where(eq(links.id, link.id));
    expect(await inspectLink({ host, slug: "promo", headers: visit().headers })).toMatchObject({
      status: "blocked",
      destination: null,
    });
  });

  it("is null for unknown Slugs", async () => {
    expect(await inspectLink({ host, slug: "missing", headers: visit().headers })).toBeNull();
  });
});

describe("reportLink", () => {
  it("stores a report for review without the reporter's IP", async () => {
    const { link } = await promo();
    await reportLink({ host, slug: "promo", reason: "phishing", details: "Asks for bank login", headers: visit().headers });

    const [report] = await db.select().from(linkReports).where(eq(linkReports.linkId, link.id));
    expect(report).toMatchObject({ reason: "phishing", details: "Asks for bank login", status: "open" });
    expect(JSON.stringify(report)).not.toContain("203.0.113.7");
  });

  it("keeps one open report per visitor per Link", async () => {
    const { link } = await promo();
    for (let i = 0; i < 3; i++) await reportLink({ host, slug: "promo", reason: "spam", headers: visit().headers });
    await reportLink({ host, slug: "promo", reason: "spam", headers: visit({ ip: "198.51.100.9" }).headers });
    expect(await db.select().from(linkReports).where(eq(linkReports.linkId, link.id))).toHaveLength(2);
  });

  it("rate-limits reporting", async () => {
    await promo();
    const headers = visit().headers;
    for (let i = 0; i < 5; i++) await reportLink({ host, slug: "promo", reason: "spam", headers });
    const error = await reportLink({ host, slug: "promo", reason: "spam", headers }).catch((e: unknown) => e);
    expect((error as AppError).code).toBe("limit_exceeded");
  });

  it("is not found for unknown Slugs", async () => {
    const error = await reportLink({ host, slug: "missing", reason: "spam", headers: visit().headers }).catch((e: unknown) => e);
    expect((error as AppError).code).toBe("not_found");
  });
});
