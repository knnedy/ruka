import Link from "next/link";
import { Download } from "lucide-react";
import { cn } from "cn";
import { PageIcon, QrSmallIcon, RedirectIcon, XIcon } from "@/components/ruka/icons";
import { Favicon } from "@/components/links/favicon";
import { DEVICE_LABEL, FILTER_KEYS, percentOf, RANGE_LABEL, RANGES, sourceLabel, statsHref, type FilterKey, type StatsQuery } from "@/lib/links/link-stats";
import { countryName, type Breakdown, type RecentClick } from "@/server/services/link-details";
import type { BreakdownRowView } from "./breakdown-card";

export const card = "rounded-[14px] bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.04),0_0_0_1px_var(--line)]";
const FILTER_NAME: Record<FilterKey, string> = { source: "Source", country: "Country", city: "City", browser: "Browser", os: "System", device: "Device", campaign: "Campaign" };

export function SourceIcon({ value }: { value: string }) {
  const { kind } = sourceLabel(value);
  if (kind === "site") return <Favicon host={value} className="size-5 rounded-[5px] [&_img]:size-3.5 [&_svg]:size-3.5" />;
  const Icon = kind === "qr" ? QrSmallIcon : kind === "page" ? PageIcon : RedirectIcon;
  return <span className={cn("grid size-5 place-items-center rounded-[5px]", kind === "qr" ? "bg-brand text-white" : "bg-sunken text-ink-2")} aria-hidden><Icon width={13} height={13} /></span>;
}

export const CountryChip = ({ code }: { code: string | null | undefined }) => (
  <span className="grid h-5 min-w-6 place-items-center rounded-[5px] bg-sunken px-1 text-[10.5px] font-bold tracking-[0.02em] text-ink-2 shadow-[inset_0_0_0_1px_var(--line-2)]" aria-hidden>{code ?? "?"}</span>
);

