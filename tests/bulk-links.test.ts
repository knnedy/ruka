import { eq, inArray } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import db from "@/server/db";
import { links, members, retiredSlugs } from "@/server/db/schema";
import { AppError } from "@/server/errors";
import { getLinkTagNames } from "@/server/data/tags";
import { BULK_MAX, bulkDeleteLinks, bulkUpdateLinks } from "@/server/services/bulk-links";
import { createLink } from "@/server/services/links";
import { listTags } from "@/server/services/link-list";
import { createMember } from "./support/factories";

const destination = "https://example.com/";
const make = async (actor: Awaited<ReturnType<typeof createMember>>["actor"], n: number, tags?: string[]) =>
  Promise.all(Array.from({ length: n }, () => createLink(actor, { destination, tags })));

async function asViewer(actor: Awaited<ReturnType<typeof createMember>>["actor"]) {
  await db.update(members).set({ role: "viewer" }).where(eq(members.userId, actor.userId));
  return actor;
}

async function codeOf(promise: Promise<unknown>) {
  const error = await promise.then(() => null, (e: unknown) => e);
  expect(error).toBeInstanceOf(AppError);
  return (error as AppError).code;
}

describe("bulkUpdateLinks", () => {
  it("pauses and resumes several Links at once", async () => {
    const { actor } = await createMember();
    const [a, b, c] = await make(actor, 3);

    expect(await bulkUpdateLinks(actor, [a.id, b.id], { status: "paused" })).toEqual({ updated: 2 });
    const rows = await db.select({ id: links.id, status: links.status }).from(links).where(inArray(links.id, [a.id, b.id, c.id]));
    expect(Object.fromEntries(rows.map((r) => [r.id, r.status]))).toEqual({ [a.id]: "paused", [b.id]: "paused", [c.id]: "active" });

    await bulkUpdateLinks(actor, [a.id], { status: "active" });
    const [row] = await db.select({ status: links.status }).from(links).where(eq(links.id, a.id));
    expect(row.status).toBe("active");
  });

  it("adds tags, keeping the ones a Link already has and creating new ones once", async () => {
    const { actor } = await createMember();
    const [a, b] = await Promise.all([createLink(actor, { destination, tags: ["Events"] }), createLink(actor, { destination })]);

    await bulkUpdateLinks(actor, [a.id, b.id], { addTags: ["events", " Spring  sale "] });
    expect(await getLinkTagNames(a.id)).toEqual(["Events", "Spring sale"]);
    expect(await getLinkTagNames(b.id)).toEqual(["Events", "Spring sale"]);
    expect((await listTags(actor)).map((t) => [t.name, t.count])).toEqual([["Events", 2], ["Spring sale", 2]]);
  });

  it("never gives a Link more than ten tags", async () => {
    const { actor } = await createMember();
    const nine = Array.from({ length: 9 }, (_, i) => `t${i}`);
    const [full] = await make(actor, 1, nine);

    await bulkUpdateLinks(actor, [full.id], { addTags: ["x", "y"] });
    expect(await getLinkTagNames(full.id)).toHaveLength(10);
  });

  it("removes tags from the selected Links only", async () => {
    const { actor } = await createMember();
    const [a, b, c] = await make(actor, 3, ["nye", "events"]);
    const nye = (await listTags(actor)).find((t) => t.name === "nye")!;

    await bulkUpdateLinks(actor, [a.id, b.id], { removeTagIds: [nye.id] });
    expect(await getLinkTagNames(a.id)).toEqual(["events"]);
    expect(await getLinkTagNames(b.id)).toEqual(["events"]);
    expect(await getLinkTagNames(c.id)).toEqual(["events", "nye"]);
  });

  it("leaves other Workspaces' Links alone and counts only its own", async () => {
    const { actor } = await createMember();
    const { actor: other } = await createMember();
    const [mine] = await make(actor, 1);
    const [theirs] = await make(other, 1);

    expect(await bulkUpdateLinks(actor, [mine.id, theirs.id], { status: "paused", addTags: ["x"] })).toEqual({ updated: 1 });
    const [row] = await db.select({ status: links.status }).from(links).where(eq(links.id, theirs.id));
    expect(row.status).toBe("active");
    expect(await getLinkTagNames(theirs.id)).toEqual([]);
  });

  it("asks for a change and at most a hundred Links", async () => {
    const { actor } = await createMember();
    const [a] = await make(actor, 1);
    expect(await codeOf(bulkUpdateLinks(actor, [a.id], {}))).toBe("invalid");
    expect(await codeOf(bulkUpdateLinks(actor, [], { status: "paused" }))).toBe("invalid");
    const tooMany = Array.from({ length: BULK_MAX + 1 }, () => crypto.randomUUID());
    expect(await codeOf(bulkUpdateLinks(actor, tooMany, { status: "paused" }))).toBe("invalid");
  });

  it("is for editors, not viewers", async () => {
    const { actor } = await createMember();
    const [a] = await make(actor, 1);
    expect(await codeOf(bulkUpdateLinks(await asViewer(actor), [a.id], { status: "paused" }))).toBe("forbidden");
  });
});

describe("bulkDeleteLinks", () => {
  it("deletes the selected Links and retires every Slug", async () => {
    const { actor } = await createMember();
    const { actor: other } = await createMember();
    const [a, b, keep] = await make(actor, 3);
    const [theirs] = await make(other, 1);

    expect(await bulkDeleteLinks(actor, [a.id, b.id, theirs.id])).toEqual({ deleted: 2 });
    const left = await db.select({ id: links.id }).from(links).where(inArray(links.id, [a.id, b.id, keep.id, theirs.id]));
    expect(left.map((r) => r.id).sort()).toEqual([keep.id, theirs.id].sort());
    const retired = await db.select({ slug: retiredSlugs.slug }).from(retiredSlugs).where(inArray(retiredSlugs.slug, [a.slug, b.slug]));
    expect(retired).toHaveLength(2);
    expect(await codeOf(createLink(actor, { destination, slug: a.slug }))).toBe("conflict");
  });

  it("is for editors, not viewers", async () => {
    const { actor } = await createMember();
    const [a] = await make(actor, 1);
    expect(await codeOf(bulkDeleteLinks(await asViewer(actor), [a.id]))).toBe("forbidden");
  });
});
