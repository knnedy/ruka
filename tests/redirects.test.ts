import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import db from "@/server/db";
import { links } from "@/server/db/schema";
import { createLink, deleteLink, updateLink } from "@/server/services/links";
import { resolveRedirect } from "@/server/services/redirects";
import { unlockLink } from "@/server/services/unlock";
import { visit } from "./support/requests";
import { createMember } from "./support/factories";

const host = "ruka.test";

async function makeLink(slug = "promo", destination = "https://example.com/promo") {
  const { actor } = await createMember();
  const link = await createLink(actor, { destination, slug });
  return { actor, link };
}

async function setColumns(id: string, values: Partial<typeof links.$inferInsert>) {
  await db.update(links).set(values).where(eq(links.id, id));
}

describe("resolveRedirect", () => {
  it("redirects to the Destination with a temporary redirect by default", async () => {
    const { link } = await makeLink();
    expect(await resolveRedirect({ host, slug: "promo" })).toMatchObject({
      kind: "redirect",
      status: 302,
      destination: "https://example.com/promo",
      link: { id: link.id, workspaceId: link.workspaceId },
    });
  });

  it("uses a permanent redirect when the Link asks for one", async () => {
    const { actor, link } = await makeLink();
    await updateLink(actor, link.id, { redirectStatus: 301 });
    expect(await resolveRedirect({ host, slug: "promo" })).toMatchObject({ kind: "redirect", status: 301 });
  });

  it("matches Slugs and hosts without regard to case", async () => {
    await makeLink();
    expect((await resolveRedirect({ host: "RUKA.test", slug: "PrOmO" })).kind).toBe("redirect");
  });

  it.each([
    ["an unknown Slug", "ruka.test", "nothing-here"],
    ["an unknown host", "elsewhere.example", "promo"],
    ["a malformed Slug", "ruka.test", "../../etc"],
  ])("is not found for %s", async (_, h, slug) => {
    await makeLink();
    expect((await resolveRedirect({ host: h, slug })).kind).toBe("not_found");
  });

  it("is not found for a Retired slug, revealing nothing", async () => {
    const { actor, link } = await makeLink();
    await deleteLink(actor, link.id);
    expect(await resolveRedirect({ host, slug: "promo" })).toEqual({ kind: "not_found" });
  });

  it("stops paused Links without deleting them", async () => {
    const { link } = await makeLink();
    await setColumns(link.id, { status: "paused" });
    expect((await resolveRedirect({ host, slug: "promo" })).kind).toBe("paused");
  });

  it("reports expired Links", async () => {
    const { link } = await makeLink();
    await setColumns(link.id, { expiresAt: new Date(Date.now() - 1000) });
    expect((await resolveRedirect({ host, slug: "promo" })).kind).toBe("expired");
  });

  it("blocks harmful Links ahead of any other state", async () => {
    const { link } = await makeLink();
    await setColumns(link.id, { flag: "blocked", status: "paused", expiresAt: new Date(Date.now() - 1000) });
    expect(await resolveRedirect({ host, slug: "promo" })).toEqual({ kind: "blocked", slug: "promo" });
  });

  it("warns before flagged Links until the visitor chooses to continue", async () => {
    const { link } = await makeLink();
    await setColumns(link.id, { flag: "warned" });
    expect((await resolveRedirect({ host, slug: "promo" })).kind).toBe("warning");
    expect((await resolveRedirect({ host, slug: "promo", warningAccepted: true })).kind).toBe("redirect");
  });

  it("asks for the password until the Link is unlocked", async () => {
    const { actor, link } = await makeLink();
    await updateLink(actor, link.id, { password: "open-sesame" });
    expect(await resolveRedirect({ host, slug: "promo" })).toEqual({ kind: "password", slug: "promo" });
    const { token } = await unlockLink({ host, slug: "promo", password: "open-sesame", headers: visit().headers });
    expect((await resolveRedirect({ host, slug: "promo", unlockToken: token })).kind).toBe("redirect");
  });

  it("never exposes the Destination for gated outcomes", async () => {
    const { actor, link } = await makeLink();
    await updateLink(actor, link.id, { password: "open-sesame" });
    expect(JSON.stringify(await resolveRedirect({ host, slug: "promo" }))).not.toContain("example.com");
  });
});
