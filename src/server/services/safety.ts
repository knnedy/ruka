import "server-only";
import { domainToUnicode } from "node:url";
import { env } from "@/lib/env";

export const DESTINATION_MAX_LENGTH = 2048;

// Shorteners and redirectors: a Link to one hides its real Destination.
const SHORTENERS = [
  "bit.ly", "bitly.com", "bit.do", "buff.ly", "cutt.ly", "dub.sh", "goo.gl", "is.gd", "lnkd.in",
  "ow.ly", "rb.gy", "rebrand.ly", "s.id", "shorturl.at", "t.co", "t.ly", "tiny.cc", "tinyurl.com",
  "v.gd", "x.co", "adf.ly", "cli.re", "short.gy", "qrco.de",
];

const NON_PUBLIC_SUFFIXES = ["localhost", "local", "internal", "lan", "home.arpa", "test", "invalid", "example"];

// Cyrillic and Greek letters that render like Latin ones.
const LATIN_LOOKALIKES = new Set([..."авекмнорстухіјѕԁӏһԛԝүѵαβεηικνορτυχω"]);

type Check = { ok: true; url: string } | { ok: false; message: string };

function matchesHost(hostname: string, list: Iterable<string>) {
  for (const host of list) if (hostname === host || hostname.endsWith(`.${host}`)) return true;
  return false;
}

function ownHostnames() {
  const shared = env.NEXT_PUBLIC_SHORT_DOMAIN.toLowerCase().split(":")[0];
  return [shared, new URL(env.BETTER_AUTH_URL).hostname];
}

function scriptOf(char: string) {
  if (/\p{Script=Latin}/u.test(char)) return "latin";
  if (/\p{Script=Cyrillic}/u.test(char)) return "cyrillic";
  if (/\p{Script=Greek}/u.test(char)) return "greek";
  return "other";
}

function looksLikeAnotherDomain(asciiHostname: string) {
  return domainToUnicode(asciiHostname)
    .split(".")
    .some((label) => {
      const letters = [...label].filter((c) => /\p{L}/u.test(c));
      const scripts = new Set(letters.map(scriptOf));
      const mixed = (["latin", "cyrillic", "greek"] as const).filter((x) => scripts.has(x)).length > 1;
      const allLookalikes = letters.length > 0 && letters.every((c) => LATIN_LOOKALIKES.has(c));
      return mixed || allLookalikes;
    });
}

// Structural rules that always run and always block (spec: URL safety).
export function checkDestinationShape(raw: string): Check {
  const input = raw.trim();
  if (input.length > DESTINATION_MAX_LENGTH) {
    return { ok: false, message: `That URL is too long (max ${DESTINATION_MAX_LENGTH} characters).` };
  }
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    return { ok: false, message: "Enter a full URL, starting with https://." };
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    return { ok: false, message: "Only http and https URLs can be shortened." };
  }
  if (url.username || url.password) {
    return { ok: false, message: "URLs with a username or password in them aren't allowed." };
  }
  const host = url.hostname;
  const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith("[");
  if (isIp || !host.includes(".") || matchesHost(host, NON_PUBLIC_SUFFIXES)) {
    return { ok: false, message: "Use a public website address, not an IP address or local network host." };
  }
  if (matchesHost(host, ownHostnames())) {
    return { ok: false, message: "That URL points back to Ruka." };
  }
  if (looksLikeAnotherDomain(host)) {
    return { ok: false, message: "That domain uses characters that make it look like a different site." };
  }
  if (matchesHost(host, SHORTENERS)) {
    return { ok: false, message: "Links to other URL shorteners aren't allowed, so every Destination stays visible." };
  }
  return { ok: true, url: url.toString() };
}

export type ThreatVerdict = "safe" | "warn" | "block" | "unknown";
export type ThreatChecker = { check(url: string): Promise<ThreatVerdict> };

// Local blocklist; Google Web Risk plugs in here in the services phase.
const LOCAL_BLOCKLIST = ["testsafebrowsing.appspot.com"];
const localChecker: ThreatChecker = {
  async check(url) {
    return matchesHost(new URL(url).hostname, LOCAL_BLOCKLIST) ? "block" : "safe";
  },
};

let activeChecker: ThreatChecker = localChecker;

// Swap the checker (tests, or the Web Risk integration); null restores the local blocklist.
export function useThreatChecker(checker: ThreatChecker | null) {
  activeChecker = checker ?? localChecker;
}

// Never throws: an unavailable checker means "unknown", and the Link is rechecked later.
export async function checkThreat(url: string): Promise<ThreatVerdict> {
  try {
    return await activeChecker.check(url);
  } catch (error) {
    console.error("Threat check failed; failing open", error);
    return "unknown";
  }
}
