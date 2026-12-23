"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "cn";

export type BreakdownRowView = { key: string; label: string; note?: string; clicks: number; share: number; href: string; active: boolean; icon?: React.ReactNode };
export type BreakdownTab = { label: string; rows: BreakdownRowView[]; distinct: number; empty: string };

const fmt = (n: number) => n.toLocaleString("en-GB");

/** A ranked list with bars behind it; each row is a link that filters the whole screen to it. */
export function BreakdownCard({ title, tabs, initial = 0, children }: { title: string; tabs: BreakdownTab[]; initial?: number; children?: React.ReactNode }) {
  const [tab, setTab] = useState(initial);
  const current = tabs[tab];
  const max = current.rows[0]?.clicks ?? 0;
  const filtering = current.rows.some((r) => r.active);
  return (
    <section className="flex min-w-0 flex-col rounded-[14px] bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.04),0_0_0_1px_var(--line)]">
      <div className="flex items-center gap-2 px-4 pt-3.5">
        <h2 className="text-[14px] font-bold">{title}</h2>
        {tabs.length > 1 && (
          <div className="ml-auto flex gap-3.5" role="tablist" aria-label={title}>
            {tabs.map((t, i) => (
              <button key={t.label} type="button" role="tab" aria-selected={i === tab} onClick={() => setTab(i)}
                className={cn("border-b-2 pb-[3px] text-[12.5px] font-semibold focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", i === tab ? "border-ink text-ink" : "border-transparent text-muted-foreground hover:text-ink")}>
                {t.label}
              </button>
            ))}
          </div>
        )}
      </div>
      {children}
      {current.rows.length === 0 ? (
        <p className="px-4 py-8 text-center text-[13px] text-muted-foreground">{current.empty}</p>
      ) : (
        <ul className="px-2 py-2.5">
          {current.rows.map((r, i) => (
            <li key={r.key}>
              <Link href={r.href} scroll={false} aria-current={r.active || undefined} title={r.active ? "Remove this filter" : `Show only ${r.label}`}
                className={cn("group relative flex h-9 items-center gap-2.5 rounded-lg px-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", filtering && !r.active && "opacity-45")}>
                <span className={cn("absolute inset-y-[3px] left-0 rounded-[7px] transition-[width] duration-500 ease-out motion-reduce:transition-none", i === 0 || r.active ? "bg-brand-soft" : "bg-sunken group-hover:bg-line")} style={{ width: `${max ? Math.max(2, (r.clicks / max) * 100) : 0}%` }} aria-hidden />
                {r.icon && <span className="relative">{r.icon}</span>}
                <span className="relative min-w-0 flex-1 truncate font-medium">{r.label}{r.note && <em className="ml-1 font-normal text-muted-foreground not-italic">{r.note}</em>}</span>
                <span className="relative w-[52px] text-right font-semibold">{fmt(r.clicks)}</span>
                <span className="relative w-[38px] text-right text-[12.5px] text-muted-foreground">{r.share}%</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {current.distinct > current.rows.length && (
        <p className="mx-4 mt-auto mb-3.5 border-t border-line pt-2.5 text-center text-[12.5px] text-muted-foreground">
          Top {current.rows.length} of {current.distinct}
        </p>
      )}
    </section>
  );
}
