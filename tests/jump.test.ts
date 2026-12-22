import { describe, expect, it } from "vitest";
import { createLink } from "@/server/services/links";
import { jumpSearch } from "@/server/services/jump";
import { createPage } from "@/server/services/pages";
import { createMember } from "./support/factories";

describe("jump menu search", () => {
  it("finds this Workspace's Links by Slug or destination, exact Slug first", async () => {
    const { actor } = await createMember();
    const other = await createMember();
    await createLink(actor, { destination: "https://example.com/menu-old", slug: "menu-2024" });
    const menu = await createLink(actor, { destination: "https://example.com/food", slug: "menu" });
    await createLink(actor, { destination: "https://shopfront.example.com/x", slug: "shop" });
    await createLink(other.actor, { destination: "https://example.com/menu", slug: `menu${Date.now()}` });

    const found = await jumpSearch(actor, " MENU ");
    expect(found.links.map((l) => l.slug)).toEqual(["menu", "menu-2024"]);
    expect(found.links[0]).toMatchObject({ id: menu.id, host: "ruka.test", hasQr: false });
    expect((await jumpSearch(actor, "shopfront")).links.map((l) => l.slug)).toEqual(["shop"]);
    expect((await jumpSearch(actor, "100%")).links).toEqual([]);
  });

  it("shows recent Links and finds link in bio Pages by name or handle", async () => {
    const { actor } = await createMember();
    for (const slug of ["a1", "a2", "a3", "a4", "a5"]) await createLink(actor, { destination: "https://example.com", slug: `${slug}${Date.now()}` });
    const handle = `amina${Date.now().toString(36)}`;
    await createPage(actor, { handle, name: "Amina's shop" });
    const empty = await jumpSearch(actor, "");
    expect(empty.links).toHaveLength(4);
    expect(empty.links[0].slug.startsWith("a5")).toBe(true);
    expect((await jumpSearch(actor, "amina's")).pages).toEqual([expect.objectContaining({ handle })]);
    expect((await jumpSearch(actor, handle)).pages).toHaveLength(1);
  });
});
