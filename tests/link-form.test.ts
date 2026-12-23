import { describe, expect, it } from "vitest";
import { getLinkTagNames } from "@/server/data/tags";
import { checkSlug, createLink, deleteLink, getLink, updateLink } from "@/server/services/links";
import { resolveRedirect } from "@/server/services/redirects";
import { isPreviewFetcher, socialPreviewHtml } from "@/server/preview/social";
import { createMember } from "./support/factories";
import { UA } from "./support/requests";

const tomorrow = () => new Date(Date.now() + 86_400_000);

describe("creating a Link with options", () => {
  it("stores expiry, password, redirect type, preview and tags in one go", async () => {
    const { actor } = await createMember();
    const link = await createLink(actor, {
      destination: "https://eventbrite.com/e/winter-rooftop",
      slug: "winter",
      expiresAt: tomorrow(),
      password: "open-sesame",
      redirectStatus: 301,
      previewTitle: "  Tickets are up  ",
      tags: ["Events", "events", " nye "],
    });
    const stored = await getLink(actor, link.id);
    expect(stored).toMatchObject({ redirectStatus: 301, previewTitle: "Tickets are up" });
    expect(stored.passwordHash).toMatch(/.+/);
    expect(stored.passwordHash).not.toContain("open-sesame");
    expect(await getLinkTagNames(link.id)).toEqual(["Events", "nye"]);
  });

  it("rejects a past expiry before creating anything", async () => {
    const { actor } = await createMember();
    await expect(createLink(actor, { destination: "https://a-site.com/", slug: "late", expiresAt: new Date(Date.now() - 1000) })).rejects.toMatchObject({
      fields: { expiresAt: ["Choose an expiry in the future."] },
    });
    expect((await checkSlug(actor, "late")).available).toBe(true);
  });

  it("replaces tags on update and reuses existing ones", async () => {
    const { actor } = await createMember();
    const link = await createLink(actor, { destination: "https://a-site.com/", tags: ["campaign"] });
    await updateLink(actor, link.id, { tags: ["Campaign", "spring"] });
    expect(await getLinkTagNames(link.id)).toEqual(["campaign", "spring"]);
    await updateLink(actor, link.id, { tags: [] });
    expect(await getLinkTagNames(link.id)).toEqual([]);
  });
});

describe("checking a Slug", () => {
  it("explains taken, retired, reserved and badly shaped names", async () => {
    const { actor } = await createMember();
    const taken = await createLink(actor, { destination: "https://a-site.com/", slug: "taken-one" });
    const gone = await createLink(actor, { destination: "https://a-site.com/", slug: "gone-one" });
    await deleteLink(actor, gone.id);

    expect(await checkSlug(actor, "Fresh-Name")).toEqual({ available: true, slug: "fresh-name" });
    expect(await checkSlug(actor, "taken-one")).toMatchObject({ available: false, reason: "That name is taken." });
    expect(await checkSlug(actor, "gone-one")).toMatchObject({ available: false, reason: "That name was used before and can't be reused." });
    expect(await checkSlug(actor, "links")).toMatchObject({ available: false, reason: "That word is reserved by Ruka." });
    expect((await checkSlug(actor, "no spaces")).available).toBe(false);
    // A Link keeps its own name when edited.
    expect(await checkSlug(actor, "taken-one", taken.id)).toEqual({ available: true, slug: "taken-one" });
  });
});

describe("custom social previews", () => {
  it("are returned with the redirect only when set", async () => {
    const { actor } = await createMember();
    await createLink(actor, { destination: "https://a-site.com/", slug: "plain-one" });
    await createLink(actor, { destination: "https://a-site.com/", slug: "card-one", previewTitle: "Tickets", previewDescription: "Sat 28 Dec" });
    const plain = await resolveRedirect({ host: "ruka.test", slug: "plain-one" });
    const card = await resolveRedirect({ host: "ruka.test", slug: "card-one" });
    expect(plain).not.toHaveProperty("preview");
    expect(card).toMatchObject({ kind: "redirect", preview: { title: "Tickets", description: "Sat 28 Dec" } });
  });

  it("go to preview fetchers, never to browsers", () => {
    expect(isPreviewFetcher(UA.slackbot)).toBe(true);
    expect(isPreviewFetcher(UA.facebook)).toBe(true);
    expect(isPreviewFetcher(UA.chromeMac)).toBe(false);
    expect(isPreviewFetcher(UA.iphoneSafari)).toBe(false);
    expect(isPreviewFetcher(null)).toBe(false);
  });

  it("escape everything they print", () => {
    const html = socialPreviewHtml({ title: `"><script>x</script>`, description: "a & b", shortUrl: "https://ruka.test/x", destination: `https://a-site.com/?q="'<>` });
    expect(html).not.toContain("<script>");
    expect(html).toContain("&quot;&gt;&lt;script&gt;");
    expect(html).toContain("a &amp; b");
    expect(html).toContain('content="0;url=https://a-site.com/?q=&quot;&#39;&lt;&gt;"');
  });
});
