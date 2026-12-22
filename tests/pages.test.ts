import { and, eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { visibleBlocks } from "@/lib/pages/visibility";
import { embedUrl } from "@/lib/pages/embeds";
import db from "@/server/db";
import { analyticsEvents, dailyPageStats, pages } from "@/server/db/schema";
import { recordClick, recordPageView } from "@/server/services/analytics";
import { createLink, setLinkStatus } from "@/server/services/links";
import { createPage, discardDraft, getPage, getPublishedPage, publishPage, readDocument, renamePage, saveDraft } from "@/server/services/pages";
import { resolveRedirect } from "@/server/services/redirects";
import { createMember } from "./support/factories";
import { visit } from "./support/requests";

const doc = (blocks: unknown[] = [], theme: Record<string, unknown> = { baseThemeId: "paper" }) => ({
  profile: { displayName: "Amina Otieno", bio: "Ceramics from Nairobi" },
  theme,
  seo: {},
  blocks,
});

describe("Pages", () => {
  it("claims a Handle, and refuses taken, reserved and badly shaped ones", async () => {
    const { actor } = await createMember();
    const other = await createMember();
    const page = await createPage(actor, { handle: "Amina", name: "Studio" });
    expect(page.handle).toBe("amina");
    await expect(createPage(other.actor, { handle: "AMINA", name: "x" })).rejects.toMatchObject({ message: "That address is taken." });
    await expect(createPage(actor, { handle: "links", name: "x" })).rejects.toMatchObject({ fields: { handle: ["That word is reserved by Ruka."] } });
    await expect(createPage(actor, { handle: "no spaces", name: "x" })).rejects.toMatchObject({ code: "invalid" });
  });

  it("allows up to 3 Pages per Workspace", async () => {
    const { actor } = await createMember();
    for (const h of ["one-p", "two-p", "three-p"]) await createPage(actor, { handle: h, name: h });
    await expect(createPage(actor, { handle: "four-p", name: "x" })).rejects.toMatchObject({ code: "limit_exceeded" });
  });

  it("shows visitors only what was published, and can go back to it", async () => {
    const { actor } = await createMember();
    const page = await createPage(actor, { handle: "drafty", name: "Drafty" });
    expect(await getPublishedPage("drafty")).toBeNull();

    await saveDraft(actor, page.id, doc([{ id: crypto.randomUUID(), type: "heading", text: "First" }]));
    await publishPage(actor, page.id);
    await saveDraft(actor, page.id, doc([{ id: crypto.randomUUID(), type: "heading", text: "Second" }]));

    const live = await getPublishedPage("DRAFTY");
    expect(live?.document.blocks).toMatchObject([{ text: "First" }]);
    expect((await getPage(actor, page.id)).hasChanges).toBe(true);

    await discardDraft(actor, page.id);
    expect((await getPage(actor, page.id)).draft.blocks).toMatchObject([{ text: "First" }]);
    expect((await getPage(actor, page.id)).hasChanges).toBe(false);
  });

  it("only lets Blocks use the Workspace's own Links, and resolves them for visitors", async () => {
    const owner = await createMember();
    const stranger = await createMember();
    const mine = await createLink(owner.actor, { destination: "https://shop-site.com/spring", slug: "spring-kiln" });
    const theirs = await createLink(stranger.actor, { destination: "https://evil-site.com/", slug: "theirs-x" });
    const page = await createPage(owner.actor, { handle: "studio", name: "Studio" });

    await expect(saveDraft(owner.actor, page.id, doc([{ id: crypto.randomUUID(), type: "link", linkId: theirs.id, label: "x" }]))).rejects.toMatchObject({ code: "invalid" });
    await saveDraft(owner.actor, page.id, doc([{ id: crypto.randomUUID(), type: "link", linkId: mine.id, label: "Shop" }]));
    await publishPage(owner.actor, page.id);

    const live = await getPublishedPage("studio");
    expect(live?.links[mine.id]).toEqual({ id: mine.id, href: `/spring-kiln?via=${page.id}`, active: true, host: "shop-site.com", icon: null });
    await setLinkStatus(owner.actor, mine.id, "paused");
    expect((await getPublishedPage("studio"))?.links[mine.id].active).toBe(false);
  });

  it("warns about hard-to-read colours without blocking the save", async () => {
    const { actor } = await createMember();
    const page = await createPage(actor, { handle: "pale", name: "Pale" });
    const result = await saveDraft(actor, page.id, doc([], { baseThemeId: "paper", overrides: { palette: { light: { text: "#dddddd" } } } }));
    expect(result.warnings.map((w) => w.pair)).toContain("text on background");
  });

  it("renames a Handle and treats documents with unknown themes as the default", async () => {
    const { actor } = await createMember();
    const page = await createPage(actor, { handle: "old-name", name: "Old" });
    expect((await renamePage(actor, page.id, { handle: "New-Name" })).handle).toBe("new-name");
    expect(readDocument({ ...doc(), theme: { baseThemeId: "default", overrides: { fontId: "comic-sans" } } }).theme).toEqual({ baseThemeId: "paper", colorScheme: "system", overrides: {} });
  });
});

describe("Page analytics", () => {
  it("counts Page views and Clicks from the Page, in the Link's and the Page's stats", async () => {
    const { actor } = await createMember();
    const link = await createLink(actor, { destination: "https://shop-site.com/spring", slug: "via-page" });
    const page = await createPage(actor, { handle: "counted", name: "Counted" });
    const day = "2027-03-10";

    await recordPageView({ page: { id: page.id, workspaceId: actor.workspaceId }, request: visit({ path: "/@counted" }), occurredAt: new Date(`${day}T10:00:00Z`) });
    const outcome = await resolveRedirect({ host: "ruka.test", slug: "via-page" });
    if (outcome.kind !== "redirect") throw new Error("expected a redirect");
    const click = await recordClick({ link: outcome.link, request: visit({ path: `/via-page?via=${page.id}` }), occurredAt: new Date(`${day}T10:01:00Z`) });
    expect(click).toMatchObject({ surface: "page", viaPageId: page.id, linkId: link.id });

    const [total] = await db.select().from(dailyPageStats).where(and(eq(dailyPageStats.pageId, page.id), eq(dailyPageStats.dimension, "total")));
    expect(total).toMatchObject({ views: 1, visitors: 1, clicks: 1 });
  });

  it("ignores a via marker for another Workspace's Page", async () => {
    const owner = await createMember();
    const other = await createMember();
    await createLink(owner.actor, { destination: "https://shop-site.com/", slug: "not-via" });
    const foreign = await createPage(other.actor, { handle: "foreign", name: "Foreign" });
    const outcome = await resolveRedirect({ host: "ruka.test", slug: "not-via" });
    if (outcome.kind !== "redirect") throw new Error("expected a redirect");
    const click = await recordClick({ link: outcome.link, request: visit({ path: `/not-via?via=${foreign.id}` }) });
    expect(click).toMatchObject({ surface: "direct", viaPageId: null });
    expect(await db.select().from(analyticsEvents).where(eq(analyticsEvents.pageId, foreign.id))).toEqual([]);
    expect(await db.select().from(pages).where(eq(pages.id, foreign.id))).toHaveLength(1);
  });
});

describe("Page rendering rules", () => {
  it("turns shared media URLs into privacy-friendlier embeds and rejects the rest", () => {
    expect(embedUrl("youtube", "https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
    expect(embedUrl("youtube", "https://youtu.be/dQw4w9WgXcQ")).toBe("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
    expect(embedUrl("spotify", "https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC")).toBe("https://open.spotify.com/embed/track/4uLU6hMCjMI75M1A2tKUQC");
    expect(embedUrl("soundcloud", "https://soundcloud.com/artist/track")).toContain("w.soundcloud.com/player/?url=https%3A%2F%2Fsoundcloud.com%2Fartist%2Ftrack");
    expect(embedUrl("youtube", "https://evil.com/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(embedUrl("youtube", "http://youtube.com/watch?v=dQw4w9WgXcQ")).toBeNull();
  });

  it("shows Blocks only inside their schedule and while their Link works", () => {
    const now = Date.parse("2027-03-10T12:00:00Z");
    const id = () => crypto.randomUUID();
    const blocks = [
      { id: id(), type: "heading", text: "always", hidden: false, featured: false, sensitive: false, size: "auto", showFrom: null, hideAfter: null },
      { id: id(), type: "heading", text: "later", hidden: false, featured: false, sensitive: false, size: "auto", showFrom: "2027-03-11T00:00:00Z", hideAfter: null },
      { id: id(), type: "heading", text: "ended", hidden: false, featured: false, sensitive: false, size: "auto", showFrom: null, hideAfter: "2027-03-09T00:00:00Z" },
      { id: id(), type: "heading", text: "hidden", hidden: true, featured: false, sensitive: false, size: "auto", showFrom: null, hideAfter: null },
      { id: id(), type: "link", linkId: "paused-link", label: "paused", hidden: false, featured: false, sensitive: false, size: "auto", showFrom: null, hideAfter: null, thumbnailUploadId: null },
    ] as Parameters<typeof visibleBlocks>[0];
    const refs = { links: { "paused-link": { href: "/x", active: false } }, images: {} };
    expect(visibleBlocks(blocks, refs, now).map((b) => (b.type === "heading" ? b.text : b.type))).toEqual(["always"]);
  });
});
