"use client";

import { useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { QrCode } from "@/components/ruka/qr-code";

function save(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function toPng(svg: SVGSVGElement, size = 1024): Promise<Blob> {
  const data = new XMLSerializer().serializeToString(svg);
  const img = new Image();
  return new Promise((resolve, reject) => {
    img.onload = () => {
      const canvas = Object.assign(document.createElement("canvas"), { width: size, height: size });
      canvas.getContext("2d")?.drawImage(img, 0, 0, size, size);
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("no png"))), "image/png");
    };
    img.onerror = reject;
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(data)}`;
  });
}

/** The Link's QR code with its scans, ready to download. */
export function QrCard({ target, slug, scans, share, rangeLabel }: { target: string; slug: string; scans: number; share: number; rangeLabel: string }) {
  const box = useRef<HTMLDivElement>(null);
  const svg = () => box.current?.querySelector("svg") ?? null;
  const name = `ruka-${slug}`;
  return (
    <section id="qr" className="scroll-mt-4 rounded-[14px] bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.04),0_0_0_1px_var(--line)]">
      <div className="flex items-center gap-2 px-4 pt-3.5">
        <h2 className="text-[14px] font-bold">QR code</h2>
        <span className="ml-auto text-[12.5px] text-muted-foreground">Scans count on their own</span>
      </div>
      <div className="flex items-center gap-3.5 px-4 pt-3.5">
        <div ref={box} className="size-[116px] shrink-0 rounded-xl bg-white p-1.5 shadow-[inset_0_0_0_1px_var(--line-2)]">
          <QrCode value={target} label={`QR code for ${slug}`} className="size-full" />
        </div>
        <div>
          <b className="block text-[24px] leading-[1.1] font-bold tracking-[-0.03em]">{scans.toLocaleString("en-GB")}</b>
          <small className="block text-[12.5px] text-muted-foreground">{scans === 1 ? "scan" : "scans"} in {rangeLabel}</small>
          <div className="mt-2.5 h-1.5 w-[150px] max-w-full overflow-hidden rounded-full bg-sunken"><i className="block h-full rounded-full bg-brand" style={{ width: `${share}%` }} /></div>
          <small className="mt-1.5 block text-[12.5px] text-muted-foreground">{share}% of this link&apos;s clicks</small>
        </div>
      </div>
      <div className="flex gap-2 p-4">
        <Button variant="outline" size="sm" className="flex-1" onClick={async () => {
          const el = svg();
          if (el) save(await toPng(el), `${name}.png`);
        }}>PNG</Button>
        <Button variant="outline" size="sm" className="flex-1" onClick={() => {
          const el = svg();
          if (el) save(new Blob([new XMLSerializer().serializeToString(el)], { type: "image/svg+xml" }), `${name}.svg`);
        }}>SVG</Button>
        <Button variant="outline" size="sm" className="flex-1" onClick={async () => {
          const el = svg();
          if (!el) return;
          try {
            await navigator.clipboard.write([new ClipboardItem({ "image/png": toPng(el) })]);
            toast("QR code copied");
          } catch {
            toast("This browser can't copy images. Download the PNG instead.");
          }
        }}>Copy</Button>
      </div>
    </section>
  );
}
