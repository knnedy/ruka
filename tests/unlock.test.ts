import { describe, expect, it } from "vitest";
import { AppError } from "@/server/errors";
import { createLink, updateLink } from "@/server/services/links";
import { checkRateLimit } from "@/server/services/rate-limits";
import { resolveRedirect } from "@/server/services/redirects";
import { unlockLink } from "@/server/services/unlock";
import { createMember } from "./support/factories";
import { visit } from "./support/requests";

const host = "ruka.test";

async function lockedLink(slug = "vault") {
  const { actor } = await createMember();
  const link = await createLink(actor, { destination: "https://example.com/vault", slug });
  await updateLink(actor, link.id, { password: "open-sesame" });
  return { actor, link };
}

async function codeOf(promise: Promise<unknown>) {
  const error = await promise.then(
    () => null,
    (e: unknown) => e,
  );
  expect(error).toBeInstanceOf(AppError);
  return (error as AppError).code;
}

describe("checkRateLimit", () => {
  it("allows up to the limit in a window, then refuses until the next window", async () => {
    const headers = visit().headers;
    const now = new Date("2027-03-10T12:00:10Z");
    const results = [];
    for (let i = 0; i < 4; i++) results.push(await checkRateLimit("test", headers, { limit: 3, windowSeconds: 60, now }));
    expect(results.map((r) => r.allowed)).toEqual([true, true, true, false]);
    expect(results[3].retryAfterSeconds).toBe(50);

    const later = new Date("2027-03-10T12:01:00Z");
    expect((await checkRateLimit("test", headers, { limit: 3, windowSeconds: 60, now: later })).allowed).toBe(true);
  });

  it("keeps visitors and scopes apart", async () => {
    const now = new Date("2027-03-10T12:00:00Z");
    const opts = { limit: 1, windowSeconds: 60, now };
    expect((await checkRateLimit("a", visit().headers, opts)).allowed).toBe(true);
    expect((await checkRateLimit("a", visit({ ip: "198.51.100.9" }).headers, opts)).allowed).toBe(true);
    expect((await checkRateLimit("b", visit().headers, opts)).allowed).toBe(true);
    expect((await checkRateLimit("a", visit().headers, opts)).allowed).toBe(false);
  });
});

describe("unlockLink", () => {
  it("rejects a wrong password", async () => {
    await lockedLink();
    expect(await codeOf(unlockLink({ host, slug: "vault", password: "nope", headers: visit().headers }))).toBe("invalid");
  });

  it("returns a token that lets the visitor through", async () => {
    await lockedLink();
    const { token } = await unlockLink({ host, slug: "VAULT", password: "open-sesame", headers: visit().headers });
    expect(await resolveRedirect({ host, slug: "vault" })).toMatchObject({ kind: "password" });
    expect(await resolveRedirect({ host, slug: "vault", unlockToken: token })).toMatchObject({ kind: "redirect" });
  });

  it("doesn't accept a token from another Link, a forged one, or an expired one", async () => {
    await lockedLink("vault");
    await lockedLink("other");
    const { token } = await unlockLink({ host, slug: "other", password: "open-sesame", headers: visit().headers });
    expect((await resolveRedirect({ host, slug: "vault", unlockToken: token })).kind).toBe("password");
    expect((await resolveRedirect({ host, slug: "vault", unlockToken: "9999999999.forged" })).kind).toBe("password");

    const { token: old } = await unlockLink({
      host,
      slug: "vault",
      password: "open-sesame",
      headers: visit().headers,
      now: new Date(Date.now() - 2 * 3_600_000),
    });
    expect((await resolveRedirect({ host, slug: "vault", unlockToken: old })).kind).toBe("password");
  });

  it("invalidates existing unlocks when the password changes", async () => {
    const { actor, link } = await lockedLink();
    const { token } = await unlockLink({ host, slug: "vault", password: "open-sesame", headers: visit().headers });
    await updateLink(actor, link.id, { password: "new-secret" });
    expect((await resolveRedirect({ host, slug: "vault", unlockToken: token })).kind).toBe("password");
  });

  it("slows down guessing: after 10 tries even the right password is refused for a while", async () => {
    await lockedLink();
    const headers = visit().headers;
    for (let i = 0; i < 10; i++) await codeOf(unlockLink({ host, slug: "vault", password: `guess-${i}`, headers }));
    expect(await codeOf(unlockLink({ host, slug: "vault", password: "open-sesame", headers }))).toBe("limit_exceeded");
  });

  it("is not found for Links without a password", async () => {
    const { actor } = await createMember();
    await createLink(actor, { destination: "https://example.com/", slug: "open" });
    expect(await codeOf(unlockLink({ host, slug: "open", password: "x", headers: visit().headers }))).toBe("not_found");
  });
});
