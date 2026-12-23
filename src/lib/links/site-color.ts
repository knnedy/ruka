// Site-icon tiles: the same destination host always gets the same colour and initial.
export const siteTilePalette = [
  "#c2410c", // orange
  "#15803d", // green
  "#1d4ed8", // blue
  "#b91c1c", // red
  "#7e22ce", // purple
  "#0f766e", // teal
  "#a16207", // amber
  "#be185d", // pink
  "#334155", // slate
  "#4d7c0f", // olive
] as const;

export function siteHost(url: string): string {
  try {
    return new URL(url.includes("://") ? url : `https://${url}`).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function siteTile(url: string): { color: string; initial: string } {
  const host = siteHost(url);
  const name = host.split(".").find((p) => p.length > 0) ?? "";
  return {
    color: siteTilePalette[hash(host) % siteTilePalette.length],
    initial: (name[0] ?? "?").toUpperCase(),
  };
}
