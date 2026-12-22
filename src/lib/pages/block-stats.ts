export type BlockStatRow = { linkId: string; day: string; clicks: number };
export type LinkWeek = { clicks: number; previous: number; daily: number[] };
export type BlockStats = { days: string[]; total: number; previous: number; links: Record<string, LinkWeek> };

const DAY = 86_400_000;

/** UTC days ending today: the current window, then the window before it. */
export function statWindows(now: Date, days = 7) {
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const list = Array.from({ length: days }, (_, i) => new Date(today - (days - 1 - i) * DAY).toISOString().slice(0, 10));
  return { days: list, from: new Date(today - (2 * days - 1) * DAY), to: new Date(today + DAY) };
}

/** Per-Link Clicks from a Page for this window, with the previous window for comparison. */
export function shapeBlockStats(rows: BlockStatRow[], days: string[]): BlockStats {
  const index = new Map(days.map((d, i) => [d, i]));
  const links: Record<string, LinkWeek> = {};
  let total = 0;
  let previous = 0;
  for (const row of rows) {
    const week = (links[row.linkId] ??= { clicks: 0, previous: 0, daily: days.map(() => 0) });
    const i = index.get(row.day);
    if (i === undefined) {
      if (row.day < days[0]) {
        week.previous += row.clicks;
        previous += row.clicks;
      }
      continue;
    }
    week.daily[i] += row.clicks;
    week.clicks += row.clicks;
    total += row.clicks;
  }
  return { days, total, previous, links };
}

/** Change against the previous window as a whole percentage; null when there's nothing to compare. */
export function percentChange(current: number, previous: number) {
  if (previous === 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

export function compactCount(n: number) {
  if (n < 1000) return String(n);
  if (n < 10_000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return `${Math.round(n / 1000)}k`;
}
