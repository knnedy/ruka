import { parseCsv } from "@/lib/csv/csv";

export type ImportRow = { line: number; destination: string; slug?: string; title?: string; tags: string[]; description?: string };
export type ParsedImport =
  | { ok: true; format: "bitly" | "generic"; rows: ImportRow[]; ignored: string[] }
  | { ok: false; message: string };

// Bitly's exports have been seen with both header sets (Long URL / Bitlink, Destination URL / Link).
const COLUMNS = {
  destination: ["destination", "destination url", "long url", "long_url", "url", "target", "original url"],
  slug: ["slug", "back-half", "back half", "custom back-half", "short code", "key"],
  title: ["title", "name"],
  tags: ["tags", "tag"],
  bitly: ["bitlink", "link"],
  bitlyCustom: ["custom bitlink", "custom link"],
} as const;
type Column = keyof typeof COLUMNS;

const norm = (h: string) => h.trim().toLowerCase().replace(/\s+/g, " ");

/** The path of a short URL ("bit.ly/spring" or "https://go.co/spring") without its slashes. */
export function backHalf(shortUrl: string) {
  const s = shortUrl.trim().replace(/^https?:\/\//i, "");
  const slash = s.indexOf("/");
  return slash === -1 ? "" : s.slice(slash + 1).replace(/\/+$/, "");
}

/** Maps a CSV export (Bitly's or any with a destination column) to rows the Link service takes. */
export function readImport(text: string): ParsedImport {
  const table = parseCsv(text);
  if (table.length === 0) return { ok: false, message: "That file is empty." };
  const header = table[0].map(norm);
  const at: Partial<Record<Column, number>> = {};
  for (const key of Object.keys(COLUMNS) as Column[]) {
    const i = header.findIndex((h) => (COLUMNS[key] as readonly string[]).includes(h));
    if (i !== -1) at[key] = i;
  }
  // A plain "Link" column with no destination column is the destination, not a Bitly short link.
  if (at.destination === undefined && at.bitlyCustom === undefined && at.bitly !== undefined) {
    at.destination = at.bitly;
    delete at.bitly;
  }
  if (at.destination === undefined) {
    return { ok: false, message: "Couldn't find a destination column. Name it Destination, URL or Long URL." };
  }
  const used = new Set(Object.values(at));
  const ignored = table[0].filter((h, i) => !used.has(i) && h.trim() !== "");
  const format = at.bitly !== undefined || at.bitlyCustom !== undefined ? "bitly" : "generic";
  const get = (r: string[], key: Column) => (at[key] === undefined ? "" : (r[at[key]!] ?? "").trim());

  const rows: ImportRow[] = table.slice(1).map((r, i) => {
    const custom = get(r, "bitlyCustom");
    const original = custom || get(r, "bitly");
    const slug = get(r, "slug") || (custom ? backHalf(custom) : "");
    return {
      // Line numbers match the file as a spreadsheet shows it (the header is line 1).
      line: i + 2,
      destination: get(r, "destination"),
      slug: slug || undefined,
      title: get(r, "title") || undefined,
      tags: get(r, "tags").split(/[,;|]/).map((t) => t.trim()).filter(Boolean),
      description: original ? `Imported from ${original.replace(/^https?:\/\//i, "")}` : undefined,
    };
  });
  return { ok: true, format, rows, ignored };
}
