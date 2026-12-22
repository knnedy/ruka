import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageEditor } from "@/components/bio/editor/editor";
import { env } from "@/lib/env";
import { pageFontVariables } from "@/lib/pages/fonts";
import { requireMember } from "@/server/auth/session";
import { AppError } from "@/server/errors";
import { listLinkOptions } from "@/server/services/link-list";
import { getPage, getPageBlockStats, resolveRefs } from "@/server/services/pages";

export const metadata: Metadata = { title: "Edit page · Ruka" };

export default async function EditPagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { actor } = await requireMember();
  const page = await getPage(actor, id).catch((e: unknown) => {
    if (e instanceof AppError && e.code === "not_found") notFound();
    throw e;
  });
  const [links, refs, stats] = await Promise.all([listLinkOptions(actor), resolveRefs(actor.workspaceId, page.id, page.draft), getPageBlockStats(actor, page.id)]);
  return (
    <div className={pageFontVariables}>
      <PageEditor
        page={{ id: page.id, handle: page.handle, name: page.name, published: page.published !== null, hasChanges: page.hasChanges }}
        initial={page.draft}
        links={links}
        images={refs.images}
        stats={stats}
        host={env.NEXT_PUBLIC_SHORT_DOMAIN}
      />
    </div>
  );
}
