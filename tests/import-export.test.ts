import { sql } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import db from "@/server/db";
import { usageCounters } from "@/server/db/schema";
import { csvLine, parseCsv } from "@/lib/csv/csv";
import { getLinkTagNames } from "@/server/data/tags";
import { AppError } from "@/server/errors";
import { recordClick } from "@/server/services/analytics";
import { exportClicksCsv, exportLinksCsv } from "@/server/services/data-export";
import { importLinks } from "@/server/services/link-import";
import { LIMITS } from "@/server/services/limits";
import { listLinks } from "@/server/services/link-list";
import { createLink } from "@/server/services/links";
import { resolveRedirect } from "@/server/services/redirects";
import { createMember } from "./support/factories";
import { UA, visit } from "./support/requests";

type Actor = Awaited<ReturnType<typeof createMember>>["actor"];
const today = sql`(now() at time zone 'utc')::date`;

async function setUsage(workspaceId: string, metric: string, count: number) {
  await db
    .insert(usageCounters)
    .values({ workspaceId, metric, day: today as unknown as string, count })
    .onConflictDoUpdate({ target: [usageCounters.workspaceId, usageCounters.metric, usageCounters.day], set: { count } });
}

async function collect(lines: AsyncGenerator<string>) {
  let out = "";
  for await (const l of lines) out += l;
  return parseCsv(out);
}

async function codeOf(promise: Promise<unknown>) {
  const error = await promise.then(() => null, (e: unknown) => e);
  expect(error).toBeInstanceOf(AppError);
  return (error as AppError).code;
}

const slugOf = async (actor: Actor) => (await listLinks(actor)).links.map((l) => l.slug).sort();

describe("importLinks", () => {
  it("creates a Link per row and reports what it skipped and why", async () => {
    const { actor } = await createMember();
    const s = `imp${Date.now().toString(36)}`;
    const csv = [
      "Destination,Slug,Title,Tags",
      `https://cafe.co/menu,${s}-menu,Winter menu,"food, winter"`,
      "https://cafe.co/jobs,,,",
      `https://cafe.co/dupe,${s}-menu,,`,
      "javascript:alert(1),,,",
      `https://cafe.co/x,admin,,`,
      ",,A title but no address,",
      ",,,",
    ].join("\n");

    const report = await importLinks(actor, csv);
    expect(report).toMatchObject({ format: "generic", created: 2 });
    expect(report.skipped.map((p) => p.line)).toEqual([4, 5, 6]);
    expect(report.skipped[0].reason).toContain(`“${s}-menu”`);
    expect(report.skipped[1].reason).toMatch(/http and https/);
    expect(report.failed).toEqual([{ line: 7, reason: "No destination." }]);

    const menu = (await listLinks(actor)).links.find((l) => l.slug === `${s}-menu`)!;
    expect(menu).toMatchObject({ destination: "https://cafe.co/menu", title: "Winter menu" });
    expect(await getLinkTagNames(menu.id)).toEqual(["food", "winter"]);
  });

  it("keeps a Bitly custom back-half and records the old address", async () => {
    const { actor } = await createMember();
    const half = `spring${Date.now().toString(36)}`;
    const report = await importLinks(actor, `Bitlink,Custom Bitlink,Long URL\nbit.ly/3xYz,go.cafe.co/${half},https://cafe.co/spring\nbit.ly/9abc,,https://cafe.co/other\n`);
    expect(report).toMatchObject({ format: "bitly", created: 2, skipped: [], failed: [] });
    const rows = (await listLinks(actor)).links;
    expect(rows.find((l) => l.slug === half)).toBeTruthy();
    expect(rows).toHaveLength(2);
  });

  it("uses its own daily allowance, not the one for Links made by hand", async () => {
    const { actor } = await createMember();
    await setUsage(actor.workspaceId, "links_created", LIMITS.linksPerDay);
    expect((await importLinks(actor, "url\nhttps://a.com/1\n")).created).toBe(1);

    await setUsage(actor.workspaceId, "links_imported", LIMITS.importLinksPerDay - 1);
    const report = await importLinks(actor, "url\nhttps://a.com/2\nhttps://a.com/3\nhttps://a.com/4\n");
    expect(report.created).toBe(1);
    expect(report.failed.map((p) => p.line)).toEqual([3, 4]);
    expect(report.failed[0].reason).toMatch(/import limit/);
  });

  it("refuses files it can't use, before creating anything", async () => {
    const { actor } = await createMember();
    expect(await codeOf(importLinks(actor, "name,email\na,b\n"))).toBe("invalid");
    expect(await codeOf(importLinks(actor, "url\n"))).toBe("invalid");
    const big = `url\n${Array.from({ length: LIMITS.importMaxRows + 1 }, (_, i) => `https://a.com/${i}`).join("\n")}`;
    expect(await codeOf(importLinks(actor, big))).toBe("invalid");
    expect(await slugOf(actor)).toEqual([]);
  });
});

describe("exportLinksCsv", () => {
  it("lists every Link in columns import reads back", async () => {
    const { actor } = await createMember();
    const s = `exp${Date.now().toString(36)}`;
    await createLink(actor, { destination: "https://cafe.co/menu", slug: s, title: "=SUM(A1)", tags: ["food"], password: "secret1" });

    const [header, row] = await collect(exportLinksCsv(actor));
    expect(header.slice(0, 4)).toEqual(["Destination", "Slug", "Title", "Tags"]);
    expect(row).toEqual(["https://cafe.co/menu", s, "'=SUM(A1)", "food", `https://ruka.test/${s}`, "active", "0", "yes", "", expect.stringMatching(/^\d{4}-/)]);

    // Re-imported elsewhere (with a new Slug, since Slugs are unique per Domain).
    const { actor: other } = await createMember();
    const report = await importLinks(other, csvLine(header) + csvLine([row[0], `${s}b`, "Menu", row[3]]));
    expect(report).toMatchObject({ created: 1, skipped: [], failed: [] });
    expect(await getLinkTagNames((await listLinks(other)).links[0].id)).toEqual(["food"]);
  });
});

describe("exportClicksCsv", () => {
  it("lists people's Clicks, without bots, for the Workspace or one Link", async () => {
    const { actor } = await createMember();
    const s = `clk${Date.now().toString(36)}`;
    const a = await createLink(actor, { destination: "https://cafe.co/a", slug: `${s}a` });
    await createLink(actor, { destination: "https://cafe.co/b", slug: `${s}b` });
    for (const [slug, ua, path] of [[`${s}a`, UA.iphoneSafari, `/${s}a?utm_source=ig`], [`${s}a`, UA.slackbot, `/${s}a`], [`${s}b`, UA.chromeMac, `/${s}b`]] as const) {
      const outcome = await resolveRedirect({ host: "ruka.test", slug });
      if (outcome.kind !== "redirect") throw new Error("expected a redirect");
      await recordClick({ link: outcome.link, request: visit({ userAgent: ua, path }) });
    }

    const all = await collect(exportClicksCsv(actor));
    expect(all).toHaveLength(3);
    expect(all.slice(1).map((r) => r[1]).sort()).toEqual([`https://ruka.test/${s}a`, `https://ruka.test/${s}b`]);

    const one = await collect(exportClicksCsv(actor, a.id));
    expect(one).toHaveLength(2);
    expect(one[1]).toEqual(expect.arrayContaining(["mobile", "ig"]));

    const { actor: other } = await createMember();
    expect(await codeOf(collect(exportClicksCsv(other, a.id)))).toBe("not_found");
  });
});
