import { loadEnvConfig } from "@next/env";

// Local-only dev data: one user (with their personal Workspace), shared Domain, a few Links and a published Page.
loadEnvConfig(process.cwd());

const SEED_EMAIL = "dev@ruka.test";
const SEED_PASSWORD = "ruka-dev-password";

async function main() {
  const url = process.env.DATABASE_URL ?? "";
  const host = url ? new URL(url).hostname : "";
  if (!["localhost", "127.0.0.1", "[::1]"].includes(host) || process.env.NODE_ENV === "production") {
    throw new Error(`Refusing to seed non-local database host "${host}"`);
  }

  // Imported after the env is loaded, since both validate it on import.
  const { eq } = await import("drizzle-orm");
  const { auth } = await import("@/server/auth/auth");
  const { pageDocumentSchema } = await import("@/lib/pages/document");
  const { default: db } = await import("@/server/db");
  const s = await import("@/server/db/schema");

  try {
    const [existing] = await db.select().from(s.users).where(eq(s.users.email, SEED_EMAIL));
    if (existing) {
      console.log(`Already seeded (${SEED_EMAIL}). Run pnpm db:reset first to start over.`);
      return;
    }

    const { user } = await auth.api.signUpEmail({
      body: { name: "Dev User", email: SEED_EMAIL, password: SEED_PASSWORD },
    });

    await db.transaction(async (tx) => {
      // The sign-up hook created the personal Workspace (ADR 0010).
      const [membership] = await tx.select().from(s.members).where(eq(s.members.userId, user.id));
      if (!membership) throw new Error("Sign-up did not create a personal Workspace");
      const workspace = { id: membership.workspaceId };

      const hostname = (process.env.NEXT_PUBLIC_SHORT_DOMAIN ?? "localhost:3000").toLowerCase();
      const [domain] = await tx.insert(s.domains).values({ hostname }).returning();

      const created = await tx
        .insert(s.links)
        .values(
          [
            { slug: "docs", destination: "https://nextjs.org/docs", title: "Next.js docs" },
            { slug: "repo", destination: "https://github.com/knnedy/ruka", title: "Ruka on GitHub" },
            { slug: "sale", destination: "https://example.com/sale", title: "Spring sale", status: "paused" as const },
          ].map((l) => ({ ...l, workspaceId: workspace.id, domainId: domain.id, createdById: user.id })),
        )
        .returning();

      await tx.insert(s.retiredSlugs).values({ domainId: domain.id, slug: "old" });
      const [tag] = await tx.insert(s.tags).values({ workspaceId: workspace.id, name: "Dev" }).returning();
      await tx.insert(s.linkTags).values(created.map((l) => ({ linkId: l.id, tagId: tag.id })));

      const document = pageDocumentSchema.parse({
        profile: { displayName: "Dev User", bio: "Testing Ruka Pages locally." },
        theme: { baseThemeId: "default" },
        seo: { indexable: false },
        blocks: [
          { id: crypto.randomUUID(), type: "heading", text: "Links" },
          ...created.slice(0, 2).map((l) => ({
            id: crypto.randomUUID(),
            type: "link" as const,
            linkId: l.id,
            label: l.title ?? l.slug,
          })),
        ],
      });
      await tx.insert(s.pages).values({
        workspaceId: workspace.id,
        handle: "dev",
        name: "Dev Page",
        draft: document,
        published: document,
        publishedAt: new Date(),
      });
    });

    console.log(`Seeded. Sign in as ${SEED_EMAIL} / ${SEED_PASSWORD}`);
  } finally {
    await db.$client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
