import type { Metadata } from "next";
import { cn } from "cn";
import { PageHeader } from "@/components/app/app-shell";
import { AutoRefresh } from "@/components/links/details/auto-refresh";
import { BreakdownCard } from "@/components/links/details/breakdown-card";
import { HeatCard } from "@/components/links/details/heat-card";
import { StatsChart } from "@/components/links/details/stats-chart";
import { breakdownRows, CountryChip, DeviceSplit, LatestClicks, SourceIcon, StatsToolbar } from "@/components/links/details/stats-parts";
import { BioCard } from "@/components/stats/bio-card";
import { TopLinks } from "@/components/stats/top-links";
import { env } from "@/lib/env";
import { parseStatsQuery, percentOf, RANGE_LABEL } from "@/lib/links/link-stats";
import { workspaceRecap } from "@/lib/links/workspace-stats";
import { requireMember } from "@/server/auth/session";
import { getWorkspaceStats } from "@/server/services/workspace-stats";

export const metadata: Metadata = { title: "Stats · Ruka" };

export default async function StatsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { actor } = await requireMember();
  const query = parseStatsQuery(await searchParams);
  const d = await getWorkspaceStats(actor, query);
  const { totals, breakdowns: b } = d;
  const host = env.NEXT_PUBLIC_SHORT_DOMAIN;
  const base = "/stats";
  const rangeLabel = RANGE_LABEL[query.range];
  const filtered = Object.keys(query.filters).length > 0;
  const top = d.top.links[0];
  const recap = workspaceRecap({
    clicks: totals.clicks,
    previous: d.previous.clicks,
    range: query.range,
    topLink: top ? `${top.host}/${top.slug}` : null,
    bioShare: percentOf(totals.bio, totals.clicks),
    qrShare: percentOf(totals.qr, totals.clicks),
  });

  return (
    <>
      <AutoRefresh />
      <PageHeader
        title="Stats"
        recap={
          <span className="text-[14px] text-ink-2">
            <b>{recap.lead}</b>
            {recap.trend && <>, <span className={cn("font-semibold", recap.trend.up ? "text-ok" : "text-danger")}>{recap.trend.text}</span></>}
            {recap.rest}
            {filtered && <span className="text-muted-foreground"> Filtered.</span>}
          </span>
        }
      />
      <div className="px-4 pb-6 md:px-6">
        <StatsToolbar base={base} query={query} exportHref="/api/export/clicks" />
        <div className="@container">
          <div className="grid items-start gap-3.5 @[60rem]:grid-cols-[minmax(0,1fr)_340px]">
            <div className="@container/main grid min-w-0 gap-3.5">
              <StatsChart series={d.series} unit={d.window.unit} totals={totals} previous={d.previous} rangeLabel={rangeLabel} metrics={["clicks", "people", "qr", "views"]} stacked />
              <TopLinks top={d.top} />
              <div className="grid gap-3.5 @[36rem]/main:grid-cols-2">
                <BreakdownCard title="Sources" tabs={[
                  { label: "Where from", rows: breakdownRows(b.source, "source", base, query, (v) => <SourceIcon value={v} />), distinct: b.source.distinct, empty: "No clicks yet." },
                  { label: "Campaigns", rows: breakdownRows(b.campaign, "campaign", base, query), distinct: b.campaign.distinct, empty: "No clicks came with campaign tags (utm_campaign)." },
                ]} />
                <BreakdownCard title="Places" initial={1} tabs={[
                  { label: "Countries", rows: breakdownRows(b.country, "country", base, query, (v) => <CountryChip code={v} />), distinct: b.country.distinct, empty: "No places yet." },
                  { label: "Cities", rows: breakdownRows(b.city, "city", base, query, (_v, c) => <CountryChip code={c} />), distinct: b.city.distinct, empty: "No places yet." },
                ]} />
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
              <BioCard bio={d.bio} host={host} rangeLabel={rangeLabel} />
              <LatestClicks recent={d.recent} showLink />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
