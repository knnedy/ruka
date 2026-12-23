import { describe, expect, it } from "vitest";
import { recordClick } from "@/server/services/analytics";
import { createLink } from "@/server/services/links";
import { getLinkDetails } from "@/server/services/link-details";
import { resolveRedirect } from "@/server/services/redirects";
import { AppError } from "@/server/errors";
import { createMember } from "./support/factories";
import { UA, visit } from "./support/requests";

const NOW = new Date("2027-03-10T15:00:00Z");
const daysAgo = (n: number, hour = 12) => new Date(Date.UTC(2027, 2, 10 - n, hour));

async function setup() {
  const owner = await createMember();
  const created = await createLink(owner.actor, { destination: "https://example.com/", slug: "promo" });
  const outcome = await resolveRedirect({ host: "ruka.test", slug: "promo" });
  if (outcome.kind !== "redirect") throw new Error("expected a redirect");
  return { owner, id: created.id, link: outcome.link };
}

const kenya = { "x-vercel-ip-country": "KE", "x-vercel-ip-city": "Nairobi" };
const instagram = { ...kenya, referer: "https://l.instagram.com/" };

describe("Link details", () => {
  it("counts Clicks, people, QR scans and sources, leaving bots out", async () => {
    const { owner, link, id } = await setup();
    await recordClick({ link, request: visit({ headers: instagram }), occurredAt: daysAgo(1) });
    await recordClick({ link, request: visit({ headers: instagram }), occurredAt: daysAgo(1) });
    await recordClick({ link, request: visit({ path: "/promo?qr=1", ip: "198.51.100.9", headers: kenya, userAgent: UA.iphoneSafari }), occurredAt: daysAgo(2) });
    await recordClick({ link, request: visit({ userAgent: UA.slackbot }), occurredAt: daysAgo(1) });

    const d = await getLinkDetails(owner.actor, id, { range: "7d", filters: {} }, NOW);
    expect(d.totals).toEqual({ clicks: 3, people: 2, qr: 1, bio: 0 });
    expect(d.breakdowns.source.items.map((s) => [s.label, s.clicks, s.share])).toEqual([["Instagram", 2, 67], ["QR code", 1, 33]]);
    expect(d.breakdowns.city.items[0]).toMatchObject({ value: "Nairobi", clicks: 3, country: "KE" });
    expect(d.series).toHaveLength(7);
    expect(d.series.find((p) => p.key === "2027-03-09")?.clicks).toBe(2);
    expect(d.recent).toHaveLength(3);
    expect(d.recent[0]).toMatchObject({ place: "Nairobi", source: "instagram.com" });
  });

  it("narrows every number to a filter and compares with the period before", async () => {
    const { owner, link, id } = await setup();
    await recordClick({ link, request: visit({ headers: instagram }), occurredAt: daysAgo(1) });
    await recordClick({ link, request: visit({ path: "/promo?qr=1", headers: kenya }), occurredAt: daysAgo(1) });
    await recordClick({ link, request: visit({ headers: instagram }), occurredAt: daysAgo(9) });

    const d = await getLinkDetails(owner.actor, id, { range: "7d", filters: { source: "instagram.com" } }, NOW);
    expect(d.totals.clicks).toBe(1);
    expect(d.previous.clicks).toBe(1);
    expect(d.breakdowns.source.items).toHaveLength(1);
  });

  it("refuses a Link from another Workspace", async () => {
    const { id } = await setup();
    const stranger = await createMember();
    const error = await getLinkDetails(stranger.actor, id, { range: "30d", filters: {} }, NOW).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(AppError);
  });
});
