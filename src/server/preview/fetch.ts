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

function getOnce(url: URL, opts: Required<Options>, signal: AbortSignal): Promise<{ status: number; location?: string; type: string; body: string }> {
  return new Promise((resolve, reject) => {
    const client = url.protocol === "https:" ? https : http;
    const req = client.request(
      url,
      {
        method: "GET",
        lookup: guardedLookup(opts.isAllowedAddress) as never,
        signal,
        headers: { "user-agent": "RukaPreview/1.0 (+https://ruka.to)", accept: "text/html,application/xhtml+xml" },
      },
      (res) => {
        const status = res.statusCode ?? 0;
        const type = String(res.headers["content-type"] ?? "");
        if (status >= 300 && status < 400) {
          res.resume();
          return resolve({ status, location: res.headers.location, type, body: "" });
        }
        if (!/text\/html|application\/xhtml\+xml/i.test(type)) {
          res.destroy();
          return resolve({ status, type, body: "" });
        }
        let size = 0;
        const chunks: Buffer[] = [];
        res.on("data", (chunk: Buffer) => {
          size += chunk.length;
          chunks.push(chunk);
          // Previews live in <head>; stop reading well before large pages finish.
          if (size >= MAX_BYTES) res.destroy();
        });
        res.on("close", () => resolve({ status, type, body: Buffer.concat(chunks).toString("utf8") }));
        res.on("error", reject);
      },
    );
    req.on("error", reject);
    req.end();
  });
}

/** Fetches a public web page's preview tags, following up to 3 redirects. Null when it can't. */
export async function fetchPreview(rawUrl: string, options: Options = {}): Promise<DestinationPreview | null> {
  const opts: Required<Options> = { isAllowedAddress: isPublicAddress, timeoutMs: TIMEOUT_MS, anyPort: false, ...options };
  const signal = AbortSignal.timeout(opts.timeoutMs);
  let url = new URL(rawUrl);
  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      if (url.protocol !== "https:" && url.protocol !== "http:") throw new PreviewError("scheme");
      if (url.username || url.password) throw new PreviewError("credentials");
      if (!opts.anyPort && url.port && url.port !== "80" && url.port !== "443") throw new PreviewError("port");
      // Node skips the lookup for IP literals, so check them here (covers redirects to an IP).
      const host = url.hostname.replace(/^\[|\]$/g, "");
      if (isIP(host) && !opts.isAllowedAddress(host)) throw new PreviewError("address");
      const res = await getOnce(url, opts, signal);
      if (res.location && res.status >= 300 && res.status < 400) {
        url = new URL(res.location, url);
        continue;
      }
      if (res.status < 200 || res.status >= 300 || !res.body) return null;
      return parsePreview(res.body, url.href);
    }
    return null;
  } catch {
    return null;
  }
}
