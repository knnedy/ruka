import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/app/app-shell";
import { FirstLink } from "@/components/links/first-link";
import { LinkSheet } from "@/components/links/link-sheet";
import { LinksTable, type LinkTableRow } from "@/components/links/links-table";
import { LinksToolbar } from "@/components/links/links-toolbar";
import { PasteAnywhere } from "@/components/links/paste-anywhere";
import { PlusIcon } from "@/components/ruka/icons";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
import { defaultHostname } from "@/server/services/domains";
import { summaryParts } from "@/lib/links/summary";
import { requireMember } from "@/server/auth/session";
import { getLinkTagNames } from "@/server/data/tags";
import { AppError } from "@/server/errors";
import { getLinksSummary, listLinks, listTags } from "@/server/services/link-list";
import { getLink } from "@/server/services/links";

export const metadata: Metadata = { title: "Links · Ruka" };

const STATUSES = ["all", "active", "paused", "expired"] as const;
const date = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

type Row = Awaited<ReturnType<typeof listLinks>>["links"][number];

function toRow(l: Row): LinkTableRow {
  let destHost = "";
  let destPath = l.destination;
  try {
    const u = new URL(l.destination);
    destHost = u.hostname.replace(/^www\./, "");
    destPath = `${u.pathname === "/" ? "" : u.pathname}${u.search}`;
  } catch {
    destPath = l.destination;
  }
  const state: LinkTableRow["state"] =
    l.flag === "blocked" ? { label: "Blocked", tone: "danger", inactive: true }
    : l.flag === "warned" ? { label: "Flagged", tone: "warn", inactive: false }
    : l.status === "paused" ? { label: "Paused", tone: "muted", inactive: true }
    : l.expired && l.expiresAt ? { label: `Expired ${date(l.expiresAt)}`, tone: "muted", inactive: true }
    : l.expiresAt ? { label: `Ends ${date(l.expiresAt)}`, tone: "muted", inactive: false }
    : null;
  return { id: l.id, host: l.host, slug: l.slug, destHost, destPath, tags: l.tags, clicks: l.clicks, weekClicks: l.weekClicks, created: date(l.createdAt), state, hasPassword: l.hasPassword, paused: l.status === "paused" };
}

export default async function LinksPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const { actor } = await requireMember();
  const host = await defaultHostname(actor);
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
  const sheet = editing ? (
    <LinkSheet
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
    <LinkSheet key="new" host={host} />
  ) : null;

  if (list.counts.all === 0) return <><FirstLink host={host} />{sheet}</>;

  const filtered = Boolean(query.q || query.tagId || query.status !== "all");
  const pages = Math.max(1, Math.ceil(list.total / list.pageSize));
  const from = (list.page - 1) * list.pageSize + 1;
  const pageHref = (p: number) => {
    const next = new URLSearchParams(Object.entries(sp).filter((e): e is [string, string] => Boolean(e[1])));
    next.set("page", String(p));
    return `/links?${next}`;
  };
  const sentence = summaryParts({ ...summary, change: null });

  return (
    <div className="flex min-h-full flex-col">
      <PasteAnywhere host={host} />
      <PageHeader
        title="Links"
        badge={summary.week > 0 ? (
          <span className="inline-flex h-[26px] items-center gap-1.5 rounded-full bg-sunken px-2.5 text-[12.5px] font-semibold text-ink-2 max-sm:hidden">
            {summary.week.toLocaleString("en-US")} clicks this week
            {summary.change !== null && summary.change !== 0 && <span className={summary.change > 0 ? "text-ok" : "text-danger"}>{summary.change > 0 ? "+" : "−"}{Math.abs(summary.change)}%</span>}
          </span>
        ) : undefined}
        recap={<>{sentence.slice(summary.week > 0 ? 3 : 0).map((p, i) => (p.bold ? <b key={i}>{p.text}</b> : <span key={i}>{p.text}</span>))} Paste a link anywhere to shorten it.</>}
        actions={<Link href="/links?new=1" scroll={false} className={cn(buttonVariants({ variant: "brand" }), "max-md:hidden")}><PlusIcon width={16} height={16} />New link</Link>}
      />
      <div className="mt-3.5">
        <Suspense><LinksToolbar counts={list.counts} tags={tags} /></Suspense>
      </div>
      {list.links.length > 0 ? (
        <LinksTable rows={list.links.map(toRow)} tags={tags} />
      ) : (
        <div className="m-6 rounded-xl border border-dashed p-10 text-center">
          <p className="font-semibold">{query.q ? `No links match “${query.q}”` : "No links here"}</p>
          {filtered && <Link href="/links" className="mt-1 inline-block text-sm text-ink-2 underline underline-offset-4">Clear filters</Link>}
        </div>
      )}
      <footer className="mt-auto flex items-center justify-between border-t px-4 py-2.5 text-[12.5px] text-muted-foreground md:px-6">
        <span>{list.total.toLocaleString("en-US")} {list.total === 1 ? "link" : "links"}</span>
        <span className="flex items-center gap-3">
          {list.total > 0 && <span>Showing {from}–{from + list.links.length - 1}</span>}
          {pages > 1 && list.page > 1 && <Link href={pageHref(list.page - 1)} className="font-semibold text-ink hover:underline">Previous</Link>}
          {pages > 1 && list.page < pages && <Link href={pageHref(list.page + 1)} className="font-semibold text-ink hover:underline">Next</Link>}
        </span>
      </footer>
      {sheet}
    </div>
  );
}
