import type { LinkSource } from "@/server/services/link-list";

export type SummaryInput = {
  week: number;
  change: number | null;
  topLink: { slug: string; host: string; source: LinkSource } | null;
};

const CATEGORY: Record<string, string> = {
  ai: "AI assistants",
  email: "email",
  search: "search engines",
  social: "social media",
  direct: "people opening it directly",
  other: "other websites",
};

/** The Links page's one-line summary, as plain-text pieces with the key facts marked bold. */
export function summaryParts(s: SummaryInput): { text: string; bold?: boolean }[] {
  if (s.week === 0) return [{ text: "No clicks in the last 7 days yet. Share a link and they'll show up here." }];
  const parts: { text: string; bold?: boolean }[] = [
    { text: `${s.week.toLocaleString("en-US")} ${s.week === 1 ? "click" : "clicks"}`, bold: true },
    { text: " in the last 7 days" },
  ];
  if (s.change !== null && s.change !== 0) parts.push({ text: `, ${s.change > 0 ? "up" : "down"} ${Math.abs(s.change)}%` });
  parts.push({ text: "." });
  if (s.topLink) {
    parts.push({ text: " " }, { text: `${s.topLink.host}/${s.topLink.slug}`, bold: true }, { text: " brought most of them" });
    const src = s.topLink.source;
    if (src?.kind === "qr") parts.push({ text: ", from QR scans" });
    else if (src?.kind === "host") parts.push({ text: `, from ${src.host.replace(/^www\./, "")}` });
    else if (src?.kind === "category" && CATEGORY[src.category]) parts.push({ text: `, from ${CATEGORY[src.category]}` });
    parts.push({ text: "." });
  }
  return parts;
}
