import { siteName } from "@/lib/links/link-stats";

const MAX = 60;

/** The button text a new Link block starts with: the link's title, else the site's name or address. */
export function defaultLinkLabel(link: { destination: string; title?: string | null }) {
  const title = link.title?.trim();
  if (title) return title.length > MAX ? `${title.slice(0, MAX - 1).trimEnd()}…` : title;
  let url: URL;
  try {
    url = new URL(link.destination);
  } catch {
    return link.destination.slice(0, MAX);
  }
  const host = url.hostname.replace(/^www\./, "");
  return siteName(host) ?? host;
}

/** True when what was typed looks like a web address to shorten rather than a search. */
export function looksLikeUrl(text: string) {
  const t = text.trim();
  if (/\s/.test(t) || t.length < 4) return false;
  if (/^https?:\/\//i.test(t)) return true;
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(t);
}
