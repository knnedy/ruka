import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, PenLine, TrendingUp } from "lucide-react";
import { PageBody, PageHeader } from "@/components/app/app-shell";
import { BioPage, type BioRefs } from "@/components/bio/bio-page";
import { CreatePageForm } from "@/components/bio/create-page-form";
import { CopyAddress, NewPageDialog } from "@/components/bio/pages-overview";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
import { env } from "@/lib/env";
import { compactCount, percentChange, type PageWeek } from "@/lib/pages/block-stats";
import { pageDocumentSchema, type PageDocument } from "@/lib/pages/document";
import { pageFontVariables } from "@/lib/pages/fonts";
import { requireMember } from "@/server/auth/session";
import { LIMITS } from "@/server/services/limits";
import { listPageSummaries } from "@/server/services/pages";

export const metadata: Metadata = { title: "Link in bio · Ruka" };

const PHONE = { width: 390, height: 760, bezel: 9 };

/** A Page drawn small and inert, the way it looks on a phone right now. */
function MiniPhone({ doc, refs, scale }: { doc: PageDocument; refs: BioRefs; scale: number }) {
  const w = PHONE.width + PHONE.bezel * 2;
  const h = PHONE.height + PHONE.bezel * 2;
  return (
    <div className="relative shrink-0" style={{ width: w * scale, height: h * scale }} aria-hidden>
      <div className="absolute top-0 left-0 origin-top-left rounded-[54px] bg-[#0e0e10] shadow-[0_24px_48px_-24px_rgb(0_0_0/0.5)]" style={{ width: w, height: h, padding: PHONE.bezel, transform: `scale(${scale})` }}>
        <div className="pointer-events-none h-full overflow-hidden rounded-[45px]" inert>
          <BioPage doc={doc} refs={refs} preview />
        </div>
      </div>
    </div>
  );
}

