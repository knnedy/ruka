import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import db from "@/server/db";
import { links } from "@/server/db/schema";
import { createLink } from "@/server/services/links";
import { getWarning } from "@/server/services/redirects";
import { createMember } from "./support/factories";

async function link(flag: "none" | "warned" | "blocked") {
  const { actor } = await createMember();
  const created = await createLink(actor, { destination: "https://example.com/risky", slug: "risky" });
  await db.update(links).set({ flag, flagReason: "Reported as phishing" }).where(eq(links.id, created.id));
}

describe("getWarning", () => {
  it("shows the Destination and reason for warned Links, so visitors can decide", async () => {
    await link("warned");
    expect(await getWarning({ host: "ruka.test", slug: "Risky" })).toEqual({
      slug: "risky",
      destination: "https://example.com/risky",
      reason: "Reported as phishing",
    });
  });

  it.each(["none", "blocked"] as const)("reveals nothing for %s Links", async (flag) => {
    await link(flag);
    expect(await getWarning({ host: "ruka.test", slug: "risky" })).toBeNull();
  });
});
