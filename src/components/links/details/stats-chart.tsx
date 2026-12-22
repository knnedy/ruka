"use client";

import { useCallback, useState } from "react";
import { cn } from "cn";
import { change, type SeriesPoint } from "@/lib/links/link-stats";
import { useClientReady } from "./use-client-ready";

type Metric = "clicks" | "people" | "qr";
type Totals = Record<Metric, number>;

const H = 220, LEFT = 34, TOP = 24, BOTTOM = 4;
const fmt = (n: number) => n.toLocaleString("en-GB");

function niceMax(n: number) {
  if (n <= 4) return 4;
  const step = 10 ** Math.floor(Math.log10(n));
  for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * step >= n) return m * step;
  return 10 * step;
}

function Delta({ now, before }: { now: number; before: number }) {
  const c = change(now, before);
  if (c === null) return null;
  return <span className={cn("text-[12.5px] font-semibold tracking-normal", c >= 0 ? "text-ok" : "text-danger")}>{c >= 0 ? "+" : ""}{c}%</span>;
}

/** The three headline numbers; picking one redraws the chart below for it. */
export function StatsChart({ series, unit, totals, previous, rangeLabel }: { series: SeriesPoint[]; unit: "hour" | "day"; totals: Totals; previous: Totals; rangeLabel: string }) {
  const [metric, setMetric] = useState<Metric>("clicks");
  const [width, setWidth] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const client = useClientReady();
  const observe = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const cur = series.map((p) => p[metric]);
  const prev = series.map((p) => p.prev[metric]);
  const max = niceMax(Math.max(...cur, ...prev, 1));
  const n = series.length;
  const step = width > LEFT ? (width - LEFT) / n : 0;
  const bw = Math.max(3, step * 0.66);
  const y = (v: number) => TOP + (H - TOP - BOTTOM) * (1 - v / max);
  const peak = cur.slice(0, -1).reduce((m, v, i, a) => (v > a[m] ? i : m), 0);
  const showPeak = cur[peak] > 0 && n > 1;
  const empty = totals.clicks === 0;

  const label = (iso: string, long = false) => {
    const d = new Date(iso);
    if (unit === "hour") return client ? d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : `${iso.slice(11, 16)} UTC`;
    return d.toLocaleDateString("en-GB", { ...(long ? { weekday: "short" } : {}), day: "numeric", month: "short", timeZone: "UTC" });
  };
  const ticks = unit === "hour" ? [0, 6, 12, 18] : [0, Math.round(n / 4), Math.round(n / 2), Math.round((3 * n) / 4)];
  const names: Record<Metric, string> = { clicks: "Clicks", people: "People", qr: "QR scans" };
  const subs: Record<Metric, string> = {
    clicks: previous.clicks ? `${fmt(previous.clicks)} the ${rangeLabel} before` : `Nothing to compare with yet`,
    people: totals.people ? `Counted once a day · ${(totals.clicks / totals.people).toFixed(1)} clicks each` : "Counted once a day",
    qr: `${totals.clicks ? Math.round((totals.qr / totals.clicks) * 100) : 0}% of all clicks`,
  };
  const h = hover !== null ? series[hover] : null;
  const unitWord = unit === "hour" ? "hour" : "day";

  return (
    <section className="overflow-hidden rounded-[14px] bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.04),0_0_0_1px_var(--line)]">
      <div className="grid grid-cols-3 border-b border-line">
        {(["clicks", "people", "qr"] as const).map((m) => (
          <button key={m} type="button" aria-pressed={metric === m} onClick={() => setMetric(m)}
            className="group relative border-r border-line px-3 pt-3.5 pb-3 text-left last:border-r-0 hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset sm:px-[18px] sm:pt-4 sm:pb-3.5">
            <small className={cn("text-[12.5px] font-medium", metric === m ? "text-ink" : "text-muted-foreground")}>{names[m]}</small>
            <strong className="mt-1 flex flex-wrap items-baseline gap-x-2 text-[22px] leading-[1.1] font-bold tracking-[-0.03em] sm:text-[28px]">
              {m === "people" && totals.people > 0 && <span className="sr-only">about</span>}{fmt(totals[m])}<Delta now={totals[m]} before={previous[m]} />
            </strong>
            <span className="mt-[3px] block truncate text-[12px] text-muted-foreground max-sm:hidden" title={m === "people" ? "Ruka never tracks people across days, so someone who clicks on two days counts twice." : undefined}>{subs[m]}</span>
            <span className={cn("absolute inset-x-[18px] -bottom-px h-0.5 rounded-full", metric === m ? "bg-brand" : "bg-transparent")} aria-hidden />
          </button>
        ))}
      </div>
      <div className="relative px-[18px] pt-[18px] pb-3" ref={observe}>
        <svg width="100%" height={H} viewBox={`0 0 ${Math.max(width, 1)} ${H}`} className="block overflow-visible" role="img"
          aria-label={`${names[metric]} each ${unitWord}: ${fmt(totals[metric])} in total`}
          onMouseLeave={() => setHover(null)}
          onMouseMove={(e) => {
            if (!step) return;
            const r = e.currentTarget.getBoundingClientRect();
            const i = Math.floor((e.clientX - r.left - LEFT) / step);
            setHover(i >= 0 && i < n ? i : null);
          }}>
          <defs>
            <pattern id="today" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="5" height="5" fill="var(--brand)" opacity=".35" /><rect width="2.2" height="5" fill="var(--brand)" />
            </pattern>
          </defs>
          {width > 0 && (
            <>
              {[0, 1, 2, 3, 4].map((g) => {
                const v = (max / 4) * g;
                return (
                  <g key={g}>
                    <line x1={LEFT} x2={width} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeDasharray={g ? "2 4" : undefined} />
                    <text x={LEFT - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="var(--muted)">{v >= 1000 ? `${v / 1000}k` : Math.round(v)}</text>
                  </g>
                );
              })}
              {cur.map((v, i) => (
                <rect key={series[i].key} x={LEFT + i * step + (step - bw) / 2} y={y(v)} width={bw} height={Math.max(0, H - BOTTOM - y(v))} rx={Math.min(3, bw / 3)}
                  fill={i === n - 1 ? "url(#today)" : showPeak && i === peak ? "var(--brand)" : "var(--chart-bar)"}
                  opacity={hover === null || hover === i ? 1 : 0.55} className="transition-opacity duration-150" />
              ))}
              <polyline points={prev.map((v, i) => `${LEFT + i * step + step / 2},${y(v)}`).join(" ")} fill="none" stroke="var(--chart-prev)" strokeWidth="1.6" strokeDasharray="4 4" strokeLinejoin="round" />
              {showPeak && hover === null && (
                <text x={Math.min(Math.max(LEFT + peak * step + step / 2, LEFT + 40), width - 40)} y={y(cur[peak]) - 8} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--brand-ink)">
                  Best {unitWord} · {fmt(cur[peak])}
                </text>
              )}
            </>
          )}
        </svg>
        {empty && <p className="absolute inset-x-0 top-[42%] text-center text-[13.5px] text-muted-foreground">No clicks in this range yet.</p>}
        <div className="mt-2 ml-[34px] flex justify-between text-[11.5px] text-muted-foreground">
          {ticks.map((i) => <span key={i}>{label(series[i].start)}</span>)}
          <span>{unit === "hour" ? "Now" : "Today"}</span>
        </div>
        {h && hover !== null && (
          <div className="pointer-events-none absolute z-10 min-w-[170px] -translate-x-1/2 -translate-y-full rounded-[11px] bg-ink px-3 py-2.5 text-[12.5px] text-surface shadow-[0_12px_30px_-12px_rgb(0_0_0/0.4)]"
            style={{ left: 18 + LEFT + hover * step + step / 2, top: 18 + y(Math.max(cur[hover], prev[hover])) - 10 }}>
            <b className="mb-1 block text-[11.5px] font-semibold opacity-65">{hover === n - 1 ? (unit === "hour" ? "This hour so far" : "Today so far") : label(h.start, true)}</b>
            <div className="flex justify-between gap-4"><span>{names[metric]}</span><span className="font-bold">{fmt(cur[hover])}</span></div>
            <div className="flex justify-between gap-4 opacity-60"><span>Same {unitWord} before</span><span className="font-bold">{fmt(prev[hover])}</span></div>
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 px-[18px] pb-3.5 text-[12px] text-muted-foreground">
        <div className="flex gap-3.5">
          <span className="flex items-center gap-1.5"><i className="size-2.5 rounded-[3px] bg-[var(--chart-bar)]" />{names[metric]} each {unitWord}</span>
          <span className="flex items-center gap-1.5"><i className="w-3.5 border-t-2 border-dashed border-[var(--chart-prev)]" />The {rangeLabel} before</span>
        </div>
        <span>{unit === "hour" ? "This hour" : "Today"} so far is striped</span>
      </div>
    </section>
  );
}
