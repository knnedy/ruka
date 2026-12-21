import { describe, expect, it } from "vitest";
import { recordClick } from "@/server/services/analytics";
import { createLink } from "@/server/services/links";
import { resolveRedirect } from "@/server/services/redirects";
import { createMember, sessionCookie } from "./support/factories";
import { UA, VISITOR_IP, visit } from "./support/requests";

async function promoLink() {
  const owner = await createMember();
  await createLink(owner.actor, { destination: "https://example.com/promo", slug: "promo" });
  const outcome = await resolveRedirect({ host: "ruka.test", slug: "promo" });
  if (outcome.kind !== "redirect") throw new Error("expected a redirect");
  return { owner, link: outcome.link };
}

describe("recordClick: what is stored", () => {
  it("keeps coarse location, device and browser, but never the IP or full user agent", async () => {
    const { link } = await promoLink();
    const event = await recordClick({
      link,
      request: visit({
        userAgent: UA.iphoneSafari,
        headers: {
          "x-vercel-ip-country": "KE",
          "x-vercel-ip-country-region": "30",
          "x-vercel-ip-city": "Nairobi%20West",
          "x-vercel-ip-latitude": "-1.3",
          "x-vercel-ip-postal-code": "00100",
        },
      }),
    });

    expect(event).toMatchObject({
      kind: "click",
      linkId: link.id,
      workspaceId: link.workspaceId,
      surface: "direct",
      country: "KE",
      region: "30",
      city: "Nairobi West",
      deviceType: "mobile",
      os: "iOS",
      isBot: false,
      isOwner: false,
    });
    const stored = JSON.stringify(event);
    for (const secret of [VISITOR_IP, UA.iphoneSafari, "-1.3", "00100"]) expect(stored).not.toContain(secret);
  });

  it("records UTM tags from the short Link's URL, and QR scans as their own surface", async () => {
    const { link } = await promoLink();
    const event = await recordClick({
      link,
      request: visit({ path: "/promo?utm_source=newsletter&utm_medium=email&utm_campaign=spring&qr=1" }),
    });
    expect(event).toMatchObject({
      utmSource: "newsletter",
      utmMedium: "email",
      utmCampaign: "spring",
      surface: "qr",
    });
  });

  it("leaves location unknown when there are no location headers", async () => {
    const { link } = await promoLink();
    const event = await recordClick({ link, request: visit() });
    expect(event).toMatchObject({ country: null, region: null, city: null });
  });
});

describe("recordClick: referrers", () => {
  it.each([
    [undefined, "direct", null],
    ["https://www.google.com/", "search", "www.google.com"],
    ["https://chatgpt.com/", "ai", "chatgpt.com"],
    ["https://www.perplexity.ai/search?q=x", "ai", "www.perplexity.ai"],
    ["https://t.co/abc", "social", "t.co"],
    ["https://l.instagram.com/?u=x", "social", "l.instagram.com"],
    ["https://mail.google.com/mail/u/0/", "email", "mail.google.com"],
    ["https://someblog.example/post", "other", "someblog.example"],
  ])("categorises referrer %s as %s", async (referer, category, host) => {
    const { link } = await promoLink();
    const event = await recordClick({ link, request: visit({ headers: referer ? { referer } : {} }) });
    expect(event).toMatchObject({ referrerCategory: category, referrerHost: host });
  });

  it("counts traffic tagged utm_source=chatgpt.com as AI even without a referrer", async () => {
    const { link } = await promoLink();
    const event = await recordClick({ link, request: visit({ path: "/promo?utm_source=chatgpt.com" }) });
    expect(event.referrerCategory).toBe("ai");
  });
});

describe("recordClick: bots", () => {
  it.each([
    ["Slack's link preview", { userAgent: UA.slackbot }],
    ["Facebook's crawler", { userAgent: UA.facebook }],
    ["an AI agent fetching for a user", { userAgent: UA.chatgptUser }],
    ["a headless browser", { userAgent: UA.headless }],
    ["an empty user agent", { userAgent: "" }],
    ["a HEAD probe", { method: "HEAD" }],
    ["a browser prefetch", { headers: { "sec-purpose": "prefetch" } }],
  ])("flags %s as a bot, storing it rather than dropping it", async (_, options) => {
    const { link } = await promoLink();
    const event = await recordClick({ link, request: visit(options) });
    expect(event.isBot).toBe(true);
    expect(event.botReason).toBeTruthy();
  });

  it("doesn't flag real browsers", async () => {
    const { link } = await promoLink();
    expect((await recordClick({ link, request: visit({ userAgent: UA.iphoneSafari }) })).isBot).toBe(false);
  });
});

describe("recordClick: visitor keys", () => {
  it("gives the same visitor the same key within a day and Workspace", async () => {
    const { link } = await promoLink();
    const a = await recordClick({ link, request: visit() });
    const b = await recordClick({ link, request: visit() });
    const c = await recordClick({ link, request: visit({ ip: "198.51.100.9" }) });
    expect(a.visitorKey).toBe(b.visitorKey);
    expect(c.visitorKey).not.toBe(a.visitorKey);
  });

  it("can't link a visitor across days or across Workspaces", async () => {
    const { link } = await promoLink();
    const other = await createMember();
    await createLink(other.actor, { destination: "https://example.com/other", slug: "other" });
    const otherOutcome = await resolveRedirect({ host: "ruka.test", slug: "other" });
    if (otherOutcome.kind !== "redirect") throw new Error("expected a redirect");

    const today = await recordClick({ link, request: visit() });
    const tomorrow = await recordClick({ link, request: visit(), occurredAt: new Date(Date.now() + 86_400_000) });
    const elsewhere = await recordClick({ link: otherOutcome.link, request: visit() });
    expect(tomorrow.visitorKey).not.toBe(today.visitorKey);
    expect(elsewhere.visitorKey).not.toBe(today.visitorKey);
  });
});

describe("recordClick: owner visits", () => {
  it("marks visits by a signed-in Member of the Link's Workspace", async () => {
    const { owner, link } = await promoLink();
    const cookie = await sessionCookie(owner.user.email);
    expect((await recordClick({ link, request: visit({ headers: { cookie } }) })).isOwner).toBe(true);
  });

  it("doesn't mark visits by signed-in users from other Workspaces", async () => {
    const { link } = await promoLink();
    const stranger = await createMember();
    const cookie = await sessionCookie(stranger.user.email);
    expect((await recordClick({ link, request: visit({ headers: { cookie } }) })).isOwner).toBe(false);
  });
});
