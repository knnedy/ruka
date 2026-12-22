// Pure helpers for the Link details screen: ranges, filters, labels and shaping.

export const RANGES = ["24h", "7d", "30d", "90d"] as const;
export type StatsRangeKey = (typeof RANGES)[number];
export const RANGE_LABEL: Record<StatsRangeKey, string> = { "24h": "24 hours", "7d": "7 days", "30d": "30 days", "90d": "90 days" };

export const FILTER_KEYS = ["source", "country", "city", "browser", "os", "device", "campaign"] as const;
export type FilterKey = (typeof FILTER_KEYS)[number];
export type StatsFilters = Partial<Record<FilterKey, string>>;
export type StatsQuery = { range: StatsRangeKey; filters: StatsFilters };

const FILTER_MAX = 200;

/** Reads `?range=` and filter params; anything unknown or malformed is ignored. */
export function parseStatsQuery(sp: Record<string, string | string[] | undefined>): StatsQuery {
  const one = (k: string) => {
    const v = sp[k];
    return typeof v === "string" ? v : undefined;
  };
  const r = one("range");
  const range = (RANGES as readonly string[]).includes(r ?? "") ? (r as StatsRangeKey) : "30d";
  const filters: StatsFilters = {};
  for (const key of FILTER_KEYS) {
    const v = one(key)?.trim();
    if (v && v.length <= FILTER_MAX) filters[key] = v;
  }
  return { range, filters };
}

