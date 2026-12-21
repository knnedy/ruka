import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/app/app-shell";
import { FirstLink } from "@/components/links/first-link";
import { LinkDialog } from "@/components/links/link-dialog";
import { LinkFilters } from "@/components/links/link-filters";
import { LinksList } from "@/components/links/links-list";
import { QuickShorten } from "@/components/links/quick-shorten";
import type { LinkRowData } from "@/components/ruka/link-row";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
import { summaryParts } from "@/lib/links/summary";
import { env } from "@/lib/env";
import { requireMember } from "@/server/auth/session";
import { getLinksSummary, listLinks, listTags } from "@/server/services/link-list";
import { getLink } from "@/server/services/links";
import { getLinkTagNames } from "@/server/data/tags";
import { AppError } from "@/server/errors";

export const metadata: Metadata = { title: "Links · Ruka" };

const STATUSES = ["all", "active", "paused", "expired"] as const;
const date = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

type Row = Awaited<ReturnType<typeof listLinks>>["links"][number];

function status(l: Row): LinkRowData["status"] {
  if (l.flag === "blocked") return { label: "Blocked", variant: "destructive" };
  if (l.flag === "warned") return { label: "Flagged", variant: "warn" };
  if (l.status === "paused") return { label: "Paused" };
  if (l.expired && l.expiresAt) return { label: `Expired ${date(l.expiresAt)}` };
  if (l.expiresAt) return { label: `Ends ${date(l.expiresAt)}` };
  if (l.hasPassword) return { label: "Password" };
  return undefined;
}

function toRow(l: Row): LinkRowData {
  const inactive = l.status === "paused" || l.expired || l.flag === "blocked";
  return {
    href: `/links/${l.id}`,
    editHref: `/links?edit=${l.id}`,
    host: l.host,
    slug: l.slug,
    destination: l.destination.replace(/^https?:\/\/(www\.)?/, ""),
    meta: [`Created ${date(l.createdAt)}`, l.tags.map((t) => t.name).join(", ")].filter(Boolean).join(" · "),
    status: status(l),
    clicks: l.clicks,
    change: inactive ? (l.status === "paused" ? "paused" : l.expired ? "expired" : undefined) : l.weekClicks > 0 ? `+${l.weekClicks.toLocaleString("en-US")} this week` : undefined,
    inactive,
  };
}

export default async function LinksPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const { actor } = await requireMember();
  const host = env.NEXT_PUBLIC_SHORT_DOMAIN;
  const query = {
    q: sp.q?.slice(0, 200),
    status: STATUSES.find((s) => s === sp.status) ?? "all",
    tagId: sp.tag && /^[0-9a-f-]{36}$/i.test(sp.tag) ? sp.tag : undefined,
    sort: sp.sort === "clicks" ? ("clicks" as const) : ("recent" as const),
    page: Number(sp.page) || 1,
  };
  const [list, summary, tags] = await Promise.all([listLinks(actor, query), getLinksSummary(actor), listTags(actor)]);

  const editId = sp.edit && /^[0-9a-f-]{36}$/i.test(sp.edit) ? sp.edit : undefined;
  const editing = editId
    ? await getLink(actor, editId).catch((e: unknown) => {
        if (e instanceof AppError && e.code === "not_found") return null;
        throw e;
      })
    : null;
  const dialog = editing ? (
    <LinkDialog
      key={editing.id}
      host={host}
      link={{
        id: editing.id,
        slug: editing.slug,
        destination: editing.destination,
        tags: await getLinkTagNames(editing.id),
        expiresAt: editing.expiresAt?.toISOString() ?? null,
        hasPassword: editing.passwordHash !== null,
        redirectStatus: editing.redirectStatus === 301 ? 301 : 302,
        previewTitle: editing.previewTitle,
        previewDescription: editing.previewDescription,
      }}
    />
  ) : sp.new ? (
    <LinkDialog key="new" host={host} />
  ) : null;

  if (list.counts.all === 0) return <><FirstLink host={host} />{dialog}</>;

  const filtered = Boolean(query.q || query.tagId || query.status !== "all");
  const pages = Math.max(1, Math.ceil(list.total / list.pageSize));
  const pageHref = (p: number) => {
    const next = new URLSearchParams(Object.entries(sp).filter((e): e is [string, string] => Boolean(e[1])));
    next.set("page", String(p));
    return `/links?${next}`;
  };

  return (
    <>
      <PageHeader
        title="Links"
        recap={summaryParts(summary).map((p, i) => (p.bold ? <b key={i}>{p.text}</b> : <span key={i}>{p.text}</span>))}
        actions={<Link href="/links?new=1" className={cn(buttonVariants(), "hidden md:inline-flex")}><Plus />New link</Link>}
      />
      <QuickShorten host={host} />
      <LinkFilters counts={list.counts} tags={tags} />
      {list.links.length > 0 ? (
        <LinksList rows={list.links.map(toRow)} />
      ) : (
        <div className="rounded-xl border border-dashed p-10 text-center">
          <p className="font-semibold">{query.q ? `No links match “${query.q}”` : "No links here"}</p>
          {filtered && <Link href="/links" className="mt-1 inline-block text-sm text-ink-2 underline underline-offset-4">Clear filters</Link>}
        </div>
      )}
      {dialog}
      {pages > 1 && (
        <nav aria-label="Pages" className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
          <span>Page {list.page} of {pages} · {list.total.toLocaleString("en-US")} links</span>
          <span className="flex gap-2">
            {list.page > 1 && <Link href={pageHref(list.page - 1)} className={buttonVariants({ variant: "outline", size: "sm" })}>Previous</Link>}
            {list.page < pages && <Link href={pageHref(list.page + 1)} className={buttonVariants({ variant: "outline", size: "sm" })}>Next</Link>}
          </span>
        </nav>
      )}
    </>
  );
}
