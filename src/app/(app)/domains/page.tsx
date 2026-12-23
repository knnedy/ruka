import type { Metadata } from "next";
import { PageHeader } from "@/components/app/app-shell";
import { AddDomain } from "@/components/domains/add-domain";
import { DomainCard, type DomainCardData } from "@/components/domains/domain-card";
import { SharedCard } from "@/components/domains/shared-card";
import { splitHostname } from "@/lib/domains/hostname";
import { env } from "@/lib/env";
import { requireMember } from "@/server/auth/session";
import { listDomains } from "@/server/services/domains";
import { listLinkOptions } from "@/server/services/link-list";
import { listPages } from "@/server/services/pages";

export const metadata: Metadata = { title: "Domains · Ruka" };

const day = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
// Reads the clock for "added 12 minutes ago"; a request-time page.
const requestTime = () => Date.now();

function added(d: Date, now: number) {
  const m = Math.round((now - d.getTime()) / 60_000);
  return m < 2 ? "just now" : m < 60 ? `${m} minutes ago` : m < 1440 ? `${Math.round(m / 60)} hours ago` : day(d);
}

export default async function DomainsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const { actor } = await requireMember();
  const [domains, pages, links] = await Promise.all([listDomains(actor), listPages(actor), listLinkOptions(actor)]);
  const now = requestTime();
  const blocked = [env.NEXT_PUBLIC_SHORT_DOMAIN, new URL(env.BETTER_AUTH_URL).hostname];
  const def = domains.custom.find((d) => d.isDefault && d.status === "connected");
  const pending = domains.custom.filter((d) => d.status === "pending").length;
  const shown = def?.hostname ?? domains.custom.find((d) => d.status === "connected")?.hostname ?? "go.yourname.com";
  const cards: DomainCardData[] = domains.custom.map((d) => ({
    id: d.id, hostname: d.hostname, status: d.status, isDefault: d.isDefault, links: d.links,
    added: added(d.createdAt, now), connected: d.verifiedAt ? day(d.verifiedAt) : null, checkedAt: d.lastCheckedAt?.toISOString() ?? null,
    registrable: splitHostname(d.hostname).registrable, root: d.root, records: d.records,
  }));
  const recap = def ? <>New links use <b className="text-ink">{def.hostname}</b>.</> : <>New links use <b className="text-ink">{domains.shared.hostname}</b>.</>;

  return (
    <>
      <PageHeader
        title="Domains"
        actions={<AddDomain startOpen={sp.add === "1"} blocked={blocked} />}
        recap={<span className="text-[14px] text-ink-2">{recap}{pending ? ` ${pending === 1 ? "One domain is" : `${pending} domains are`} waiting for DNS records.` : domains.custom.length ? "" : " Add your own domain so your links carry your name."}</span>}
      />
      <div className="max-w-[820px] px-4 pt-5 pb-10 md:px-6">
        <div className="flex items-center gap-5 rounded-2xl bg-sunken px-6 py-5 shadow-[inset_0_0_0_1px_var(--line)] max-sm:flex-col max-sm:items-start max-sm:gap-2.5 max-sm:p-4">
          <div className="min-w-0 max-w-full">
            <small className="mb-1.5 block text-[12px] font-semibold text-muted-foreground">{def || domains.custom.some((d) => d.status === "connected") ? "Your links read like this" : "With your own domain, links read like this"}</small>
            <p className="truncate text-[30px] leading-[1.1] font-bold tracking-[-0.035em] max-sm:text-[22px]">
              <span className="relative text-ink after:absolute after:inset-x-0 after:-bottom-[3px] after:h-[3px] after:origin-left after:rounded after:bg-brand motion-safe:after:animate-[draw_.7s_.2s_cubic-bezier(.2,.8,.2,1)_both]">{shown}</span>
              <span className="text-muted-foreground/60">/menu</span>
            </p>
          </div>
          <div className="ml-auto shrink-0 text-right text-muted-foreground max-sm:ml-0 max-sm:text-left">
            <small className="mb-1 block text-[12px] font-semibold">instead of</small>
            <s className="text-muted-foreground/70 decoration-[1.5px]">{domains.shared.hostname}/menu</s>
          </div>
        </div>

        <div className="mt-3 grid gap-3">
          {cards.map((d) => (
            <DomainCard key={d.id} d={d} canRemove={actor.role === "owner"}
              pages={pages.map((p) => ({ id: p.id, label: `${p.name} (@${p.handle})` }))}
              links={links.map((l) => ({ id: l.id, label: `${l.title ?? l.destination.replace(/^https?:\/\/(www\.)?/, "")} (/${l.slug})` }))} />
          ))}
          <SharedCard hostname={domains.shared.hostname} links={domains.shared.links} isDefault={domains.shared.isDefault} bio={pages[0] ? `${domains.shared.hostname}/@${pages[0].handle}` : null} />
        </div>

        {domains.custom.length === 0 && (
          <section className="mt-3 rounded-[14px] border border-dashed border-line-2 px-5 py-6 text-center">
            <h2 className="font-semibold">No domain of your own yet</h2>
            <p className="mx-auto mt-1 max-w-[440px] text-[13px] text-muted-foreground">Use one you already own, like go.yourname.com. You&apos;ll add two records where you bought it, and Ruka does the rest, including https.</p>
            <div className="mt-3.5 flex justify-center"><AddDomain blocked={blocked} label="Add your domain" /></div>
          </section>
        )}

        <p className="mt-[18px] max-w-[640px] px-0.5 text-[12.5px] text-muted-foreground">Each domain has its own addresses, so {shown}/menu and {domains.shared.hostname}/menu can open different things. An address that&apos;s been used on a domain is never given to anyone else.</p>
      </div>
    </>
  );
}
