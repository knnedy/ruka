import { describe, expect, it } from "vitest";
import db from "@/server/db";
import { members, retiredSlugs } from "@/server/db/schema";
import { AppError } from "@/server/errors";
import { createLink } from "@/server/services/links";
import { getSharedDomain } from "@/server/services/domains";
import { createMember } from "./support/factories";
import { eq } from "drizzle-orm";

const destination = "https://example.com/spring";

async function rejection(promise: Promise<unknown>) {
  const error = await promise.then(
    () => null,
    (e: unknown) => e,
  );
  expect(error).toBeInstanceOf(AppError);
  return error as AppError;
}

describe("createLink: Slugs", () => {
  it("generates a short lowercase Slug on the shared Domain when none is given", async () => {
    const { actor } = await createMember();
    const link = await createLink(actor, { destination });
    const domain = await getSharedDomain();

    expect(link.slug).toMatch(/^[a-z0-9]{7}$/);
    expect(link).toMatchObject({ destination, workspaceId: actor.workspaceId, domainId: domain.id });
    expect(domain.hostname).toBe("ruka.test");
  });

  it("stores custom Slugs lowercase, so they match without regard to case", async () => {
    const { actor } = await createMember();
    const link = await createLink(actor, { destination, slug: "  Spring-Sale " });
    expect(link.slug).toBe("spring-sale");
  });

  it.each([
    ["too short", "ab"],
    ["too long", "a".repeat(51)],
    ["a space", "spring sale"],
    ["a slash", "spring/sale"],
    ["a plus", "sale+"],
    ["a leading hyphen", "-sale"],
    ["a trailing underscore", "sale_"],
    ["non-ASCII letters", "sälé"],
  ])("rejects a Slug with %s", async (_, slug) => {
    const { actor } = await createMember();
    const error = await rejection(createLink(actor, { destination, slug }));
    expect(error.code).toBe("invalid");
    expect(error.fields?.slug).toBeDefined();
  });

  it.each(["dashboard", "API", "p", "inspect", "sign-in", "admin"])(
    "rejects the reserved word %s",
    async (slug) => {
      const { actor } = await createMember();
      const error = await rejection(createLink(actor, { destination, slug }));
      expect(error.code).toBe("invalid");
      expect(error.fields?.slug?.[0]).toMatch(/reserved/i);
    },
  );

  it("rejects a Slug already used on the Domain, even by another Workspace", async () => {
    const first = await createMember();
    const second = await createMember();
    await createLink(first.actor, { destination, slug: "launch" });

    const error = await rejection(createLink(second.actor, { destination, slug: "LAUNCH" }));
    expect(error.code).toBe("conflict");
    expect(error.fields?.slug?.[0]).toMatch(/taken/i);
  });

  it("never reissues a Retired slug", async () => {
    const { actor } = await createMember();
    const domain = await getSharedDomain();
    await db.insert(retiredSlugs).values({ domainId: domain.id, slug: "gone" });

    const error = await rejection(createLink(actor, { destination, slug: "gone" }));
    expect(error.code).toBe("conflict");
    expect(error.fields?.slug?.[0]).toMatch(/retired/i);
  });
});

describe("createLink: access", () => {
  it("refuses an actor who is not a member of the Workspace", async () => {
    const owner = await createMember();
    const outsider = await createMember();
    const forged = { ...outsider.actor, workspaceId: owner.actor.workspaceId };

    expect((await rejection(createLink(forged, { destination }))).code).toBe("forbidden");
  });

  it("refuses viewers", async () => {
    const { actor } = await createMember();
    await db.update(members).set({ role: "viewer" }).where(eq(members.userId, actor.userId));

    expect((await rejection(createLink(actor, { destination }))).code).toBe("forbidden");
  });
});
