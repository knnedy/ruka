import "server-only";

export type DestinationPreview = { title: string | null; description: string | null; image: string | null; siteName: string | null };

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", "#39": "'" };

function decode(s: string) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(Math.min(parseInt(h, 16), 0x10ffff)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Math.min(Number(d), 0x10ffff)))
    .replace(/&([a-z#0-9]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
    .replace(/\s+/g, " ")
    .trim();
}

function clean(s: string | undefined, max: number) {
  if (!s) return null;
  const v = decode(s);
  return v ? v.slice(0, max) : null;
}

/** Reads Open Graph, Twitter and basic tags from the start of an HTML document. */
export function parsePreview(html: string, baseUrl: string): DestinationPreview {
  const head = html.slice(0, 200_000);
  const meta = new Map<string, string>();
  for (const tag of head.match(/<meta\b[^>]*>/gi) ?? []) {
    const attr = (name: string) => new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(tag);
    const key = attr("property") ?? attr("name");
    const content = attr("content");
    if (!key || !content) continue;
    const k = (key[2] ?? key[3] ?? key[4]).toLowerCase();
    if (!meta.has(k)) meta.set(k, content[2] ?? content[3] ?? content[4]);
  }
  const titleTag = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(head)?.[1];

  let image: string | null = null;
  const rawImage = meta.get("og:image") ?? meta.get("og:image:url") ?? meta.get("twitter:image");
  if (rawImage) {
    try {
      const u = new URL(decode(rawImage), baseUrl);
      if (u.protocol === "https:" || u.protocol === "http:") image = u.href.slice(0, 2048);
    } catch {
      image = null;
    }
  }
  return {
    title: clean(meta.get("og:title") ?? meta.get("twitter:title") ?? titleTag, 200),
    description: clean(meta.get("og:description") ?? meta.get("twitter:description") ?? meta.get("description"), 300),
    image,
    siteName: clean(meta.get("og:site_name"), 100),
  };
}
