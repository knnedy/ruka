import type { Metadata } from "next";
import Link from "next/link";
import { cn } from "cn";
import { PageHeader } from "@/components/app/app-shell";
import { ago } from "@/components/links/details/stats-parts";
import { NewQr } from "@/components/qr/new-qr";
import { QrDesigner } from "@/components/qr/qr-designer";
import { QrGallery, type GalleryCode } from "@/components/qr/qr-gallery";
import { StaticQr } from "@/components/qr/static-qr";
import { env } from "@/lib/env";
import { RANGE_LABEL } from "@/lib/links/link-stats";
import { requireMember } from "@/server/auth/session";
import { AppError } from "@/server/errors";
import { listLinkOptions } from "@/server/services/link-list";
import { getQrCode, listQrCodes, QR_RANGES, type QrRange } from "@/server/services/qr";

export const metadata: Metadata = { title: "QR codes · Ruka" };

const fmt = (n: number) => n.toLocaleString("en-GB");

export default async function QrCodesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const { actor } = await requireMember();
  const range: QrRange = QR_RANGES.find((r) => r === sp.range) ?? "30d";
  const codeId = typeof sp.code === "string" && /^[0-9a-f-]{36}$/i.test(sp.code) ? sp.code : null;
  const [list, links, open] = await Promise.all([
    listQrCodes(actor, range),
    listLinkOptions(actor),
    codeId ? getQrCode(actor, codeId).catch((e: unknown) => { if (e instanceof AppError && e.code === "not_found") return null; throw e; }) : null,
  ]);
  const host = env.NEXT_PUBLIC_SHORT_DOMAIN;
  const rangeQuery = range === "30d" ? "" : `range=${range}&`;
  const base = `/qr${range === "30d" ? "" : `?range=${range}`}`;
  const { totals, codes } = list;
  const c = totals.previous ? Math.round(((totals.scans - totals.previous) / totals.previous) * 100) : null;
  const top = codes[0]?.scans ? codes[0] : null;
  const gallery: GalleryCode[] = codes.map((code) => ({
    id: code.id, slug: code.slug, destination: code.destination, title: code.title, style: code.style, logoUrl: code.logoUrl,
    scans: code.scans, change: code.change, trend: code.trend,
    lastScan: code.lastScanAt ? ago(code.lastScanAt.toISOString()).replace(/^now$/, "just now").replace(/(\d+ (?:min|h|d))$/, "$1 ago") : null,
    href: `/qr?${rangeQuery}code=${code.id}`,
  }));
  const options = links.map((l) => ({ id: l.id, slug: l.slug, destination: l.destination, title: l.title, active: l.active }));
  const url = (slug: string) => `${host.startsWith("localhost") ? "http" : "https"}://${host}/${slug}`;

  return (
    <>
      <PageHeader
        title="QR codes"
        actions={<NewQr links={options} codeIds={codes.map((x) => x.id)} rangeQuery={rangeQuery} />}
        recap={codes.length === 0 ? "Every short link can be a QR code you style, print and track." : (
          <span className="text-[14px] text-ink-2">
            <b>{fmt(totals.scans)} {totals.scans === 1 ? "scan" : "scans"} in the last {RANGE_LABEL[range]}</b>
            {c !== null && c !== 0 && <>, <span className={cn("font-semibold", c > 0 ? "text-ok" : "text-danger")}>{c > 0 ? "up" : "down"} {Math.abs(c)}%</span></>}
            {top ? <>. <b>{host}/{top.slug}</b> brought the most.</> : ". Print one or share it to get the first scan."}
          </span>
        )}
      />
      <div className="px-4 pb-8 md:px-6">
        {codes.length === 0 ? (
          <section className="mt-4 grid place-items-center rounded-[16px] bg-sunken px-6 py-12 text-center shadow-[inset_0_0_0_1px_var(--line)]">
            <h2 className="text-[17px] font-bold tracking-[-0.02em]">Make your first QR code</h2>
            <p className="mt-1.5 max-w-[420px] text-[13.5px] text-muted-foreground">Pick one of your links, give it your colours and a few words, then print it. You can change where it goes later without reprinting, and every scan is counted.</p>
            <div className="mt-4"><NewQr links={options} codeIds={[]} rangeQuery={rangeQuery} label="Make a QR code" /></div>
          </section>
        ) : (
          <>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <nav className="flex gap-0.5 rounded-[10px] bg-sunken p-[3px] shadow-[inset_0_0_0_1px_var(--line)] sm:order-2" aria-label="Range">
                {QR_RANGES.map((r) => (
                  <Link key={r} href={r === "30d" ? "/qr" : `/qr?range=${r}`} scroll={false} aria-current={r === range ? "page" : undefined}
                    className={cn("rounded-[7px] px-2.5 py-1 text-[12.5px] font-semibold whitespace-nowrap focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", r === range ? "bg-surface text-ink shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_1px_var(--line)]" : "text-muted-foreground hover:text-ink")}>
                    {RANGE_LABEL[r]}
                  </Link>
                ))}
              </nav>
              <span className="ml-auto text-[12.5px] text-muted-foreground sm:order-3">Most scanned first</span>
            </div>
            <div className="mt-3"><QrGallery codes={gallery} host={host} /></div>
          </>
        )}
        <section className="mt-5 flex items-center gap-4 rounded-[14px] bg-sunken px-[18px] py-4 shadow-[inset_0_0_0_1px_var(--line)] max-sm:flex-wrap">
          <div className="min-w-0 flex-1">
            <b className="block font-semibold">Need a code that never depends on Ruka?</b>
            <p className="mt-0.5 max-w-[640px] text-[13px] text-muted-foreground">A static QR code holds the address itself, so it works forever, even without Ruka. You can&apos;t change where it goes later, and its scans aren&apos;t counted.</p>
          </div>
          <StaticQr />
        </section>
      </div>
      {open && <QrDesigner key={open.id} code={open} url={url(open.slug)} closeHref={base} />}
    </>
  );
}
