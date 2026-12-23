import { change, RANGE_LABEL, type SeriesPoint, type StatsRangeKey, type StatsWindow } from "./link-stats";

export type ViewRow = { bucket: string; views: number };
export type WorkspacePoint = SeriesPoint & { views: number; prev: SeriesPoint["prev"] & { views: number } };

/** Adds Link in bio views to each point, lined up the same way as the Clicks. */
export function withViews(win: StatsWindow, series: SeriesPoint[], rows: ViewRow[], prevRows: ViewRow[]): WorkspacePoint[] {
  const cur = new Map(rows.map((r) => [r.bucket, r.views]));
  const prev = new Map(prevRows.map((r) => [r.bucket, r.views]));
  return series.map((p, i) => ({
    ...p,
    views: cur.get(p.key) ?? 0,
    prev: { ...p.prev, views: prev.get(win.prevBuckets[i].key) ?? 0 },
  }));
}

/** One Link's Clicks per bucket, zero-filled, for its trend line. */
export function trendOf(win: StatsWindow, rows: { bucket: string; clicks: number }[]): number[] {
  const by = new Map(rows.map((r) => [r.bucket, r.clicks]));
  return win.buckets.map((b) => by.get(b.key) ?? 0);
}

export type WorkspaceRecap = { clicks: number; previous: number; range: StatsRangeKey; topLink: string | null; bioShare: number; qrShare: number };

/** The one-sentence story at the top of Stats. */
export function workspaceRecap(r: WorkspaceRecap): { lead: string; trend: { text: string; up: boolean } | null; rest: string } {
  const span = r.range === "24h" ? "the last 24 hours" : `the last ${RANGE_LABEL[r.range]}`;
  const lead = `${r.clicks.toLocaleString("en-GB")} ${r.clicks === 1 ? "click" : "clicks"} across your links in ${span}`;
  if (r.clicks === 0) return { lead, trend: null, rest: ". Share a link, put it in your link in bio or print its QR code to get the first ones." };
  const c = change(r.clicks, r.previous);
  const trend = c === null || c === 0 ? null : { text: `${c > 0 ? "up" : "down"} ${Math.abs(c)}%`, up: c > 0 };
  const bits: string[] = [];
  if (r.topLink) bits.push(`${r.topLink} brought the most`);
  if (r.bioShare >= 10) bits.push(`your link in bio sent ${r.bioShare}%`);
  if (r.qrShare >= 10) bits.push(`QR scans brought ${r.qrShare}%`);
  const joined = bits.length > 1 ? `${bits.slice(0, -1).join(", ")} and ${bits.at(-1)}` : bits[0];
  // A link address keeps its own case even at the start of the sentence.
  const opened = joined && !r.topLink ? joined.replace(/^./, (s) => s.toUpperCase()) : joined;
  return { lead, trend, rest: opened ? `. ${opened}.` : "." };
}
