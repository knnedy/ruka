"use client";

import { busiestSlot, heatGrid, localHeat } from "@/lib/links/link-stats";
import { useClientReady } from "./use-client-ready";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const BLOCKS = ["12a", "3a", "6a", "9a", "12p", "3p", "6p", "9p"];

/** Clicks by weekday and time of day, in the viewer's own time zone once the browser can say which. */
export function HeatCard({ utc, lastWeek }: { utc: number[]; lastWeek: boolean }) {
  const client = useClientReady();
  const offset = client ? -new Date().getTimezoneOffset() : 0;
  const grid = heatGrid(localHeat(utc, offset));
  const max = Math.max(1, ...grid.flat());
  const best = busiestSlot(grid);
  const zone = client ? Intl.DateTimeFormat().resolvedOptions().timeZone.split("/").pop()?.replace(/_/g, " ") : "UTC";
  return (
    <section className="rounded-[14px] bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.04),0_0_0_1px_var(--line)]">
      <div className="flex items-center gap-2 px-4 pt-3.5">
        <h2 className="text-[14px] font-bold">When people click</h2>
        <span className="ml-auto text-[12.5px] text-muted-foreground">{lastWeek ? "Last 7 days · " : ""}{zone} time</span>
      </div>
      <div className="px-4 pt-3.5 pb-4">
        <p className="mb-3 text-[13px] text-ink-2">
          {best ? <>Busiest: <b className="font-semibold text-ink">{best}</b>.</> : "Not enough clicks yet to see a pattern."}
        </p>
        <div className="grid grid-cols-[30px_repeat(8,minmax(0,1fr))] gap-1" role="img" aria-label={best ? `Busiest time: ${best}` : "Clicks by day and time"}>
          <span />
          {BLOCKS.map((b) => <span key={b} className="text-center text-[11px] text-muted-foreground">{b}</span>)}
          {grid.map((row, d) => (
            <div key={DAYS[d]} className="contents">
              <span className="flex items-center text-[11px] text-muted-foreground">{DAYS[d]}</span>
              {row.map((n, b) => (
                <i key={b} title={`${DAYS[d]} ${BLOCKS[b]}: ${n} clicks`} className="block aspect-[1.7] rounded-[5px] bg-brand" style={{ opacity: 0.07 + Math.pow(n / max, 1.2) * 0.93 }} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
