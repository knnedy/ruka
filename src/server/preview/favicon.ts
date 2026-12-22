import "server-only";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { storage } from "@/server/storage";
import { fetchHtml, guardedFetch } from "./fetch";

const ICON_TYPES = /image\/(png|jpeg|gif|webp|x-icon|vnd\.microsoft\.icon)|application\/octet-stream/i;
const MISS_TTL_MS = 7 * 86_400_000;
const inflight = new Map<string, Promise<Buffer | null>>();

type Options = Parameters<typeof guardedFetch>[2];

/** Icon URLs a page declares, best first (no SVG: it can carry scripts), then /favicon.ico. */
export function iconCandidates(html: string, base: string): string[] {
  const found: { href: string; score: number }[] = [];
  for (const tag of html.slice(0, 200_000).match(/<link\b[^>]*>/gi) ?? []) {
    const attr = (name: string) => new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(tag);
    const rel = attr("rel");
    const href = attr("href");
    if (!rel || !href) continue;
    const r = (rel[2] ?? rel[3] ?? rel[4]).toLowerCase();
    if (!/\bicon\b|apple-touch-icon/.test(r)) continue;
    const h = href[2] ?? href[3] ?? href[4];
    if (/\.svg(\?|$)/i.test(h) || /svg/i.test(attr("type")?.[0] ?? "")) continue;
    const size = Number(/(\d+)x\d+/.exec(attr("sizes")?.[0] ?? "")?.[1] ?? 0);
    found.push({ href: h, score: (r.includes("apple-touch-icon") ? 200 : 0) + Math.min(size, 192) });
  }
  const urls = found.sort((a, b) => b.score - a.score).map((f) => { try { return new URL(f.href, base).href; } catch { return null; } });
  return [...new Set([...urls.filter((u): u is string => Boolean(u)), new URL("/favicon.ico", base).href])];
}

/** Pulls the largest PNG out of an ICO file; modern icons embed PNGs. */
function pngFromIco(buf: Buffer): Buffer | null {
  if (buf.length < 6 || buf.readUInt16LE(0) !== 0 || buf.readUInt16LE(2) !== 1) return null;
  let best: Buffer | null = null;
  let bestSize = -1;
  for (let i = 0; i < Math.min(buf.readUInt16LE(4), 32); i++) {
    const at = 6 + i * 16;
    if (at + 16 > buf.length) break;
    const size = buf[at] || 256;
    const len = buf.readUInt32LE(at + 8);
    const off = buf.readUInt32LE(at + 12);
    const data = buf.subarray(off, off + len);
    if (data.length === len && data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) && size > bestSize) {
      best = data;
      bestSize = size;
    }
  }
  return best;
}

async function toPng(bytes: Buffer): Promise<Buffer | null> {
  const source = pngFromIco(bytes) ?? bytes;
  return sharp(source, { limitInputPixels: 4_000_000 })
    .resize(64, 64, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer()
    .catch(() => null);
}

/** Finds and normalises a site's icon. Null when it has none Ruka can read. */
export async function fetchFavicon(host: string, options?: Options, scheme: "https" | "http" = "https"): Promise<Buffer | null> {
  const origin = `${scheme}://${host}/`;
  const page = await fetchHtml(origin, options);
  const candidates = page ? iconCandidates(page.html, page.url.href) : [new URL("/favicon.ico", origin).href];
  for (const url of candidates.slice(0, 4)) {
    const res = await guardedFetch(url, { accept: "image/*", types: ICON_TYPES, maxBytes: 300 * 1024, truncate: false }, options);
    const png = res ? await toPng(res.body) : null;
    if (png) return png;
  }
  return null;
}

/** The public URL of a site's cached icon, or null when Ruka hasn't stored one. Never fetches. */
export async function cachedFaviconUrl(host: string): Promise<string | null> {
  const key = `favicons/${createHash("sha256").update(host).digest("hex")}.png`;
  return (await storage.get(key)) ? storage.url(key) : null;
}

/** A site's icon from Ruka's cache, fetching it once per host (misses retried weekly). */
export async function getFavicon(host: string): Promise<Buffer | null> {
  const hash = createHash("sha256").update(host).digest("hex");
  const hit = await storage.get(`favicons/${hash}.png`);
  if (hit) return hit;
  const miss = await storage.get(`favicons/${hash}.none`);
  if (miss && Date.now() - Number(miss.toString()) < MISS_TTL_MS) return null;

  const running = inflight.get(host);
  if (running) return running;
  const job = (async () => {
    const png = await fetchFavicon(host);
    if (png) await storage.put(`favicons/${hash}.png`, png, "image/png");
    else await storage.put(`favicons/${hash}.none`, Buffer.from(String(Date.now())), "text/plain");
    return png;
  })().finally(() => inflight.delete(host));
  inflight.set(host, job);
  return job;
}