// Server-rendered only, so reading the clock here can't cause a hydration mismatch.
function ago(date: Date) {
  const mins = Math.round((Date.now() - date.getTime()) / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} ${days === 1 ? "day" : "days"} ago`;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function Metric({ label, value, previous }: { label: string; value: number; previous: number }) {
  const change = percentChange(value, previous);
  return (
    <div>
      <dt className="text-[12px] text-muted-foreground">{label}</dt>
      <dd className="flex items-baseline gap-1.5">
        <b className="text-[19px] font-bold tracking-[-0.02em]">{compactCount(value)}</b>
        {change !== null && <small className={cn("text-[12px] font-semibold", change >= 0 ? "text-ok" : "text-danger")}>{change >= 0 ? "+" : ""}{change}%</small>}
      </dd>
    </div>
  );
}

function Spark({ week }: { week: PageWeek }) {
  if (week.views === 0) return <div className="ml-auto self-end text-[12px] text-muted-foreground">Last 7 days</div>;
  const max = Math.max(1, ...week.dailyViews);
  return (
    <div className="ml-auto flex flex-col items-end gap-1">
    <span className="text-[11.5px] text-muted-foreground">Last 7 days</span>
    <div className="flex h-8 items-end gap-[3px]" aria-hidden>
      {week.dailyViews.map((n, i) => (
        <i key={i} className={cn("block w-[7px] rounded-t-[2px] rounded-b-[1px]", i === week.dailyViews.length - 1 ? "bg-brand" : "bg-line-2")} style={{ height: `${Math.max(10, (n / max) * 100)}%` }} />
      ))}
    </div>
    </div>
  );
}

function Status({ published, hasChanges }: { published: boolean; hasChanges: boolean }) {
  const [text, dot] = !published ? ["Draft", "bg-muted-foreground"] : hasChanges ? ["Live · changes not published", "bg-warn"] : ["Live", "bg-ok"];
  return (
    <span className="inline-flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
      <span className={cn("size-[7px] rounded-full", dot)} aria-hidden />
      {text}
    </span>
  );
}

// A sample for the empty state; the Link buttons use made-up targets and never link anywhere.
function sampleDocument(name: string): { doc: PageDocument; refs: BioRefs } {
  const id = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;
  const doc = pageDocumentSchema.parse({
    profile: { displayName: name || "Your name", bio: "Everything I make and share, in one place." },
    layout: "list",
    theme: { baseThemeId: "dune" },
    seo: {},
    blocks: [
      { id: id(1), type: "social", items: [{ platform: "instagram", url: "#" }, { platform: "tiktok", url: "#" }, { platform: "email", url: "#" }] },
      { id: id(2), type: "link", linkId: id(7), label: "Latest video" },
      { id: id(3), type: "link", linkId: id(8), label: "Shop my picks" },
      { id: id(4), type: "link", linkId: id(9), label: "Book a call" },
    ],
  });
  const ref = (host: string) => ({ href: "#", active: true, host, icon: null });
  return { doc, refs: { links: { [id(7)]: ref("youtube.com"), [id(8)]: ref("shop.example"), [id(9)]: ref("cal.com") }, images: {} } };
}

export default async function PagesPage() {
  const { actor, user } = await requireMember();
  const pages = await listPageSummaries(actor);
  const host = env.NEXT_PUBLIC_SHORT_DOMAIN;
  const canAdd = pages.length < LIMITS.pagesPerWorkspace;

  if (pages.length === 0) {
    const suggestion = user.name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "").slice(0, 20);
    const sample = sampleDocument(user.name);
    return (
      <div className={pageFontVariables}>
        <PageHeader title="Link in bio" />
        <PageBody>
          {/* Lays out by its own width: the sample sits beside the form only when there's room. */}
          <section className="@container overflow-hidden rounded-[18px] bg-surface shadow-[0_0_0_1px_var(--line)]">
            <div className="grid grid-cols-1 items-center gap-6 p-5 @[30rem]:p-8 @[46rem]:grid-cols-[minmax(0,1fr)_auto] @[46rem]:gap-10 @[46rem]:p-10">
              <div className="min-w-0 max-w-[480px]">
                <h2 className="text-[24px] leading-tight font-bold tracking-[-0.03em] @[30rem]:text-[28px]">One page for everything you share</h2>
                <p className="mt-2 mb-6 text-[15px] text-ink-2">Put your links, socials and latest work at one address you can drop in any bio. Every click shows up in your stats.</p>
                <CreatePageForm host={host} suggestion={suggestion} />
              </div>
              <div className="flex justify-center rounded-[14px] p-5 @[46rem]:p-6" style={{ background: "radial-gradient(var(--line-2) 1px, transparent 1.2px) 0 0 / 14px 14px, var(--bg)" }}>
                <div className="@[46rem]:hidden"><MiniPhone doc={sample.doc} refs={sample.refs} scale={0.4} /></div>
                <div className="hidden @[46rem]:block"><MiniPhone doc={sample.doc} refs={sample.refs} scale={0.48} /></div>
              </div>
            </div>
          </section>
        </PageBody>
      </div>
    );
  }

  return (
    <div className={pageFontVariables}>
      <PageHeader title="Link in bio" recap="Each page lives at its own address. Put it in your bio and every link on it is counted." actions={canAdd ? <NewPageDialog host={host} variant="button" /> : undefined} />
      <PageBody>
        <ul className="grid gap-4 xl:grid-cols-2">
          {pages.map((p) => {
            const url = `${host}/@${p.handle}`;
            const published = p.publishedAt !== null;
            return (
              <li key={p.id} className="group @container flex overflow-hidden rounded-[14px] bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.04),0_0_0_1px_var(--line)]">
                {/* The preview holds the page's own <a> buttons, so the link sits over it, not around it. */}
                <div className="relative hidden w-[200px] shrink-0 items-center justify-center border-r border-line py-5 @[34rem]:flex" style={{ background: "radial-gradient(var(--line-2) 1px, transparent 1.2px) 0 0 / 14px 14px, var(--bg)" }}>
                  <div className="transition-transform duration-200 ease-out group-hover:-translate-y-1 motion-reduce:transform-none">
                    <MiniPhone doc={p.draft} refs={p.refs} scale={0.36} />
                  </div>
                  <Link href={`/bio/${p.id}`} aria-label={`Edit ${p.name}`} className="absolute inset-0 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-3 p-4 sm:p-5">
                  <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <h2 className="min-w-0 truncate text-[16px] font-semibold"><Link href={`/bio/${p.id}`} className="hover:underline hover:underline-offset-2">{p.name}</Link></h2>
                    </div>
                    <Status published={published} hasChanges={p.hasChanges} />
                  </div>
                  <div className="flex h-9 items-center gap-1 rounded-[9px] bg-sunken pr-1 pl-3 text-[13.5px]">
                    <span className="min-w-0 flex-1 truncate"><span className="text-muted-foreground">{host}/</span><b className="font-semibold">@{p.handle}</b></span>
                    <CopyAddress url={`https://${url}`} label={`${p.name}'s address`} />
                  </div>
                  <dl className="flex flex-wrap items-end gap-x-6 gap-y-3">
                    <Metric label="Views" value={p.week.views} previous={p.week.previousViews} />
                    <Metric label="Clicks" value={p.week.clicks} previous={p.week.previousClicks} />
                    <Spark week={p.week} />
                  </dl>
                  <p className="flex min-w-0 items-center gap-2 text-[13px] text-muted-foreground">
                    {p.topLink ? (
                      <><TrendingUp className="size-4 shrink-0 self-start mt-px text-brand" aria-hidden /><span className="line-clamp-2 min-w-0">Most clicked: <b className="font-semibold text-ink">{p.topLink.label}</b> · {compactCount(p.topLink.clicks)} clicks</span></>
                    ) : published ? "No clicks this week yet. Share the address to get some." : "Publish it to put it live at its address."}
                  </p>
                  <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-line pt-3">
                    <Link href={`/bio/${p.id}`} className={buttonVariants({ size: "sm" })}><PenLine />Edit page</Link>
                    {published && <a href={`/@${p.handle}`} target="_blank" rel="noopener" className={buttonVariants({ size: "sm", variant: "outline" })}><ExternalLink />View</a>}
                    <span className="ml-auto text-[12px] text-muted-foreground">Edited {ago(p.updatedAt)}</span>
                  </div>
                </div>
              </li>
            );
          })}
          {canAdd && <li><NewPageDialog host={host} variant="card" /></li>}
        </ul>
      </PageBody>
    </div>
  );
}
