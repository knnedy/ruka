import Link from "next/link";
import { cn } from "cn";
import { PageIcon } from "@/components/ruka/icons";
import { card } from "@/components/links/details/stats-parts";
import type { WorkspaceStats } from "@/server/services/workspace-stats";

const fmt = (n: number) => n.toLocaleString("en-GB");

/** The busiest link in bio: views, clicks, click rate and its most-clicked buttons. */
export function BioCard({ bio, host, rangeLabel }: { bio: WorkspaceStats["bio"]; host: string; rangeLabel: string }) {
  if (!bio) {
    return (
      <section className={cn(card, "px-4 py-4")}>
        <h2 className="text-[14px] font-bold">Link in bio</h2>
        <p className="mt-1.5 text-[13px] text-muted-foreground">One page with all your links. Its views and clicks show up here.</p>
        <Link href="/bio" className="mt-3 flex h-9 items-center justify-center rounded-[10px] text-[13px] font-semibold shadow-[inset_0_0_0_1px_var(--line-2)] hover:bg-hover">Make your link in bio</Link>
      </section>
    );
  }
  const max = bio.buttons[0]?.clicks ?? 0;
  return (
    <section className={card}>
      <div className="flex items-center gap-2 px-4 pt-3.5">
        <h2 className="text-[14px] font-bold">Link in bio</h2>
        <span className="ml-auto text-[12.5px] text-muted-foreground">Last {rangeLabel}</span>
      </div>
      <div className="px-4 pt-3 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sunken text-ink-2" aria-hidden><PageIcon width={17} height={17} /></span>
          <span className="min-w-0 flex-1 leading-[1.3]">
            <b className="block truncate font-semibold">{bio.name}</b>
            <small className="block truncate text-[12px] text-muted-foreground">{host}/@{bio.handle}</small>
          </span>
          <span className={cn("inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-semibold", bio.live ? "bg-ok/12 text-ok" : "bg-sunken text-ink-2")}>
            <i className="size-1.5 rounded-full bg-current" aria-hidden />{bio.live ? "Live" : "Not published"}
          </span>
        </div>
        <dl className="mt-3.5 grid grid-cols-3 gap-2">
          {[["Views", fmt(bio.views)], ["Clicks", fmt(bio.clicks)], ["Click rate", bio.views ? `${Math.min(100, bio.rate)}%` : "–"]].map(([k, v]) => (
            <div key={k} className="rounded-[10px] bg-sunken px-2.5 py-2">
              <dt className="text-[11.5px] text-muted-foreground">{k}</dt>
              <dd className="text-[18px] leading-tight font-bold tracking-[-0.02em]">{v}</dd>
            </div>
          ))}
        </dl>
        <h3 className="mt-3.5 mb-1.5 text-[12px] font-semibold text-muted-foreground">Most clicked buttons</h3>
        {bio.buttons.length === 0 ? (
          <p className="py-3 text-[13px] text-muted-foreground">Nobody has clicked a button in this range.</p>
        ) : (
          <ol>
            {bio.buttons.map((b, i) => (
              <li key={b.linkId} className="relative flex h-8 items-center gap-2 px-2">
                <i className={cn("absolute inset-y-[3px] left-0 rounded-[7px]", i === 0 ? "bg-brand-soft" : "bg-sunken")} style={{ width: `${max ? Math.max(3, (b.clicks / max) * 100) : 0}%` }} aria-hidden />
                <span className="relative min-w-0 flex-1 truncate font-medium">{b.label}</span>
                <span className="relative font-semibold">{fmt(b.clicks)}</span>
              </li>
            ))}
          </ol>
        )}
        <Link href={`/bio/${bio.id}`} className="mt-3 flex h-9 items-center justify-center rounded-[10px] text-[13px] font-semibold shadow-[inset_0_0_0_1px_var(--line-2)] hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">Open the editor</Link>
        {bio.others > 0 && (
          <Link href="/bio" className="mt-2 block text-center text-[12.5px] text-muted-foreground hover:text-ink">
            and {bio.others} more {bio.others === 1 ? "page" : "pages"} in Link in bio
          </Link>
        )}
      </div>
    </section>
  );
}