// Server-rendered and refreshed each minute, so reading the clock here is safe.
export function ago(iso: string) {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} h`;
  const days = Math.floor(hours / 24);
  return days < 30 ? `${days} d` : new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function breakdownRows(b: Breakdown, key: FilterKey, base: string, query: StatsQuery, icon?: (v: string, country?: string | null) => React.ReactNode): BreakdownRowView[] {
  return b.items.map((i) => ({
    key: i.value,
    label: i.label,
    clicks: i.clicks,
    share: i.share,
    href: statsHref(base, query, { toggle: [key, i.value] }),
    active: query.filters[key] === i.value,
    icon: icon?.(i.value, i.country),
  }));
}

/** The range switch, the active filters as removable chips, and the counting note. */
export function StatsToolbar({ base, query, exportHref }: { base: string; query: StatsQuery; exportHref?: string }) {
  const filtered = Object.keys(query.filters).length > 0;
  return (
    <div className="mt-5 mb-3 flex flex-wrap items-center gap-2.5">
      <nav className="flex gap-0.5 rounded-[10px] bg-sunken p-[3px] shadow-[inset_0_0_0_1px_var(--line)]" aria-label="Range">
        {RANGES.map((r) => (
          <Link key={r} href={statsHref(base, query, { range: r })} scroll={false} aria-current={r === query.range ? "page" : undefined}
            className={cn("rounded-[7px] px-2 py-1 text-[12.5px] font-semibold whitespace-nowrap min-[360px]:px-2.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:px-[11px]", r === query.range ? "bg-surface text-ink shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_1px_var(--line)]" : "text-muted-foreground hover:text-ink")}>
            {RANGE_LABEL[r]}
          </Link>
        ))}
      </nav>
      {FILTER_KEYS.filter((k) => query.filters[k]).map((k) => {
        const v = query.filters[k] as string;
        const shown = k === "source" ? sourceLabel(v).label : k === "country" ? countryName(v) : k === "device" ? DEVICE_LABEL[v] ?? v : v;
        return (
          <Link key={k} href={statsHref(base, query, { toggle: [k, v] })} scroll={false} aria-label={`Remove filter: ${FILTER_NAME[k]} is ${shown}`}
            className="inline-flex h-[30px] items-center gap-1.5 rounded-[9px] bg-brand-soft pr-1.5 pl-2.5 text-[12.5px] font-semibold text-brand-ink hover:brightness-95">
            <span className="font-normal text-ink-2">{FILTER_NAME[k]} is</span>{shown}<XIcon width={14} height={14} />
          </Link>
        );
      })}
      <span className="text-[12.5px] text-muted-foreground">{filtered ? "" : "Click any row below to filter."}</span>
      <span className="ml-auto text-[12.5px] text-muted-foreground max-md:hidden">Bots and your own visits aren&apos;t counted</span>
      {exportHref && (
        <a href={exportHref} download title="Every click from the last 13 months, as a spreadsheet" className="inline-flex h-[30px] items-center gap-1.5 rounded-[9px] px-2.5 text-[12.5px] font-semibold text-ink-2 hover:bg-sunken hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none max-md:ml-auto">
          <Download className="size-3.5" aria-hidden />Export CSV
        </a>
      )}
    </div>
  );
}

const DEVICE_COLOR: Record<string, string> = { mobile: "var(--brand)", desktop: "var(--ink-2)", tablet: "var(--line-2)", other: "var(--sunken)" };

/** Phone, computer and tablet as one split bar with a key; each key entry filters. */
export function DeviceSplit({ b, base, query }: { b: Breakdown; base: string; query: StatsQuery }) {
  const total = b.items.reduce((s, i) => s + i.clicks, 0);
  if (!total) return null;
  return (
    <>
      <div className="mx-4 mt-4 mb-2.5 flex h-2.5 gap-[3px] overflow-hidden rounded-full" aria-hidden>
        {b.items.map((i) => <i key={i.value} className="block h-full rounded-[3px]" style={{ flex: i.clicks, background: DEVICE_COLOR[i.value] ?? "var(--line-2)" }} />)}
      </div>
      <div className="mx-4 flex flex-wrap gap-x-3.5 gap-y-1 text-[12.5px] text-muted-foreground">
        {b.items.map((i) => (
          <Link key={i.value} href={statsHref(base, query, { toggle: ["device", i.value] })} scroll={false} className={cn("flex items-center gap-1.5 hover:text-ink", query.filters.device === i.value && "text-ink")}>
            <i className="size-2 rounded-[2px]" style={{ background: DEVICE_COLOR[i.value] ?? "var(--line-2)" }} aria-hidden />{i.label}<b className="font-semibold text-ink">{percentOf(i.clicks, total)}%</b>
          </Link>
        ))}
      </div>
    </>
  );
}

/** The newest Clicks; with showLink each one names the Link that was clicked. */
export function LatestClicks({ recent, showLink = false }: { recent: RecentClick[]; showLink?: boolean }) {
  return (
    <section className={card}>
      <div className="flex items-center gap-2 px-4 pt-3.5">
        <h2 className="text-[14px] font-bold">Latest clicks</h2>
        <span className="ml-auto flex items-center gap-1.5 text-[12.5px] text-muted-foreground"><i className="size-[7px] rounded-full bg-brand shadow-[0_0_0_3px_var(--brand-soft)]" aria-hidden />Updates every minute</span>
      </div>
      {recent.length === 0 ? (
        <p className="px-4 py-8 text-center text-[13px] text-muted-foreground">Clicks show up here as they happen.</p>
      ) : (
        <ul className="px-2 pt-2 pb-1">
          {recent.map((r) => (
            <li key={r.id} className="flex items-center gap-2.5 rounded-lg px-2 py-[7px]">
              <SourceIcon value={r.source} />
              <span className="min-w-0 flex-1 leading-[1.3]">
                <b className="block truncate font-semibold">
                  {r.place ? `${r.place}${r.country && r.place !== countryName(r.country) ? `, ${countryName(r.country)}` : ""}` : "Somewhere"}
                  {showLink && <span className="font-medium text-muted-foreground"> · /{r.slug}</span>}
                </b>
                <small className="block truncate text-[12px] text-muted-foreground">{[r.device, sourceLabel(r.source).label].filter(Boolean).join(" · ")}</small>
              </span>
              <time dateTime={r.at} className="shrink-0 text-[12px] text-muted-foreground">{ago(r.at)}</time>
            </li>
          ))}
        </ul>
      )}
      <p className="mx-4 mt-1 mb-3.5 rounded-[9px] bg-sunken px-3 py-2 text-[12px] leading-[1.4] text-muted-foreground">Rough place and device only. Ruka never keeps IP addresses.</p>
    </section>
  );
}
