import { describe, expect, it } from "vitest";
import db from "@/server/db";
import { linkTags, tags } from "@/server/db/schema/links";
import { recordClick } from "@/server/services/analytics";
import { getLinksSummary, listLinks } from "@/server/services/link-list";
import { createLink, setLinkStatus, updateLink } from "@/server/services/links";
import { resolveRedirect } from "@/server/services/redirects";
import { createMember } from "./support/factories";
import { visit } from "./support/requests";

const NOW = new Date("2027-03-14T12:00:00Z");
const at = (day: string) => new Date(`${day}T12:00:00Z`);

async function clicks(slug: string, day: string, count: number, path = `/${slug}`) {
  const outcome = await resolveRedirect({ host: "ruka.test", slug });
  if (outcome.kind !== "redirect") throw new Error(`expected ${slug} to redirect`);
  for (let i = 0; i < count; i++) {
    await recordClick({ link: outcome.link, request: visit({ path, ip: `198.51.100.${i + 1}` }), occurredAt: at(day) });
  }
}

describe("listing Links", () => {
  it("searches slug, destination and title, treating % and _ literally", async () => {
    const { actor } = await createMember();
    await createLink(actor, { destination: "https://cafe-site.com/menu", slug: "menu" });
    await createLink(actor, { destination: "https://shop-site.com/spring", slug: "spring", title: "100% off" });
    await createLink(actor, { destination: "https://other-site.com/", slug: "zzz" });

    const slugs = async (q: string) => (await listLinks(actor, { q }, NOW)).links.map((l) => l.slug);
    expect(await slugs("menu")).toEqual(["menu"]);
    expect(await slugs("shop-site.com")).toEqual(["spring"]);
    expect(await slugs("100%")).toEqual(["spring"]);
    expect(await slugs("%")).toEqual(["spring"]);
  });

  it("filters by status and counts each status", async () => {
    const { actor } = await createMember();
    await createLink(actor, { destination: "https://a-site.com/", slug: "live-one" });
    const paused = await createLink(actor, { destination: "https://b-site.com/", slug: "held" });
    await setLinkStatus(actor, paused.id, "paused");
    const ending = await createLink(actor, { destination: "https://c-site.com/", slug: "ending" });
    await updateLink(actor, ending.id, { expiresAt: new Date(Date.now() + 86_400_000) });

    const later = new Date(Date.now() + 2 * 86_400_000);
    const result = await listLinks(actor, { status: "expired" }, later);
    expect(result.links.map((l) => l.slug)).toEqual(["ending"]);
    expect(result.links[0].expired).toBe(true);
    expect(result.counts).toEqual({ all: 3, active: 1, paused: 1, expired: 1 });
    expect((await listLinks(actor, { status: "active" }, later)).links.map((l) => l.slug)).toEqual(["live-one"]);
  });

  it("shows click counts for all time and the last 7 days, and sorts by clicks", async () => {
    const { actor } = await createMember();
    await createLink(actor, { destination: "https://a-site.com/", slug: "quiet" });
    await createLink(actor, { destination: "https://b-site.com/", slug: "busy" });
    await clicks("busy", "2027-03-01", 2);
    await clicks("busy", "2027-03-13", 3);

    const { links } = await listLinks(actor, { sort: "clicks" }, NOW);
    expect(links.map((l) => [l.slug, l.clicks, l.weekClicks])).toEqual([
      ["busy", 5, 3],
      ["quiet", 0, 0],
    ]);
  });

  it("filters by tag and returns each Link's tags", async () => {
    const { actor } = await createMember();
    const a = await createLink(actor, { destination: "https://a-site.com/", slug: "tagged" });
    await createLink(actor, { destination: "https://b-site.com/", slug: "plain" });
    const [tag] = await db.insert(tags).values({ workspaceId: actor.workspaceId, name: "campaign" }).returning();
    await db.insert(linkTags).values({ linkId: a.id, tagId: tag.id });

    const { links } = await listLinks(actor, { tagId: tag.id }, NOW);
    expect(links.map((l) => [l.slug, l.tags])).toEqual([["tagged", [{ id: tag.id, name: "campaign" }]]]);
  });

  it("never shows another Workspace's Links", async () => {
    const mine = await createMember();
    const theirs = await createMember();
    await createLink(theirs.actor, { destination: "https://theirs-site.com/", slug: "theirs" });
    expect((await listLinks(mine.actor, {}, NOW)).total).toBe(0);
  });
});

describe("the Links summary", () => {
  it("compares this week with last week and names the busiest Link and its source", async () => {
    const { actor } = await createMember();
    await createLink(actor, { destination: "https://cafe-site.com/menu", slug: "menu" });
    await createLink(actor, { destination: "https://b-site.com/", slug: "other" });
    await clicks("menu", "2027-03-03", 4);
    await clicks("menu", "2027-03-12", 5, "/menu?qr=1");
    await clicks("other", "2027-03-13", 1);

    expect(await getLinksSummary(actor, NOW)).toEqual({
      week: 6,
      previousWeek: 4,
      change: 50,
      topLink: { slug: "menu", host: "ruka.test", clicks: 5, source: { kind: "qr" } },
    });
  });

  it("names no top Link when none brought most of the week's clicks", async () => {
    const { actor } = await createMember();
    await createLink(actor, { destination: "https://a-site.com/", slug: "one" });
    await createLink(actor, { destination: "https://b-site.com/", slug: "two" });
    await clicks("one", "2027-03-13", 2);
    await clicks("two", "2027-03-13", 2);
    const summary = await getLinksSummary(actor, NOW);
    expect(summary).toMatchObject({ week: 4, previousWeek: 0, change: null, topLink: null });
  });
});

describe("the summary sentence", () => {
  it("reads naturally", async () => {
    const { summaryParts } = await import("@/lib/links/summary");
    const text = (s: Parameters<typeof summaryParts>[0]) => summaryParts(s).map((p) => p.text).join("");
    expect(text({ week: 0, change: null, topLink: null })).toBe("No clicks in the last 7 days yet. Share a link and they'll show up here.");
    expect(text({ week: 1, change: null, topLink: null })).toBe("1 click in the last 7 days.");
    expect(text({ week: 684, change: 18, topLink: { slug: "menu", host: "ruka.to", source: { kind: "qr" } } })).toBe(
      "684 clicks in the last 7 days, up 18%. ruka.to/menu brought most of them, from QR scans.",
    );
    expect(text({ week: 40, change: -5, topLink: { slug: "spring", host: "ruka.to", source: { kind: "host", host: "www.instagram.com" } } })).toBe(
      "40 clicks in the last 7 days, down 5%. ruka.to/spring brought most of them, from instagram.com.",
    );
  });
});

describe("tags for the sidebar", () => {
  it("counts Links per tag and gives every tag a steady colour", async () => {
    const { listTags } = await import("@/server/services/link-list");
    const { tagColor } = await import("@/lib/links/tag-color");
    const { actor } = await createMember();
    await createLink(actor, { destination: "https://a-site.com/", tags: ["events", "nye"] });
    await createLink(actor, { destination: "https://b-site.com/", tags: ["events"] });
    expect((await listTags(actor)).map((t) => [t.name, t.count])).toEqual([["events", 2], ["nye", 1]]);
    expect(tagColor("events")).toBe(tagColor("Events"));
    expect(tagColor("events", "#123456")).toBe("#123456");
  });
});
