import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import db from "@/server/db";
import { workspaces } from "@/server/db/schema";
import { ensurePersonalWorkspace, listMemberships } from "@/server/services/workspaces";
import { createMember } from "./support/factories";

describe("personal Workspace", () => {
  it("is created when a user signs up, with them as owner", async () => {
    const { user } = await createMember("Amina Otieno");
    const memberships = await listMemberships(user.id);
    expect(memberships).toEqual([
      expect.objectContaining({ workspaceName: "Amina's workspace", role: "owner" }),
    ]);
  });

  it("is never duplicated, even when bootstrapped concurrently", async () => {
    const { user, actor } = await createMember();
    await db.delete(workspaces).where(eq(workspaces.id, actor.workspaceId));

    // Open five pooled connections first so the bootstraps genuinely overlap.
    await Promise.all(Array.from({ length: 5 }, () => db.$client.query("select pg_sleep(0.05)")));
    const results = await Promise.all(Array.from({ length: 5 }, () => ensurePersonalWorkspace(user)));
    expect(results.filter((r) => r.created)).toHaveLength(1);
    expect(new Set(results.map((r) => r.workspaceId)).size).toBe(1);
    expect(await listMemberships(user.id)).toHaveLength(1);
  });
});
