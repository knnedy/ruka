import { describe, expect, it } from "vitest";
import { statsWindow } from "@/lib/links/link-stats";
import { trendOf, withViews, workspaceRecap } from "@/lib/links/workspace-stats";
import { recordClick, recordPageView } from "@/server/services/analytics";
import { createLink } from "@/server/services/links";
import { createPage, saveDraft } from "@/server/services/pages";
import { resolveRedirect } from "@/server/services/redirects";
import { getWorkspaceStats } from "@/server/services/workspace-stats";
import { createMember } from "./support/factories";
import { UA, visit } from "./support/requests";

const NOW = new Date("2027-03-10T15:00:00Z");
const daysAgo = (n: number, hour = 12) => new Date(Date.UTC(2027, 2, 10 - n, hour));

async function resolved(slug: string) {
  const outcome = await resolveRedirect({ host: "ruka.test", slug });
  if (outcome.kind !== "redirect") throw new Error("expected a redirect");
  return outcome.link;
}

describe("Workspace stats", () => {
  it("adds up every Link, splits Clicks by surface and ranks the Links", async () => {
    const { actor } = await createMember();
    const shop = await createLink(actor, { destination: "https://shop-site.com/", slug: "ws-shop" });
    await createLink(actor, { destination: "https://cal-site.com/", slug: "ws-cal" });
    const page = await createPage(actor, { handle: "ws-amina", name: "Amina" });
    await saveDraft(actor, page.id, {
      profile: { displayName: "Amina" }, theme: { baseThemeId: "paper" }, seo: {},
      blocks: [{ id: crypto.randomUUID(), type: "link", linkId: shop.id, label: "Shop the kiln" }],
    });
    const [s, c] = [await resolved("ws-shop"), await resolved("ws-cal")];

    await recordPageView({ page: { id: page.id, workspaceId: actor.workspaceId }, request: visit({ path: "/@ws-amina" }), occurredAt: daysAgo(1) });
    await recordPageView({ page: { id: page.id, workspaceId: actor.workspaceId }, request: visit({ path: "/@ws-amina", ip: "198.51.100.7" }), occurredAt: daysAgo(1) });
    await recordClick({ link: s, request: visit({ path: `/ws-shop?via=${page.id}` }), occurredAt: daysAgo(1) });
    await recordClick({ link: s, request: visit({ path: "/ws-shop?qr=1" }), occurredAt: daysAgo(2) });
    await recordClick({ link: s, request: visit({}), occurredAt: daysAgo(2) });
    await recordClick({ link: c, request: visit({}), occurredAt: daysAgo(3) });
    await recordClick({ link: c, request: visit({}), occurredAt: daysAgo(9) });
    await recordClick({ link: c, request: visit({ userAgent: UA.slackbot }), occurredAt: daysAgo(1) });

    const d = await getWorkspaceStats(actor, { range: "7d", filters: {} }, NOW);
    expect(d.totals).toMatchObject({ clicks: 4, qr: 1, bio: 1, views: 2 });
    expect(d.previous.clicks).toBe(1);
    expect(d.top.links.map((l) => [l.slug, l.clicks, l.direct, l.bio, l.qr, l.previous])).toEqual([["ws-shop", 3, 1, 1, 1, 0], ["ws-cal", 1, 1, 0, 0, 1]]);
    expect(d.top.links[0].trend).toHaveLength(7);
    expect(d.series.find((p) => p.key === "2027-03-09")).toMatchObject({ clicks: 1, bio: 1, views: 2 });
    expect(d.bio).toMatchObject({ handle: "ws-amina", views: 2, clicks: 1, rate: 50, buttons: [{ label: "Shop the kiln", clicks: 1 }] });
    expect(d.recent[0]).toMatchObject({ slug: "ws-shop" });
  });

  it("keeps other Workspaces out and narrows to a filter", async () => {
    const { actor } = await createMember();
    await createLink(actor, { destination: "https://shop-site.com/", slug: "ws-mine" });
    const stranger = await createMember();
    await createLink(stranger.actor, { destination: "https://shop-site.com/", slug: "ws-theirs" });
    await recordClick({ link: await resolved("ws-mine"), request: visit({ path: "/ws-mine?qr=1" }), occurredAt: daysAgo(1) });
    await recordClick({ link: await resolved("ws-mine"), request: visit({}), occurredAt: daysAgo(1) });
    await recordClick({ link: await resolved("ws-theirs"), request: visit({}), occurredAt: daysAgo(1) });

    const d = await getWorkspaceStats(actor, { range: "7d", filters: { source: "qr" } }, NOW);
    expect(d.totals.clicks).toBe(1);
    expect(d.top.distinct).toBe(1);
    expect(d.bio).toBeNull();
  });
});

describe("Workspace stats shaping", () => {
  it("lines up views and trends with the Click buckets", () => {
    const w = statsWindow("7d", NOW);
    const zero = { clicks: 0, people: 0, qr: 0, bio: 0 };
    const series = w.buckets.map((b) => ({ key: b.key, start: b.start.toISOString(), ...zero, prev: zero }));
    const out = withViews(w, series, [{ bucket: "2027-03-10", views: 4 }], [{ bucket: "2027-03-03", views: 2 }]);
    expect(out.at(-1)).toMatchObject({ views: 4, prev: { views: 2 } });
    expect(trendOf(w, [{ bucket: "2027-03-09", clicks: 3 }])).toEqual([0, 0, 0, 0, 0, 3, 0]);
  });

  it("tells the story in one sentence", () => {
    const r = workspaceRecap({ clicks: 120, previous: 100, range: "30d", topLink: "ruka.to/kiln", bioShare: 25, qrShare: 30 });
    expect(`${r.lead}, ${r.trend?.text}${r.rest}`).toBe("120 clicks across your links in the last 30 days, up 20%. ruka.to/kiln brought the most, your link in bio sent 25% and QR scans brought 30%.");
    expect(workspaceRecap({ clicks: 0, previous: 0, range: "7d", topLink: null, bioShare: 0, qrShare: 0 }).trend).toBeNull();
  });
});
