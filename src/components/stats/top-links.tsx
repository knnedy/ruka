import Link from "next/link";
import { cn } from "cn";
import { Favicon } from "@/components/links/favicon";
import { card } from "@/components/links/details/stats-parts";
import { change } from "@/lib/links/link-stats";
import { siteHost } from "@/lib/links/site-color";
import type { WorkspaceStats } from "@/server/services/workspace-stats";

const fmt = (n: number) => n.toLocaleString("en-GB");
// Columns appear as the card widens: rank, bar and mix at 40rem, the trend line at 52rem.
const cols = "grid grid-cols-[minmax(0,1fr)_52px_50px] items-center gap-x-3 @[40rem]:grid-cols-[16px_minmax(0,1fr)_150px_50px_92px] @[52rem]:grid-cols-[16px_minmax(0,1fr)_150px_50px_76px_92px]";

function Trend({ values, up }: { values: number[]; up: boolean }) {
  const max = Math.max(1, ...values);
  const pts = values.map((v, i) => `${(i / Math.max(1, values.length - 1)) * 74 + 1},${22 - (v / max) * 19}`).join(" ");
  return (
    <svg viewBox="0 0 76 24" className="ml-auto block h-6 w-[76px]" aria-hidden>
      <polyline points={pts} fill="none" stroke={up ? "var(--ink-2)" : "var(--muted)"} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

/** The most-clicked Links, each opening its Link details. */
export function TopLinks({ top, host }: { top: WorkspaceStats["top"]; host: string }) {
  const max = top.links[0]?.clicks ?? 0;
  return (
    <section className={cn(card, "@container")}>
      <div className="flex items-center gap-2 px-4 pt-3.5">
        <h2 className="text-[14px] font-bold">Top links</h2>
        {top.distinct > 0 && <span className="ml-auto text-[12.5px] text-muted-foreground">{top.distinct} {top.distinct === 1 ? "link" : "links"} clicked</span>}
      </div>
      {top.links.length === 0 ? (
        <div className="px-4 py-9 text-center text-[13px] text-muted-foreground">
          No clicks yet. <Link href="/links" className="font-semibold text-ink underline decoration-line-2 underline-offset-[3px] hover:decoration-ink">Go to your links</Link> to share one.
        </div>
      ) : (
        <div className="px-2 pt-2 pb-2">
          <div className={cn(cols, "px-2 pb-1.5 text-[12px] font-semibold text-muted-foreground")}>
            <span className="hidden @[40rem]:block" />
            <span>Link</span>
            <span className="text-right">Clicks</span>
            <span className="text-right">Change</span>
            <span className="hidden text-right @[52rem]:block">Trend</span>
            <span className="hidden @[40rem]:block">Came from</span>
          </div>
          <ol>
            {top.links.map((l, i) => {
              const c = change(l.clicks, l.previous);
              const mix = `Shared directly ${fmt(l.direct)}, from your link in bio ${fmt(l.bio)}, QR scans ${fmt(l.qr)}`;
              return (
                <li key={l.linkId} className="border-t border-line first:border-t-0">
                  <Link href={`/links/${l.linkId}`} className={cn(cols, "rounded-lg px-2 py-2 hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none")}>
                    <span className="hidden text-[12px] font-semibold text-muted-foreground @[40rem]:block">{i + 1}</span>
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Favicon host={siteHost(l.destination)} className="size-7 shrink-0 rounded-lg [&_img]:size-[15px] [&_svg]:size-[15px]" />
                      <span className="min-w-0 leading-[1.3]">
                        <b className="block truncate font-semibold"><span className="hidden font-medium text-muted-foreground @[40rem]:inline">{host}</span><span className="font-medium text-muted-foreground">/</span>{l.slug}</b>
                        <small className="block truncate text-[12px] text-muted-foreground">{l.title ?? l.destination.replace(/^https?:\/\/(www\.)?/, "")}</small>
                      </span>
                    </span>
                    <span className="flex items-center justify-end gap-2.5">
                      <i className="hidden h-1.5 rounded-full bg-brand/85 @[40rem]:block" style={{ width: `${max ? Math.max(4, (l.clicks / max) * 90) : 0}px` }} aria-hidden />
                      <span className="font-semibold">{fmt(l.clicks)}</span>
                    </span>
                    <span className={cn("text-right text-[12.5px] font-semibold", c === null ? "text-muted-foreground" : c >= 0 ? "text-ok" : "text-danger")}>
                      {c === null ? "New" : `${c >= 0 ? "+" : ""}${c}%`}
                    </span>
                    <span className="hidden @[52rem]:block"><Trend values={l.trend} up={c === null || c >= 0} /></span>
                    <span className="hidden h-1.5 gap-0.5 overflow-hidden rounded-full @[40rem]:flex" title={mix} role="img" aria-label={mix}>
                      {l.direct > 0 && <i className="block h-full" style={{ flex: l.direct, background: "var(--chart-bar)" }} />}
                      {l.bio > 0 && <i className="block h-full" style={{ flex: l.bio, background: "var(--chart-mid)" }} />}
                      {l.qr > 0 && <i className="block h-full" style={{ flex: l.qr, background: "var(--brand)" }} />}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
          {top.distinct > top.links.length && (
            <p className="mx-2 mt-1 border-t border-line pt-2.5 pb-1 text-center text-[12.5px] text-muted-foreground">Top {top.links.length} of {top.distinct}</p>
          )}
        </div>
      )}
    </section>
  );
}
