import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { cn } from "cn";
import { Arc } from "@/components/ruka/arc";
import { ChevronRightIcon, ClockIcon, LockIcon, RedirectIcon } from "@/components/ruka/icons";
import { Favicon } from "@/components/links/favicon";
import { LinkSheet } from "@/components/links/link-sheet";
import { AutoRefresh } from "@/components/links/details/auto-refresh";
import { BreakdownCard } from "@/components/links/details/breakdown-card";
import { HeaderActions } from "@/components/links/details/header-actions";
import { HeatCard } from "@/components/links/details/heat-card";
import { LinkControls } from "@/components/links/details/link-controls";
import { QrCard } from "@/components/links/details/qr-card";
import { breakdownRows, card, CountryChip, DeviceSplit, LatestClicks, SourceIcon, StatsToolbar } from "@/components/links/details/stats-parts";
import { StatsChart } from "@/components/links/details/stats-chart";
import { env } from "@/lib/env";
import { parseStatsQuery, percentOf, RANGE_LABEL, recapParts } from "@/lib/links/link-stats";
import { siteHost } from "@/lib/links/site-color";
import { readQrStyle } from "@/lib/qr/style";
import { qrTarget } from "@/lib/qr/target";
import { getUploadUrl } from "@/server/services/uploads";
import { requireMember } from "@/server/auth/session";
import { AppError } from "@/server/errors";
import { getLinkDetails, type LinkDetails } from "@/server/services/link-details";

export const metadata: Metadata = { title: "Link · Ruka" };

const day = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: d.getFullYear() === new Date().getFullYear() ? undefined : "numeric", timeZone: "UTC" });

function status(link: LinkDetails["link"]) {
  if (link.flag === "blocked") return { text: "Blocked", tone: "bg-danger/10 text-danger" };
  if (link.status === "paused") return { text: "Paused", tone: "bg-sunken text-ink-2" };
  if (link.expiresAt && link.expiresAt.getTime() <= Date.now()) return { text: "Expired", tone: "bg-sunken text-ink-2" };
  return { text: "Active", tone: "bg-ok/12 text-ok" };
}

function safety(link: LinkDetails["link"]) {
  if (link.flag === "blocked") return { text: "Blocked", tone: "text-danger" };
  if (link.flag === "warned") return { text: "Visitors see a warning", tone: "text-warn" };
  return link.safetyCheckedAt ? { text: `Passed ${day(link.safetyCheckedAt)}`, tone: "text-ok" } : { text: "Not checked yet", tone: "text-muted-foreground" };
}

