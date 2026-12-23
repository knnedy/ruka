"use client";

import { useState } from "react";
import { toast } from "sonner";
import { QrCode } from "@/components/ruka/qr-code";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { downloadPng, downloadSvg } from "@/lib/qr/export";
import { qrSvg } from "@/lib/qr/svg";
import { staticTarget } from "@/lib/qr/static";
import { DEFAULT_QR_STYLE } from "@/lib/qr/style";

const STATIC_STYLE = { ...DEFAULT_QR_STYLE, middle: "none" as const };

/** A Static QR code: the address itself, made in the browser and never stored. */
export function StaticQr() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const target = staticTarget(value);
  const svg = () => (target ? qrSvg(target, STATIC_STYLE, { framed: false }) : "");
  const name = () => `qr-${new URL(target ?? "https://code").hostname.replace(/^www\./, "")}`;
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)} className="shrink-0 max-sm:w-full">Make a static code</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>Static QR code</DialogTitle>
            <DialogDescription>It holds the address itself, so it works without Ruka. You can&apos;t change where it goes later, and scans aren&apos;t counted. Nothing is saved.</DialogDescription>
          </DialogHeader>
          <label className="flex h-10 items-center rounded-[10px] px-3 shadow-[inset_0_0_0_1px_var(--line-2)] focus-within:shadow-[inset_0_0_0_1px_var(--ring)]">
            <span className="sr-only">Web address</span>
            <input autoFocus value={value} onChange={(e) => setValue(e.target.value)} placeholder="example.com/menu" inputMode="url" className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-muted-foreground" />
          </label>
          <div className="grid place-items-center rounded-xl bg-sunken p-4">
            {target ? <QrCode value={target} style={STATIC_STYLE} className="w-[168px]" label={`Static QR code for ${target}`} />
              : <p className="py-14 text-center text-[13px] text-muted-foreground">{value.trim() ? "That doesn't look like a web address yet." : "Type a web address to see its code."}</p>}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" disabled={!target} onClick={() => downloadSvg(svg(), name())}>SVG</Button>
            <Button className="flex-1" disabled={!target} onClick={() => downloadPng(svg(), name()).catch(() => toast("Couldn't make the PNG. Try the SVG."))}>Download PNG</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
