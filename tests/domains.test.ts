import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it, vi } from "vitest";
import db from "@/server/db";
import { domains, links, retiredSlugs, workspaces } from "@/server/db/schema";
import { deleteAccountData } from "@/server/services/account";
import { addDomain, checkDomain, getSharedDomain, listDomains, removeDomain, resolveDomainRoot, setDefaultDomain, setDomainRoot } from "@/server/services/domains";
import { createLink } from "@/server/services/links";
import { createPage, emptyDocument, getPublishedPage, publishPage, saveDraft } from "@/server/services/pages";
import { resolveRedirect } from "@/server/services/redirects";
import { createMember } from "./support/factories";

const dns = vi.hoisted(() => ({ txt: new Map<string, string[]>() }));
vi.mock("@/server/integrations/domain-host", () => ({
  domainHost: { target: { cname: "cname.example", ip: "76.76.21.21" }, add: async () => ({ ok: true }), remove: async () => {}, configured: async () => true },
  txtRecords: async (name: string) => dns.txt.get(name) ?? [],
}));

const unique = () => `go${Math.random().toString(36).slice(2, 8)}.example.co.ke`;

async function connect(actor: Parameters<typeof addDomain>[0], hostname = unique()) {
  const added = await addDomain(actor, `https://${hostname.toUpperCase()}/`);
  const txt = added.records.find((r) => r.type === "TXT")!;
  dns.txt.set(`_ruka.${hostname}`, [txt.value]);
  await checkDomain(actor, added.id);
  return added;
}

beforeEach(() => dns.txt.clear());

