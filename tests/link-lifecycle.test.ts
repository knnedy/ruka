import { verifyPassword } from "better-auth/crypto";
import { eq, sql } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import db from "@/server/db";
import { links, members, usageCounters, workspaces } from "@/server/db/schema";
import { AppError } from "@/server/errors";
import { LIMITS } from "@/server/services/limits";
import { createLink, deleteLink, getLink, setLinkStatus, updateLink } from "@/server/services/links";
import { createMember } from "./support/factories";

const destination = "https://example.com/";

async function codeOf(promise: Promise<unknown>) {
  const error = await promise.then(
    () => null,
    (e: unknown) => e,
  );
  expect(error).toBeInstanceOf(AppError);
  return (error as AppError).code;
}

describe("updateLink", () => {
  it("changes the Destination, re-validating it", async () => {
    const { actor } = await createMember();
    const link = await createLink(actor, { destination });

    const updated = await updateLink(actor, link.id, { destination: "HTTPS://Example.org/New" });
    expect(updated.destination).toBe("https://example.org/New");
    expect(await codeOf(updateLink(actor, link.id, { destination: "javascript:alert(1)" }))).toBe("invalid");
  });

  it("hides other Workspaces' Links as not found", async () => {
    const owner = await createMember();
    const other = await createMember();
    const link = await createLink(owner.actor, { destination });

    expect(await codeOf(updateLink(other.actor, link.id, { title: "mine now" }))).toBe("not_found");
    expect(await codeOf(getLink(other.actor, link.id))).toBe("not_found");
  });

  it("rejects an expiry in the past and accepts one in the future", async () => {
    const { actor } = await createMember();
    const link = await createLink(actor, { destination });

    const past = new Date(Date.now() - 60_000);
    expect(await codeOf(updateLink(actor, link.id, { expiresAt: past }))).toBe("invalid");
    const future = new Date(Date.now() + 86_400_000);
    expect((await updateLink(actor, link.id, { expiresAt: future })).expiresAt).toEqual(future);
    expect((await updateLink(actor, link.id, { expiresAt: null })).expiresAt).toBeNull();
  });

  it("stores Link passwords hashed, and clears them", async () => {
    const { actor } = await createMember();
    const link = await createLink(actor, { destination });

    const withPassword = await updateLink(actor, link.id, { password: "open-sesame" });
    expect(withPassword.passwordHash).not.toContain("open-sesame");
    expect(await verifyPassword({ hash: withPassword.passwordHash!, password: "open-sesame" })).toBe(true);
    expect(await codeOf(updateLink(actor, link.id, { password: "abc" }))).toBe("invalid");
    expect((await updateLink(actor, link.id, { password: null })).passwordHash).toBeNull();
  });

  it("switches between temporary and permanent redirects", async () => {
    const { actor } = await createMember();
    const link = await createLink(actor, { destination });
    expect(link.redirectStatus).toBe(302);
    expect((await updateLink(actor, link.id, { redirectStatus: 301 })).redirectStatus).toBe(301);
  });
});

describe("pausing and deleting", () => {
  it("pauses and resumes a Link", async () => {
    const { actor } = await createMember();
    const link = await createLink(actor, { destination });
    expect((await setLinkStatus(actor, link.id, "paused")).status).toBe("paused");
    expect((await setLinkStatus(actor, link.id, "active")).status).toBe("active");
  });

  it("retires the Slug on delete, so it is never issued again", async () => {
    const { actor } = await createMember();
    const link = await createLink(actor, { destination, slug: "farewell" });

    await deleteLink(actor, link.id);
    expect(await codeOf(getLink(actor, link.id))).toBe("not_found");
    expect(await codeOf(createLink(actor, { destination, slug: "farewell" }))).toBe("conflict");
  });

  it("doesn't let viewers delete", async () => {
    const { actor } = await createMember();
    const link = await createLink(actor, { destination });
    await db.update(members).set({ role: "viewer" }).where(eq(members.userId, actor.userId));

    expect(await codeOf(deleteLink(actor, link.id))).toBe("forbidden");
    expect((await getLink(actor, link.id)).id).toBe(link.id);
  });
});

describe("daily Link limit", () => {
  const today = sql`(now() at time zone 'utc')::date`;

  async function setCreatedToday(workspaceId: string, count: number) {
    await db
      .insert(usageCounters)
      .values({ workspaceId, metric: "links_created", day: sql`${today}` as unknown as string, count })
      .onConflictDoUpdate({
        target: [usageCounters.workspaceId, usageCounters.metric, usageCounters.day],
        set: { count },
      });
  }

  it("stops new Links once the day's allowance is used", async () => {
    const { actor } = await createMember();
    await setCreatedToday(actor.workspaceId, LIMITS.linksPerDay - 1);

    await createLink(actor, { destination });
    expect(await codeOf(createLink(actor, { destination }))).toBe("limit_exceeded");
  });

  it("doesn't count attempts that fail", async () => {
    const { actor } = await createMember();
    await createLink(actor, { destination, slug: "taken" });
    await codeOf(createLink(actor, { destination, slug: "taken" }));

    const [counter] = await db.select().from(usageCounters).where(eq(usageCounters.workspaceId, actor.workspaceId));
    expect(counter.count).toBe(1);
  });

  it("allows more for established Workspaces", async () => {
    const { actor } = await createMember();
    const old = new Date(Date.now() - (LIMITS.establishedAfterDays + 1) * 86_400_000);
    await db.update(workspaces).set({ createdAt: old }).where(eq(workspaces.id, actor.workspaceId));
    await setCreatedToday(actor.workspaceId, LIMITS.linksPerDay);

    expect((await createLink(actor, { destination })).workspaceId).toBe(actor.workspaceId);
  });

  it("never disables existing Links", async () => {
    const { actor } = await createMember();
    const link = await createLink(actor, { destination });
    await setCreatedToday(actor.workspaceId, 10_000);

    const [row] = await db.select().from(links).where(eq(links.id, link.id));
    expect(row.status).toBe("active");
    expect((await updateLink(actor, link.id, { title: "still editable" })).title).toBe("still editable");
  });
});
