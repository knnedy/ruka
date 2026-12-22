"use client";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { QrCode } from "@/components/ruka/qr-code";
import { siteHost } from "@/lib/links/site-color";
import { downloadPng, downloadSvg } from "@/lib/qr/export";
import { qrSvg } from "@/lib/qr/svg";
import type { QrStyle } from "@/lib/qr/style";
import { qrTarget } from "@/lib/qr/target";
import { useQrImage } from "./use-qr-image";

export type GalleryCode = {
  id: string; slug: string; host: string; destination: string; title: string | null; style: QrStyle; logoUrl: string | null;
  scans: number; change: number | null; trend: number[]; lastScan: string | null; href: string;
};

export const shortUrl = (host: string, slug: string) => `${host.startsWith("localhost") ? "http" : "https"}://${host}/${slug}`;
const fmt = (n: number) => n.toLocaleString("en-GB");
const strip = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "");

export function imageFor(code: { destination: string; style: QrStyle; logoUrl: string | null }) {
  const host = siteHost(code.destination);
  return code.style.middle === "logo" ? code.logoUrl : code.style.middle === "site" && host ? `/api/favicon?host=${encodeURIComponent(host)}` : null;
}

function Trend({ values, up }: { values: number[]; up: boolean }) {
  const max = Math.max(1, ...values);
  const pts = values.map((v, i) => `${(i / Math.max(1, values.length - 1)) * 68 + 1},${22 - (v / max) * 19}`).join(" ");
  return <svg viewBox="0 0 70 24" className="ml-auto h-6 w-[70px] max-sm:hidden" aria-hidden><polyline points={pts} fill="none" stroke={up ? "var(--ink-2)" : "var(--muted)"} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" /></svg>;
}

/** The Workspace's QR codes as printed cards; each opens the designer. */
export function QrGallery({ codes }: { codes: GalleryCode[] }) {
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  const shown = codes.filter((c) => !query || c.slug.includes(query) || c.destination.toLowerCase().includes(query) || c.style.caption.toLowerCase().includes(query) || c.title?.toLowerCase().includes(query));

  return (
    <>
      <label className="flex h-[34px] w-full max-w-[300px] items-center gap-2 rounded-[10px] bg-sunken px-2.5 text-[13px] shadow-[inset_0_0_0_1px_var(--line)] focus-within:shadow-[inset_0_0_0_1px_var(--ring)] max-sm:max-w-none">
        <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <span className="sr-only">Search QR codes</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search codes" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground" />
      </label>
      {shown.length === 0 ? (
        <p className="mt-4 rounded-[14px] bg-sunken px-4 py-8 text-center text-[13px] text-muted-foreground shadow-[inset_0_0_0_1px_var(--line)]">No codes match “{q.trim()}”.</p>
      ) : (
        <ul className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(228px,1fr))] sm:gap-3.5">
          {shown.map((c) => <Card key={c.id} c={c} url={shortUrl(c.host, c.slug)} />)}
        </ul>
      )}
    </>
  );
}

function Card({ c, url }: { c: GalleryCode; url: string }) {
  const image = useQrImage(imageFor(c));
  const svg = () => qrSvg(qrTarget(url), c.style, { image, framed: true, label: `QR code for ${c.slug}` });
  return (
    <li className="group relative overflow-hidden rounded-[14px] bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.04),0_0_0_1px_var(--line)] transition-shadow hover:shadow-[0_0_0_1px_var(--line-2),0_8px_24px_-14px_rgb(0_0_0/0.25)] has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring">
      <Link href={c.href} scroll={false} className="absolute inset-0 z-0 focus-visible:outline-none" aria-label={`Design the QR code for ${c.host}/${c.slug}`} />
      <div className="pointer-events-none relative grid place-items-center border-b border-line bg-sunken p-3 sm:p-[18px]">
        <QrCode value={qrTarget(url)} style={c.style} image={image} framed label={`QR code for ${c.slug}`} className="w-full max-w-[132px] drop-shadow-[0_1px_1px_rgb(0_0_0/0.06)]" />
        <div className="pointer-events-auto absolute top-2.5 right-2.5 z-10 flex gap-1 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 max-sm:hidden">
          {(["PNG", "SVG"] as const).map((kind) => (
            <button key={kind} type="button" onClick={() => (kind === "PNG" ? downloadPng(svg(), `ruka-${c.slug}`) : downloadSvg(svg(), `ruka-${c.slug}`)).catch(() => toast("Couldn't make the file. Try again."))}
              className="h-[26px] rounded-[7px] bg-surface px-2 text-[11.5px] font-semibold shadow-[0_0_0_1px_var(--line-2)] hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none" aria-label={`Download ${kind} of ${c.slug}`}>
              {kind}
            </button>
          ))}
        </div>
      </div>
      <div className="pointer-events-none relative px-3 pt-2.5 pb-3 sm:px-3.5 sm:pt-3 sm:pb-3.5">
        <b className="block truncate font-semibold"><span className="font-medium text-muted-foreground max-sm:hidden">{c.host}</span>/{c.slug}</b>
        <small className="block truncate text-[12px] text-muted-foreground">{c.title ?? strip(c.destination)}</small>
        <div className="mt-2.5 flex items-end gap-2.5">
          <div><b className="block text-[20px] leading-none font-bold tracking-[-0.02em]">{fmt(c.scans)}</b><span className="mt-1 block text-[11.5px] text-muted-foreground">{c.scans === 1 ? "scan" : "scans"}</span></div>
          <span className={cn("mb-[1px] text-[12px] font-semibold", c.change === null ? "font-normal text-muted-foreground max-sm:hidden" : c.change >= 0 ? "text-ok" : "text-danger")}>
            {c.change === null ? (c.scans ? "New" : "No scans yet") : `${c.change >= 0 ? "+" : ""}${c.change}%`}
          </span>
          {c.scans > 0 && <Trend values={c.trend} up={c.change === null || c.change >= 0} />}
        </div>
        <p className="mt-2.5 flex items-center gap-1.5 border-t border-line pt-2.5 text-[12px] text-muted-foreground max-sm:hidden">
          <i className={cn("size-1.5 rounded-full", c.lastScan ? "bg-brand shadow-[0_0_0_3px_var(--brand-soft)]" : "bg-line-2")} aria-hidden />
          {c.lastScan ? `Last scan ${c.lastScan}` : "Print it or share it to get the first scan"}
        </p>
      </div>
    </li>
  );
}
