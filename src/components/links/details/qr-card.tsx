"use client";

import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { QrCode } from "@/components/ruka/qr-code";
import { useQrImage } from "@/components/qr/use-qr-image";
import { copyPng, downloadPng, downloadSvg } from "@/lib/qr/export";
import { qrSvg } from "@/lib/qr/svg";
import type { QrStyle } from "@/lib/qr/style";

/** The Link's QR code in its saved design, with its scans, ready to download. */
export function QrCard({ target, slug, scans, share, rangeLabel, style, image, designHref }: {
  target: string; slug: string; scans: number; share: number; rangeLabel: string; style: QrStyle; image: string | null; designHref: string;
}) {
  const loaded = useQrImage(image);
  const svg = () => qrSvg(target, style, { image: loaded, framed: true, label: `QR code for ${slug}` });
  const name = `ruka-${slug}`;
  return (
    <section id="qr" className="scroll-mt-4 rounded-[14px] bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.04),0_0_0_1px_var(--line)]">
      <div className="flex items-center gap-2 px-4 pt-3.5">
        <h2 className="text-[14px] font-bold">QR code</h2>
        <Link href={designHref} className="ml-auto text-[12.5px] font-semibold text-muted-foreground underline decoration-line-2 underline-offset-[3px] hover:text-ink">Change the design</Link>
      </div>
      <div className="flex items-center gap-3.5 px-4 pt-3.5">
        <div className="grid w-[116px] shrink-0 place-items-center rounded-xl bg-sunken p-2">
          <QrCode value={target} style={style} image={loaded} framed label={`QR code for ${slug}`} className="w-full" />
        </div>
        <div>
          <b className="block text-[24px] leading-[1.1] font-bold tracking-[-0.03em]">{scans.toLocaleString("en-GB")}</b>
          <small className="block text-[12.5px] text-muted-foreground">{scans === 1 ? "scan" : "scans"} in {rangeLabel}</small>
          <div className="mt-2.5 h-1.5 w-[150px] max-w-full overflow-hidden rounded-full bg-sunken"><i className="block h-full rounded-full bg-brand" style={{ width: `${share}%` }} /></div>
          <small className="mt-1.5 block text-[12.5px] text-muted-foreground">{share}% of this link&apos;s clicks</small>
        </div>
      </div>
      <div className="flex gap-2 p-4">
        <Button variant="outline" size="sm" className="flex-1" onClick={() => downloadPng(svg(), name).catch(() => toast("Couldn't make the PNG. Try the SVG."))}>PNG</Button>
        <Button variant="outline" size="sm" className="flex-1" onClick={() => downloadSvg(svg(), name)}>SVG</Button>
        <Button variant="outline" size="sm" className="flex-1" onClick={async () => toast((await copyPng(svg())) ? "QR code copied" : "This browser can't copy images. Download the PNG instead.")}>Copy</Button>
      </div>
    </section>
  );
}