export default async function LinkPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { actor } = await requireMember();
  const query = parseStatsQuery(sp);
  const d = await getLinkDetails(actor, id, query).catch((e: unknown) => {
    if (e instanceof AppError && e.code === "not_found") notFound();
    throw e;
  });
  const { link, totals, breakdowns: b } = d;
  const host = env.NEXT_PUBLIC_SHORT_DOMAIN;
  const short = `${host}/${link.slug}`;
  const url = `${host.startsWith("localhost") ? "http" : "https"}://${short}`;
  const base = `/links/${id}`;
  const rangeLabel = RANGE_LABEL[query.range];
  const filtered = Object.keys(query.filters).length > 0;
  const qrShare = percentOf(totals.qr, totals.clicks);
  const recap = recapParts({ clicks: totals.clicks, previous: d.previous.clicks, range: query.range, topSource: b.source.items[0]?.label ?? null, qrShare });
  const st = status(link);
  const qrStyle = readQrStyle(link.qrStyle);
  const qrImage = qrStyle.middle === "logo" && qrStyle.logoUploadId ? await getUploadUrl(actor.workspaceId, qrStyle.logoUploadId)
    : qrStyle.middle === "site" ? `/api/favicon?host=${encodeURIComponent(siteHost(link.destination))}` : null;
  const safe = safety(link);
  const editHref = `${base}?edit=1`;

  const settings = [
    { icon: LockIcon, label: "Password", value: link.passwordHash ? "On" : "Off" },
    { icon: ClockIcon, label: "Expires", value: link.expiresAt ? day(link.expiresAt) : "Never" },
    { icon: RedirectIcon, label: "Redirect", value: link.redirectStatus === 301 ? "Permanent (301)" : "Temporary (302)" },
  ];

  return (
    <div className="mx-auto max-w-[1240px] px-4 py-4 md:px-7 md:py-5">
      <AutoRefresh />
      <Link href="/links" className="inline-flex items-center gap-1 font-medium text-muted-foreground hover:text-ink"><ChevronLeft className="size-4" />Links</Link>

      <header className="mt-4 flex flex-wrap items-start gap-4 lg:flex-nowrap">
        <Favicon host={siteHost(link.destination)} className="size-12 rounded-[13px] [&_img]:size-6 [&_svg]:size-6" />
        <div className="min-w-0 flex-1 max-lg:basis-[calc(100%-64px)]">
          <h1 className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[24px] leading-[1.1] font-bold tracking-[-0.035em] md:text-[30px]">
            <span className="min-w-0 break-all"><span className="font-semibold text-muted-foreground">{host}/</span>{link.slug}</span>
            <span className={cn("inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[12.5px] font-semibold tracking-normal", st.tone)}><i className="size-1.5 rounded-full bg-current" aria-hidden />{st.text}</span>
            {d.lastHour > 0 && (
              <span className="inline-flex h-6 items-center gap-2 rounded-full bg-brand-soft px-2.5 text-[12.5px] font-semibold tracking-normal text-brand-ink">
                <i className="relative size-[7px] rounded-full bg-brand after:absolute after:-inset-[3px] after:animate-ping after:rounded-full after:border-[1.5px] after:border-brand motion-reduce:after:animate-none" aria-hidden />
                {d.lastHour} in the last hour
              </span>
            )}
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground">
            <Arc className="text-brand" label="goes to" />
            <a href={link.destination} target="_blank" rel="noopener noreferrer" className="min-w-0 break-all font-medium text-ink-2 underline decoration-line-2 underline-offset-[3px] hover:decoration-ink">{link.destination.replace(/^https?:\/\/(www\.)?/, "")}</a>
            <span aria-hidden>·</span>Created {day(link.createdAt)}
            {d.tags.map((t) => <span key={t} className="inline-flex h-[21px] items-center rounded-full bg-sunken px-2 text-[12px] font-semibold text-ink-2 shadow-[inset_0_0_0_1px_var(--line)]">{t}</span>)}
          </p>
        </div>
        <HeaderActions url={url} editHref={editHref} />
      </header>

      <p className="mt-[18px] max-w-[760px] text-[15px] text-ink-2">
        <b className="font-semibold text-ink">{recap.lead}</b>
        {recap.trend && <>, <span className={cn("font-semibold", recap.trend.up ? "text-ok" : "text-danger")}>{recap.trend.text}</span></>}
        {recap.rest}
        {filtered && <span className="text-muted-foreground"> Filtered.</span>}
      </p>

      <StatsToolbar base={base} query={query} />

      <div className="@container">
        <div className="grid items-start gap-3.5 @[60rem]:grid-cols-[minmax(0,1fr)_340px]">
          <div className="@container/main grid min-w-0 gap-3.5">
            <StatsChart series={d.series} unit={d.window.unit} totals={totals} previous={d.previous} rangeLabel={rangeLabel} />
            <div className="grid gap-3.5 @[36rem]/main:grid-cols-2">
              <BreakdownCard title="Sources" tabs={[
                { label: "Where from", rows: breakdownRows(b.source, "source", base, query, (v) => <SourceIcon value={v} />), distinct: b.source.distinct, empty: "No clicks yet." },
                { label: "Campaigns", rows: breakdownRows(b.campaign, "campaign", base, query), distinct: b.campaign.distinct, empty: "No clicks came with campaign tags (utm_campaign)." },
              ]} />
              <BreakdownCard title="Places" initial={1} tabs={[
                { label: "Countries", rows: breakdownRows(b.country, "country", base, query, (v) => <CountryChip code={v} />), distinct: b.country.distinct, empty: "No places yet." },
                { label: "Cities", rows: breakdownRows(b.city, "city", base, query, (_v, c) => <CountryChip code={c} />), distinct: b.city.distinct, empty: "No places yet." },
              ]} />
            </div>
            <div className="grid gap-3.5 @[36rem]/main:grid-cols-2">
              <BreakdownCard title="Devices" tabs={[
                { label: "Browsers", rows: breakdownRows(b.browser, "browser", base, query), distinct: b.browser.distinct, empty: "No devices yet." },
                { label: "Systems", rows: breakdownRows(b.os, "os", base, query), distinct: b.os.distinct, empty: "No devices yet." },
              ]}>
                <DeviceSplit b={b.device} base={base} query={query} />
              </BreakdownCard>
              <HeatCard utc={d.heat} lastWeek={query.range === "24h"} />
            </div>
          </div>

          <div className="grid min-w-0 gap-3.5 @[40rem]:@max-[60rem]:grid-cols-2">
            <LatestClicks recent={d.recent} />

            <QrCard target={qrTarget(url)} slug={link.slug} scans={totals.qr} share={qrShare} rangeLabel={`the last ${rangeLabel}`} style={qrStyle} image={qrImage} designHref={`/qr?code=${link.id}`} />

            <section className={card}>
              <h2 className="px-4 pt-3.5 text-[14px] font-bold">Settings</h2>
              <ul className="px-2 py-1.5">
                <li>
                  <Link href={editHref} scroll={false} className="flex h-[52px] items-center gap-2.5 rounded-lg px-2 hover:bg-hover">
                    <span className="grid h-[30px] w-10 shrink-0 place-items-center rounded-md bg-sunken text-muted-foreground shadow-[inset_0_0_0_1px_var(--line)]"><Arc className="w-5 text-brand" label="" /></span>
                    <span className="min-w-0 flex-1 leading-tight font-medium">Share preview<small className="block truncate text-[12px] font-normal text-muted-foreground">{link.previewTitle ?? link.title ?? "Taken from the page it goes to"}</small></span>
                    <ChevronRightIcon width={14} height={14} className="text-muted-foreground" />
                  </Link>
                </li>
                {settings.map(({ icon: Icon, label, value }) => (
                  <li key={label}>
                    <Link href={editHref} scroll={false} className="flex h-10 items-center gap-2.5 rounded-lg px-2 hover:bg-hover">
                      <Icon width={16} height={16} className="text-muted-foreground" />
                      <span className="flex-1 font-medium">{label}</span>
                      <em className="text-[13px] text-muted-foreground not-italic">{value}</em>
                      <ChevronRightIcon width={14} height={14} className="text-muted-foreground" />
                    </Link>
                  </li>
                ))}
                <li className="flex h-10 items-center gap-2.5 px-2">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground" aria-hidden><path d="M12 3.5 5 6v5.5c0 4.3 3 7.6 7 9 4-1.4 7-4.7 7-9V6z" /><path d="m9 12 2.2 2.2L15.5 10" /></svg>
                  <span className="flex-1 font-medium">Safety check</span>
                  <em className={cn("text-[13px] font-semibold not-italic", safe.tone)}>{safe.text}</em>
                </li>
              </ul>
              <LinkControls id={link.id} short={short} paused={link.status === "paused"} />
            </section>
          </div>
        </div>
      </div>

      {sp.edit === "1" && (
        <LinkSheet
          key={link.id}
          host={host}
          link={{
            id: link.id,
            slug: link.slug,
            destination: link.destination,
            tags: d.tags,
            expiresAt: link.expiresAt?.toISOString() ?? null,
            hasPassword: link.passwordHash !== null,
            redirectStatus: link.redirectStatus === 301 ? 301 : 302,
            previewTitle: link.previewTitle,
            previewDescription: link.previewDescription,
          }}
        />
      )}
    </div>
  );
}
