import "server-only";
import { lookup as dnsLookup, type LookupAddress } from "node:dns";
import http from "node:http";
import https from "node:https";
import { isIP } from "node:net";
import { isPublicAddress } from "@/server/net/ip";
import { parsePreview, type DestinationPreview } from "./parse";

const TIMEOUT_MS = 4000;
const MAX_BYTES = 512 * 1024;
const MAX_REDIRECTS = 3;

// The options exist for tests, which serve pages from localhost on a random port.
type Options = { isAllowedAddress?: (ip: string) => boolean; timeoutMs?: number; anyPort?: boolean };

class PreviewError extends Error {}

// Checks every address at connect time, so a hostname can't resolve to a private one (SSRF, DNS rebinding).
function guardedLookup(isAllowed: (ip: string) => boolean) {
  return (hostname: string, options: object, callback: (err: NodeJS.ErrnoException | null, address: string | LookupAddress[], family?: number) => void) => {
    dnsLookup(hostname, { ...options, all: true }, (err, addresses) => {
      if (err) return callback(err, []);
      const list = addresses as LookupAddress[];
      if (list.length === 0 || !list.every((a) => isAllowed(a.address))) {
        return callback(Object.assign(new Error("Refusing a non-public address"), { code: "EPREVIEWBLOCKED" }), []);
      }
      const wantsAll = (options as { all?: boolean }).all;
      return wantsAll ? callback(null, list) : callback(null, list[0].address, list[0].family);
    });
  };
}

type Want = { accept: string; types: RegExp; maxBytes: number; truncate: boolean };

function getOnce(url: URL, opts: Required<Options>, want: Want, signal: AbortSignal): Promise<{ status: number; location?: string; type: string; body: Buffer | null }> {
  return new Promise((resolve, reject) => {
    const client = url.protocol === "https:" ? https : http;
    const req = client.request(
      url,
      {
        method: "GET",
        lookup: guardedLookup(opts.isAllowedAddress) as never,
        signal,
        headers: { "user-agent": "RukaPreview/1.0 (+https://ruka.to)", accept: want.accept },
      },
      (res) => {
        const status = res.statusCode ?? 0;
        const type = String(res.headers["content-type"] ?? "");
        if (status >= 300 && status < 400) {
          res.resume();
          return resolve({ status, location: res.headers.location, type, body: null });
        }
        if (!want.types.test(type)) {
          res.destroy();
          return resolve({ status, type, body: null });
        }
        let size = 0;
        let tooBig = false;
        const chunks: Buffer[] = [];
        res.on("data", (chunk: Buffer) => {
          size += chunk.length;
          chunks.push(chunk);
          if (size >= want.maxBytes) {
            tooBig = !want.truncate;
            res.destroy();
          }
        });
        res.on("close", () => resolve({ status, type, body: tooBig ? null : Buffer.concat(chunks) }));
        res.on("error", reject);
      },
    );
    req.on("error", reject);
    req.end();
  });
}

/** GETs a public URL with the SSRF guard, following up to 3 redirects. Null when it can't. */
export async function guardedFetch(rawUrl: string, want: Want, options: Options = {}) {
  const opts: Required<Options> = { isAllowedAddress: isPublicAddress, timeoutMs: TIMEOUT_MS, anyPort: false, ...options };
  const signal = AbortSignal.timeout(opts.timeoutMs);
  try {
    let url = new URL(rawUrl);
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      if (url.protocol !== "https:" && url.protocol !== "http:") throw new PreviewError("scheme");
      if (url.username || url.password) throw new PreviewError("credentials");
      if (!opts.anyPort && url.port && url.port !== "80" && url.port !== "443") throw new PreviewError("port");
      // Node skips the lookup for IP literals, so check them here (covers redirects to an IP).
      const host = url.hostname.replace(/^\[|\]$/g, "");
      if (isIP(host) && !opts.isAllowedAddress(host)) throw new PreviewError("address");
      const res = await getOnce(url, opts, want, signal);
      if (res.location && res.status >= 300 && res.status < 400) {
        url = new URL(res.location, url);
        continue;
      }
      if (res.status < 200 || res.status >= 300 || !res.body?.length) return null;
      return { url, type: res.type, body: res.body };
    }
    return null;
  } catch {
    return null;
  }
}

const HTML: Want = { accept: "text/html,application/xhtml+xml", types: /text\/html|application\/xhtml\+xml/i, maxBytes: MAX_BYTES, truncate: true };

/** Fetches a public web page's preview tags. Null when it can't. */
export async function fetchPreview(rawUrl: string, options: Options = {}): Promise<DestinationPreview | null> {
  const res = await guardedFetch(rawUrl, HTML, options);
  return res ? parsePreview(res.body.toString("utf8"), res.url.href) : null;
}

/** Fetches a page's HTML (for icon links). */
export async function fetchHtml(rawUrl: string, options: Options = {}) {
  const res = await guardedFetch(rawUrl, HTML, options);
  return res ? { url: res.url, html: res.body.toString("utf8") } : null;
}