/** The query as URL params, with one filter toggled (removed when it already has that value). */
export function statsHref(base: string, query: StatsQuery, change: { range?: StatsRangeKey; toggle?: [FilterKey, string] } = {}) {
  const params = new URLSearchParams();
  const range = change.range ?? query.range;
  if (range !== "30d") params.set("range", range);
  const filters = { ...query.filters };
  if (change.toggle) {
    const [k, v] = change.toggle;
    if (filters[k] === v) delete filters[k];
    else filters[k] = v;
  }
  for (const key of FILTER_KEYS) if (filters[key]) params.set(key, filters[key]);
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

export type Bucket = { key: string; start: Date };
export type StatsWindow = { unit: "hour" | "day"; from: Date; to: Date; prevFrom: Date; buckets: Bucket[]; prevBuckets: Bucket[] };

const HOUR = 3_600_000;
const DAY = 86_400_000;

export const bucketKey = (d: Date, unit: "hour" | "day") => (unit === "day" ? d.toISOString().slice(0, 10) : d.toISOString().slice(0, 13));

/** The current range ends with the bucket holding `now`; the previous range is the same length right before it. */
export function statsWindow(range: StatsRangeKey, now: Date): StatsWindow {
  const unit = range === "24h" ? "hour" : "day";
  const count = range === "24h" ? 24 : Number.parseInt(range, 10);
  const size = unit === "hour" ? HOUR : DAY;
  const last = unit === "hour" ? Math.floor(now.getTime() / HOUR) * HOUR : Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const from = new Date(last - (count - 1) * size);
  const prevFrom = new Date(from.getTime() - count * size);
  const make = (start: number) => Array.from({ length: count }, (_, i) => {
    const d = new Date(start + i * size);
    return { key: bucketKey(d, unit), start: d };
  });
  return { unit, from, to: new Date(last + size), prevFrom, buckets: make(from.getTime()), prevBuckets: make(prevFrom.getTime()) };
}

export type SeriesRow = { bucket: string; clicks: number; people: number; qr: number; bio: number };
type Counts = { clicks: number; people: number; qr: number; bio: number };
export type SeriesPoint = Counts & { key: string; start: string; prev: Counts };

/** Lines the current and previous rows up bucket by bucket, filling gaps with zero. */
export function shapeSeries(win: StatsWindow, rows: SeriesRow[], prevRows: SeriesRow[]): SeriesPoint[] {
  const zero = { clicks: 0, people: 0, qr: 0, bio: 0 };
  const index = (list: SeriesRow[]) => new Map(list.map((r) => [r.bucket, { clicks: r.clicks, people: r.people, qr: r.qr, bio: r.bio }]));
  const cur = index(rows), prev = index(prevRows);
  return win.buckets.map((b, i) => ({
    key: b.key,
    start: b.start.toISOString(),
    ...(cur.get(b.key) ?? zero),
    prev: prev.get(win.prevBuckets[i].key) ?? zero,
  }));
}

export type SourceKind = "qr" | "page" | "direct" | "site";
const NAMED: Record<string, string> = {
  "instagram.com": "Instagram", "facebook.com": "Facebook", "tiktok.com": "TikTok", "youtube.com": "YouTube",
  "x.com": "X", "twitter.com": "X", "t.co": "X", "linkedin.com": "LinkedIn", "lnkd.in": "LinkedIn",
  "whatsapp.com": "WhatsApp", "web.whatsapp.com": "WhatsApp", "wa.me": "WhatsApp", "t.me": "Telegram",
  "reddit.com": "Reddit", "pinterest.com": "Pinterest", "threads.net": "Threads", "threads.com": "Threads",
  "bsky.app": "Bluesky", "discord.com": "Discord", "snapchat.com": "Snapchat", "google.com": "Google",
  "bing.com": "Bing", "duckduckgo.com": "DuckDuckGo", "mail.google.com": "Gmail", "outlook.live.com": "Outlook",
  "chatgpt.com": "ChatGPT", "perplexity.ai": "Perplexity", "claude.ai": "Claude", "gemini.google.com": "Gemini",
  "news.ycombinator.com": "Hacker News", "messenger.com": "Messenger",
};

/** A well-known site's name for a host ("instagram.com" → "Instagram"), or null. */
export function siteName(host: string): string | null {
  const h = host.toLowerCase().replace(/^(www|m|l|lm|mobile)\./, "");
  return NAMED[h] ?? (h.startsWith("google.") ? "Google" : null);
}

/** A source key ("qr", "page", "direct" or a referrer host) as people say it. */
export function sourceLabel(key: string): { label: string; kind: SourceKind } {
  if (key === "qr") return { label: "QR code", kind: "qr" };
  if (key === "page") return { label: "Link in bio", kind: "page" };
  if (key === "direct") return { label: "Direct", kind: "direct" };
  return { label: siteName(key) ?? key, kind: "site" };
}

export const DEVICE_LABEL: Record<string, string> = { mobile: "Phone", desktop: "Computer", tablet: "Tablet", other: "Other" };

/** Clicks per UTC hour of the week (index = UTC weekday * 24 + hour, Sunday first) moved into a local offset. */
export function localHeat(utc: number[], offsetMinutes: number): number[] {
  const shift = Math.round(offsetMinutes / 60);
  const out = new Array<number>(168).fill(0);
  utc.forEach((n, i) => {
    out[(((i + shift) % 168) + 168) % 168] += n;
  });
  return out;
}

/** Monday-first rows of 8 three-hour blocks, from a Sunday-first 168-hour week. */
export function heatGrid(week: number[]): number[][] {
  return [1, 2, 3, 4, 5, 6, 0].map((day) => Array.from({ length: 8 }, (_, b) => {
    let sum = 0;
    for (let h = b * 3; h < b * 3 + 3; h++) sum += week[day * 24 + h] ?? 0;
    return sum;
  }));
}

const DAY_NAMES = ["Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays", "Sundays"];
const hourName = (h: number) => (h === 0 || h === 24 ? "midnight" : h === 12 ? "noon" : h < 12 ? `${h} am` : `${h - 12} pm`);

/** The busiest block as words, or null when there's too little to call it. */
export function busiestSlot(grid: number[][]): string | null {
  let best = { d: 0, b: 0, n: 0 }, total = 0;
  grid.forEach((row, d) => row.forEach((n, b) => {
    total += n;
    if (n > best.n) best = { d, b, n };
  }));
  if (total < 10) return null;
  return `${DAY_NAMES[best.d]}, ${hourName(best.b * 3)} to ${hourName(best.b * 3 + 3)}`;
}

export function percentOf(part: number, whole: number) {
  return whole > 0 ? Math.round((part / whole) * 100) : 0;
}

/** Change against the previous period, or null when there's nothing to compare with. */
export function change(now: number, before: number): number | null {
  if (before === 0) return null;
  return Math.round(((now - before) / before) * 100);
}

export type Recap = { clicks: number; previous: number; range: StatsRangeKey; topSource: string | null; qrShare: number };

/** The one-sentence story above the numbers. */
export function recapParts(r: Recap): { lead: string; trend: { text: string; up: boolean } | null; rest: string } {
  const span = r.range === "24h" ? "the last 24 hours" : `the last ${RANGE_LABEL[r.range]}`;
  const lead = `${r.clicks.toLocaleString("en-GB")} ${r.clicks === 1 ? "click" : "clicks"} in ${span}`;
  if (r.clicks === 0) return { lead, trend: null, rest: ". Share it or print its QR code to get the first ones." };
  const c = change(r.clicks, r.previous);
  const trend = c === null || c === 0 ? null : { text: `${c > 0 ? "up" : "down"} ${Math.abs(c)}%`, up: c > 0 };
  const bits: string[] = [];
  if (r.topSource && r.topSource !== "QR code") bits.push(`${r.topSource} sent the most`);
  if (r.qrShare >= 10) bits.push(`QR scans brought ${r.qrShare}%`);
  else if (r.topSource === "QR code") bits.push("most came from the QR code");
  const rest = bits.length ? `. ${bits.join(", and ").replace(/^./, (s) => s.toUpperCase())}.` : ".";
  return { lead, trend, rest };
}
