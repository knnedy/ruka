import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { PageBody, PageHeader } from "@/components/app/app-shell";
import { CreatePageForm } from "@/components/bio/create-page-form";
import { buttonVariants } from "@/components/ui/button";
import { env } from "@/lib/env";
import { requireMember } from "@/server/auth/session";
import { LIMITS } from "@/server/services/limits";
import { listPages } from "@/server/services/pages";

export const metadata: Metadata = { title: "Bio page · Ruka" };

export default async function BioPagesPage() {
  const { actor, user } = await requireMember();
  const pages = await listPages(actor);
  const host = env.NEXT_PUBLIC_SHORT_DOMAIN;
  if (pages.length === 1) redirect(`/bio/${pages[0].id}`);
  const suggestion = user.name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "").slice(0, 20);

  if (pages.length === 0) {
    return (
      <div className="mx-auto max-w-[560px] px-4 py-[8vh]">
        <h1 className="text-[32px] font-bold tracking-[-0.035em]">Make your bio page</h1>
        <p className="mt-2 mb-6 text-base text-ink-2">One page for all your links, at your own address. Pick one of 12 themes, then make it yours.</p>
        <CreatePageForm host={host} suggestion={suggestion} />
      </div>
    );
  }

  return (
    <>
      <PageHeader title="Bio pages" recap={`${pages.length} of ${LIMITS.pagesPerWorkspace} pages in this workspace.`} />
      <PageBody>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {pages.map((p) => (
          <li key={p.id} className="flex flex-col gap-3 rounded-xl border bg-surface p-4">
            <div>
              <b className="block text-[15px] font-semibold">{p.name}</b>
              <span className="text-sm text-muted-foreground">{host}/@{p.handle}</span>
            </div>
            <p className="text-[13px] text-muted-foreground">{p.publishedAt ? `Published ${p.publishedAt.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}` : "Not published yet"}</p>
            <div className="mt-auto flex gap-2">
              <Link href={`/bio/${p.id}`} className={buttonVariants({ size: "sm" })}>Edit</Link>
              {p.publishedAt && <a href={`/@${p.handle}`} target="_blank" className={buttonVariants({ size: "sm", variant: "outline" })}><ExternalLink />View</a>}
            </div>
          </li>
        ))}
      </ul>
      {pages.length < LIMITS.pagesPerWorkspace && (
        <div className="mt-8 max-w-[560px]">
          <h2 className="mb-3 text-[15.5px] font-bold">New page</h2>
          <CreatePageForm host={host} suggestion="" />
        </div>
      )}
      </PageBody>
    </>
  );
}
