import { describe, expect, it } from "vitest";
import { getLinkStats, recordClick } from "@/server/services/analytics";
import { createLink } from "@/server/services/links";
import { resolveRedirect } from "@/server/services/redirects";
import { AppError } from "@/server/errors";
import { createMember, sessionCookie } from "./support/factories";
import { UA, visit } from "./support/requests";

const DAY = "2027-03-10";
const at = (day: string, hour = 12) => new Date(`${day}T${String(hour).padStart(2, "0")}:00:00Z`);

async function setup() {
  const owner = await createMember();
  const created = await createLink(owner.actor, { destination: "https://example.com/", slug: "promo" });
  const outcome = await resolveRedirect({ host: "ruka.test", slug: "promo" });
  if (outcome.kind !== "redirect") throw new Error("expected a redirect");
  return { owner, linkId: created.id, link: outcome.link };
}

const kenya = { "x-vercel-ip-country": "KE", "x-vercel-ip-city": "Nairobi" };
const usa = { "x-vercel-ip-country": "US", "x-vercel-ip-city": "Austin" };

describe("Link analytics", () => {
  it("counts Clicks and unique visitors per day", async () => {
    const { owner, link, linkId } = await setup();
    for (let i = 0; i < 3; i++) await recordClick({ link, request: visit({ headers: kenya }), occurredAt: at(DAY) });
    await recordClick({ link, request: visit({ ip: "198.51.100.9", headers: usa }), occurredAt: at(DAY) });

    const stats = await getLinkStats(owner.actor, linkId, { from: DAY, to: DAY });
    expect(stats.totals).toEqual({ clicks: 4, visitors: 2, botClicks: 0 });
    expect(stats.timeseries).toEqual([{ day: DAY, clicks: 4, visitors: 2 }]);
    expect(stats.breakdowns.country).toEqual([
      { value: "KE", clicks: 3, visitors: 1 },
      { value: "US", clicks: 1, visitors: 1 },
    ]);
    expect(stats.breakdowns.city).toContainEqual({ value: "KE/Nairobi", clicks: 3, visitors: 1 });
  });

  it("excludes bots by default and shows them when asked", async () => {
    const { owner, link, linkId } = await setup();
    await recordClick({ link, request: visit(), occurredAt: at(DAY) });
    await recordClick({ link, request: visit({ userAgent: UA.slackbot }), occurredAt: at(DAY) });

    const people = await getLinkStats(owner.actor, linkId, { from: DAY, to: DAY });
    expect(people.totals).toEqual({ clicks: 1, visitors: 1, botClicks: 1 });
    const everyone = await getLinkStats(owner.actor, linkId, { from: DAY, to: DAY, includeBots: true });
    expect(everyone.totals.clicks).toBe(2);
    expect(everyone.timeseries[0].clicks).toBe(2);
  });

  it("never counts the owner's own visits", async () => {
    const { owner, link, linkId } = await setup();
    const cookie = await sessionCookie(owner.user.email);
    await recordClick({ link, request: visit({ headers: { cookie } }), occurredAt: at(DAY) });

    const stats = await getLinkStats(owner.actor, linkId, { from: DAY, to: DAY, includeBots: true });
    expect(stats.totals).toEqual({ clicks: 0, visitors: 0, botClicks: 0 });
  });

  it("splits by UTC day, counting a returning visitor once per day", async () => {
    const { owner, link, linkId } = await setup();
    await recordClick({ link, request: visit(), occurredAt: at("2027-03-10", 23) });
    await recordClick({ link, request: visit(), occurredAt: at("2027-03-11", 1) });

    const stats = await getLinkStats(owner.actor, linkId, { from: "2027-03-10", to: "2027-03-11" });
    expect(stats.timeseries).toEqual([
      { day: "2027-03-10", clicks: 1, visitors: 1 },
      { day: "2027-03-11", clicks: 1, visitors: 1 },
    ]);
    expect(stats.totals.visitors).toBe(2);
  });

  it("breaks down referrers, devices and campaigns", async () => {
    const { owner, link, linkId } = await setup();
    await recordClick({
      link,
      request: visit({ path: "/promo?utm_campaign=spring", userAgent: UA.iphoneSafari, headers: { referer: "https://chatgpt.com/" } }),
      occurredAt: at(DAY),
    });

    const { breakdowns } = await getLinkStats(owner.actor, linkId, { from: DAY, to: DAY });
    expect(breakdowns.referrer_category).toEqual([{ value: "ai", clicks: 1, visitors: 1 }]);
    expect(breakdowns.device_type).toEqual([{ value: "mobile", clicks: 1, visitors: 1 }]);
    expect(breakdowns.utm_campaign).toEqual([{ value: "spring", clicks: 1, visitors: 1 }]);
    expect(breakdowns.surface).toEqual([{ value: "direct", clicks: 1, visitors: 1 }]);
  });

  it("only shows analytics to the Link's Workspace", async () => {
    const { linkId } = await setup();
    const stranger = await createMember();
    const error = await getLinkStats(stranger.actor, linkId, { from: DAY, to: DAY }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).code).toBe("not_found");
  });
});
