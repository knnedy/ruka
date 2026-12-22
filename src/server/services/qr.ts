import "server-only";
import { change, statsWindow, type StatsRangeKey } from "@/lib/links/link-stats";
import { trendOf } from "@/lib/links/workspace-stats";
import { qrStyleSchema, readQrStyle } from "@/lib/qr/style";
import type { Actor } from "@/server/auth/session";
import { clickScope, clickSeriesByLink, clickTotals } from "@/server/data/link-stats";
import { lastScans, qrCodeLinks, setQrStyle } from "@/server/data/qr";
import { AppError } from "@/server/errors";
import { hostnameOf } from "@/server/data/domains";
import { requireRole } from "./access";
import { getLink } from "./links";
import { getUploadUrl } from "./uploads";

export const QR_RANGES = ["7d", "30d", "90d"] as const satisfies StatsRangeKey[];
export type QrRange = (typeof QR_RANGES)[number];

/** Every QR code in use in the Workspace, with its look and scans for the range. */
export async function listQrCodes(actor: Actor, range: QrRange, now = new Date()) {
  await requireRole(actor, "viewer");
  const win = statsWindow(range, now);
  const target = { workspaceId: actor.workspaceId };
  const scans = clickScope(target, win.from, win.to, { source: "qr" });
  const prevScans = clickScope(target, win.prevFrom, win.from, { source: "qr" });
  const rows = await qrCodeLinks(actor.workspaceId);
  const ids = rows.map((r) => r.id);
  const [totals, previous, cur, prev, last] = await Promise.all([
    clickTotals(scans), clickTotals(prevScans), clickSeriesByLink(scans, ids, win.unit), clickSeriesByLink(prevScans, ids, win.unit), lastScans(ids),
  ]);
  const lastBy = new Map(last.map((l) => [l.linkId, new Date(l.at)]));

  const codes = await Promise.all(rows.map(async (r) => {
    const style = readQrStyle(r.qrStyle);
    const mine = cur.filter((t) => t.linkId === r.id);
    const count = mine.reduce((s, t) => s + t.clicks, 0);
    const before = prev.filter((t) => t.linkId === r.id).reduce((s, t) => s + t.clicks, 0);
    return {
      id: r.id,
      slug: r.slug,
      host: r.host,
      destination: r.destination,
      title: r.title ?? r.previewTitle,
      style,
      logoUrl: style.middle === "logo" && style.logoUploadId ? await getUploadUrl(actor.workspaceId, style.logoUploadId) : null,
      scans: count,
      change: change(count, before),
      trend: trendOf(win, mine),
      lastScanAt: lastBy.get(r.id) ?? null,
      styled: r.qrStyle !== null,
    };
  }));
  codes.sort((a, b) => b.scans - a.scans || (b.lastScanAt?.getTime() ?? 0) - (a.lastScanAt?.getTime() ?? 0));
  return { range, totals: { scans: totals.clicks, previous: previous.clicks }, codes };
}

export type QrCodeView = Awaited<ReturnType<typeof listQrCodes>>["codes"][number];

/** One Link's QR code for the designer, styled or not yet. */
export async function getQrCode(actor: Actor, linkId: string) {
  const link = await getLink(actor, linkId);
  const style = readQrStyle(link.qrStyle);
  return {
    id: link.id,
    slug: link.slug,
    host: await hostnameOf(link.domainId),
    destination: link.destination,
    style,
    logoUrl: style.logoUploadId ? await getUploadUrl(actor.workspaceId, style.logoUploadId) : null,
  };
}

/** Saves a Link's QR look; a logo must be one of the Workspace's own uploads. */
export async function saveQrStyle(actor: Actor, linkId: string, input: unknown) {
  await requireRole(actor, "editor");
  const parsed = qrStyleSchema.safeParse(input);
  if (!parsed.success) {
    throw new AppError("invalid", parsed.error.issues[0]?.message ?? "That style isn't valid.", Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0] ?? "style"), [i.message]])));
  }
  const style = parsed.data;
  if (style.logoUploadId && !(await getUploadUrl(actor.workspaceId, style.logoUploadId))) {
    throw new AppError("invalid", "That logo isn't one of your uploads.", { logoUploadId: ["Upload the logo again."] });
  }
  if (!(await setQrStyle(actor.workspaceId, linkId, style))) throw new AppError("not_found", "That link doesn't exist.");
  return style;
}