describe("custom Domains", () => {
  it("connects only once the ownership record is found, and only then redirects", async () => {
    const { actor } = await createMember();
    const hostname = unique();
    const added = await addDomain(actor, hostname);
    expect(added).toMatchObject({ hostname, status: "pending" });
    expect(added.records[0]).toEqual({ type: "CNAME", name: hostname.split(".")[0], value: "cname.example" });

    const first = await checkDomain(actor, added.id);
    expect(first.found).toEqual({ routing: true, ownership: false });
    expect(first.domain.status).toBe("pending");

    dns.txt.set(`_ruka.${hostname}`, ["something-else", added.records[1].value]);
    expect((await checkDomain(actor, added.id)).domain.status).toBe("connected");
  });

  it("puts new Links on the default Domain and redirects there only while connected", async () => {
    const { actor } = await createMember();
    const d = await connect(actor);
    await setDefaultDomain(actor, d.id);
    const link = await createLink(actor, { destination: "https://example.com/menu", slug: "menu" });
    expect(link.host).toBe(d.hostname);
    expect((await resolveRedirect({ host: d.hostname, slug: "menu" })).kind).toBe("redirect");
    expect((await resolveRedirect({ host: (await getSharedDomain()).hostname, slug: "menu" })).kind).toBe("not_found");

    await setDefaultDomain(actor, null);
    expect((await createLink(actor, { destination: "https://example.com/b" })).host).toBe((await getSharedDomain()).hostname);
  });

  it("won't use a Domain that isn't connected for new links", async () => {
    const { actor } = await createMember();
    const added = await addDomain(actor, unique());
    await expect(setDefaultDomain(actor, added.id)).rejects.toMatchObject({ message: "Connect the domain before using it for new links." });
  });

  it("lets another Workspace take over an unverified claim, never a verified one", async () => {
    const a = await createMember();
    const b = await createMember();
    const hostname = unique();
    await addDomain(a.actor, hostname);
    await expect(addDomain(a.actor, hostname)).rejects.toMatchObject({ message: "You've already added that one." });
    const taken = await connect(b.actor, hostname);
    expect((await listDomains(a.actor)).custom).toHaveLength(0);
    expect((await listDomains(b.actor)).custom[0]).toMatchObject({ id: taken.id, status: "connected" });
    await expect(addDomain(a.actor, hostname)).rejects.toMatchObject({ message: "Another workspace is using that domain." });
    await expect(addDomain(a.actor, "ruka.test")).rejects.toMatchObject({ code: "invalid" });
  });

  it("opens the link in bio or a picked Link at the root, from this Workspace only", async () => {
    const { actor } = await createMember();
    const stranger = await createMember();
    const d = await connect(actor);
    expect(await resolveDomainRoot(d.hostname)).toBeNull();
    const page = await createPage(actor, { handle: `amina${Math.random().toString(36).slice(2, 7)}`, name: "Amina" });
    expect(await resolveDomainRoot(d.hostname)).toEqual({ kind: "page", pageId: page.id });

    const shop = await createLink(actor, { destination: "https://example.com/shop" });
    await setDomainRoot(actor, d.id, { mode: "link", linkId: shop.id });
    expect(await resolveDomainRoot(d.hostname)).toEqual({ kind: "link", href: `https://${shop.host}/${shop.slug}` });
    const theirs = await createLink(stranger.actor, { destination: "https://example.com/x" });
    await expect(setDomainRoot(actor, d.id, { mode: "link", linkId: theirs.id })).rejects.toMatchObject({ code: "not_found" });
    await setDomainRoot(actor, d.id, { mode: "none" });
    expect(await resolveDomainRoot(d.hostname)).toBeNull();
  });

  it("gives link in bio buttons a full address when the Link lives on another Domain", async () => {
    const { actor } = await createMember();
    const d = await connect(actor);
    const shared = await createLink(actor, { destination: "https://example.com/a" });
    const handle = `bio${Math.random().toString(36).slice(2, 7)}`;
    const page = await createPage(actor, { handle, name: "Bio" });
    await saveDraft(actor, page.id, { ...emptyDocument("Bio"), blocks: [{ id: crypto.randomUUID(), type: "link", linkId: shared.id, label: "Shop" }] });
    await publishPage(actor, page.id);
    expect((await getPublishedPage(handle))!.links[shared.id].href).toBe(`/${shared.slug}?via=${page.id}`);
    expect((await getPublishedPage(handle, d.hostname))!.links[shared.id].href).toBe(`https://${shared.host}/${shared.slug}?via=${page.id}`);
  });

  it("removing a Domain retires its addresses for good", async () => {
    const { actor } = await createMember();
    const d = await connect(actor);
    await setDefaultDomain(actor, d.id);
    await createLink(actor, { destination: "https://example.com/menu", slug: "menu" });
    await removeDomain(actor, d.id);
    expect((await resolveRedirect({ host: d.hostname, slug: "menu" })).kind).toBe("not_found");
    expect((await listDomains(actor)).custom).toHaveLength(0);
    expect((await listDomains(actor)).shared.isDefault).toBe(true);
    const [row] = await db.select().from(domains).where(eq(domains.hostname, d.hostname));
    expect(await db.select().from(retiredSlugs).where(eq(retiredSlugs.domainId, row.id))).toEqual([expect.objectContaining({ slug: "menu" })]);

    const again = await connect(actor, d.hostname);
    await setDefaultDomain(actor, again.id);
    await expect(createLink(actor, { destination: "https://example.com/menu", slug: "menu" })).rejects.toMatchObject({ code: "conflict" });
  });
});

describe("deleting an account", () => {
  it("deletes the Workspace and retires its shared addresses so nobody gets them", async () => {
    const { actor } = await createMember();
    await connect(actor);
    const link = await createLink(actor, { destination: "https://example.com/gone" });
    await deleteAccountData(actor.userId);
    expect(await db.select().from(workspaces).where(eq(workspaces.id, actor.workspaceId))).toHaveLength(0);
    expect(await db.select().from(links).where(eq(links.id, link.id))).toHaveLength(0);
    const shared = await getSharedDomain();
    expect((await db.select().from(retiredSlugs).where(eq(retiredSlugs.slug, link.slug))).map((r) => r.domainId)).toContain(shared.id);
  });
});
