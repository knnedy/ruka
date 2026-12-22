"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Check, Download, Globe, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { saveQrStyleAction } from "@/app/(app)/qr/actions";
import { QrCode } from "@/components/ruka/qr-code";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { siteHost } from "@/lib/links/site-color";
import { copyPng, downloadPng, downloadSvg, readBack } from "@/lib/qr/export";
import { qrSvg } from "@/lib/qr/svg";
import { colourCheck, QR_CAPTION_MAX, QR_PRESETS, type QrDots, type QrMiddle, type QrStyle } from "@/lib/qr/style";
import { qrTarget } from "@/lib/qr/target";
import { uploadImageFile } from "@/lib/upload-client";
import { useQrImage } from "./use-qr-image";

export type DesignerCode = { id: string; slug: string; destination: string; style: QrStyle; logoUrl: string | null };

const SUGGESTIONS = ["Scan me", "Scan for the menu", "Book a visit", "Get tickets", "Follow us"];
const strip = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "");
const HEX = /^#[0-9a-f]{6}$/i;
const option = "flex flex-col items-center gap-1.5 rounded-xl px-1.5 pt-2.5 pb-2 text-[12px] font-semibold text-ink-2 shadow-[0_0_0_1px_var(--line-2)] hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none aria-pressed:text-ink aria-pressed:shadow-[0_0_0_2px_var(--ink)]";

type Check = { state: "checking" } | { state: "ok"; message: string } | { state: "bad"; message: string };

/** The side panel where one QR code's look is changed; every change saves itself. */
export function QrDesigner({ code, url, closeHref }: { code: DesignerCode; url: string; closeHref: string }) {
  const router = useRouter();
  const [style, setStyle] = useState(code.style);
  const [logoUrl, setLogoUrl] = useState(code.logoUrl);
  const [fg, setFg] = useState(code.style.foreground);
  const [bg, setBg] = useState(code.style.background);
  const [saving, setSaving] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [check, setCheck] = useState<Check>({ state: "checking" });
  const [uploading, setUploading] = useState(false);
  const saved = useRef(JSON.stringify(code.style));
  const file = useRef<HTMLInputElement>(null);

  const target = qrTarget(url);
  const host = siteHost(code.destination);
  const image = useQrImage(style.middle === "logo" ? logoUrl : style.middle === "site" && host ? `/api/favicon?host=${encodeURIComponent(host)}` : null);
  const svg = qrSvg(target, style, { image, framed: true, label: `QR code for ${code.slug}` });
  const colours = colourCheck(style);
  const name = `ruka-${code.slug}`;

  // Save shortly after the last change, and read the code back the way a phone would.
  useEffect(() => {
    let live = true;
    const read = setTimeout(async () => {
      const text = await readBack(svg).catch(() => null);
      if (!live) return;
      if (!colours.ok) setCheck({ state: "bad", message: colours.message });
      else if (text !== target) setCheck({ state: "bad", message: "Phones may struggle to read this. Try rounded dots, nothing in the middle or stronger colours." });
      else setCheck({ state: "ok", message: `Scans well · ${colours.message.toLowerCase()}` });
    }, 250);
    const json = JSON.stringify(style);
    const save = json === saved.current ? null : setTimeout(async () => {
      setSaving("saving");
      const r = await saveQrStyleAction({ id: code.id, style });
      if (!live) return;
      if (r.ok) saved.current = json;
      setSaving(r.ok ? "saved" : "error");
      if (!r.ok) toast(r.error.message);
    }, 600);
    return () => { live = false; clearTimeout(read); if (save) clearTimeout(save); };
  }, [svg, style, code.id, target, colours.ok, colours.message]);

  const update = (patch: Partial<QrStyle>) => { setCheck({ state: "checking" }); setStyle((s) => ({ ...s, ...patch })); };
  const close = () => { router.replace(closeHref, { scroll: false }); router.refresh(); };

  const upload = async (f: File) => {
    setUploading(true);
    const r = await uploadImageFile(f, "qr_logo");
    setUploading(false);
    if (!r.ok) return toast(r.error);
    setLogoUrl(r.image.url);
    update({ middle: "logo", logoUploadId: r.image.id });
  };

  const middles: { key: QrMiddle; label: string; art: React.ReactNode }[] = [
    { key: "ruka", label: "Ruka", art: <QrMark /> },
    { key: "site", label: "Site icon", art: host ? <Tile src={`/api/favicon?host=${encodeURIComponent(host)}`} small /> : <QrMark /> },
    { key: "logo", label: logoUrl ? "Your logo" : "Upload logo", art: logoUrl ? <Tile src={logoUrl} /> : uploading ? <Loader2 className="size-5 animate-spin" /> : <Upload className="size-5" /> },
    { key: "none", label: "Nothing", art: <span className="size-6 rounded-md border-[1.5px] border-dashed border-line-2" /> },
  ];

  return (
    <Sheet open onOpenChange={(open) => !open && close()}>
      <SheetContent showCloseButton={false} className="inset-y-2! right-2! h-auto! w-[calc(100%-16px)]! gap-0 overflow-hidden rounded-[16px] border-0 p-0 shadow-[0_0_0_1px_var(--line-2),0_30px_80px_-20px_rgb(0_0_0/0.4)] sm:max-w-[780px]! max-sm:inset-x-0! max-sm:top-6! max-sm:bottom-0! max-sm:w-full! max-sm:rounded-b-none">
        <div className="flex items-start gap-3 border-b border-line px-[18px] py-3.5">
          <div className="min-w-0">
            <SheetTitle className="truncate text-[15px] font-bold">QR code for {url.replace(/^https?:\/\//, "")}</SheetTitle>
            <SheetDescription className="text-[12.5px] text-muted-foreground">
              {saving === "saving" ? "Saving…" : saving === "saved" ? "Saved. Download again to print the new look." : saving === "error" ? "Couldn't save the last change." : "Changes save as you go. Codes you've printed keep working."}
            </SheetDescription>
          </div>
          <button type="button" onClick={close} aria-label="Close" className="ml-auto grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-hover hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"><X className="size-4" /></button>
        </div>

        <div className="grid min-h-0 flex-1 overflow-y-auto sm:grid-cols-[300px_minmax(0,1fr)] sm:overflow-hidden">
          <div className="flex flex-col items-center gap-3.5 border-line bg-sunken px-5 py-5 max-sm:border-b sm:border-r">
            <QrCode value={target} style={style} image={image} framed label={`QR code for ${code.slug}`} className="w-[180px] drop-shadow-[0_14px_24px_rgb(0_0_0/0.16)] sm:w-[236px]" />
            <p aria-live="polite" className={cn("flex items-start gap-1.5 text-center text-[12.5px] font-semibold", check.state === "bad" ? "text-danger" : check.state === "ok" ? "text-ok" : "text-muted-foreground")}>
              {check.state === "checking" ? <><Loader2 className="mt-px size-3.5 shrink-0 animate-spin" aria-hidden />Checking it scans…</>
                : check.state === "ok" ? <><Check className="mt-px size-3.5 shrink-0" aria-hidden />{check.message}</>
                : <><AlertCircle className="mt-px size-3.5 shrink-0" aria-hidden />{check.message}</>}
            </p>
            <div className="w-full rounded-[11px] bg-surface px-3 py-2.5 text-[12.5px] leading-[1.45] text-muted-foreground shadow-[0_0_0_1px_var(--line)]">
              <b className="block truncate text-[13px] font-semibold text-ink">{strip(code.destination)}</b>
              Goes there now. <Link href={`/links/${code.id}?edit=1`} className="font-semibold text-ink underline decoration-line-2 underline-offset-[3px] hover:decoration-ink">Change where it goes</Link> any time without reprinting.
            </div>
          </div>

          <div className="px-5 pb-4 sm:overflow-y-auto">
            <section className="border-b border-line py-4">
              <h3 className="mb-2.5 flex items-baseline gap-2 text-[12.5px] font-semibold text-muted-foreground">Colours<span className="ml-auto font-normal text-muted-foreground/80 max-sm:hidden">Dark code on a light background scans best</span></h3>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Colour pairs">
                {QR_PRESETS.map(([f, b]) => (
                  <button key={f + b} type="button" aria-label={`Code ${f} on ${b}`} aria-pressed={style.foreground === f && style.background === b}
                    onClick={() => { setFg(f); setBg(b); update({ foreground: f, background: b }); }}
                    className="grid size-11 grid-cols-2 gap-[3px] rounded-xl bg-surface p-[5px] shadow-[0_0_0_1px_var(--line-2)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none aria-pressed:shadow-[0_0_0_2px_var(--ink)]">
                    {[f, b, b, f].map((c, i) => <i key={i} className="rounded-[4px] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1)]" style={{ background: c }} />)}
                  </button>
                ))}
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {([["Code", fg, setFg, "foreground"], ["Background", bg, setBg, "background"]] as const).map(([label, value, set, key]) => (
                  <label key={key} className="flex h-[38px] min-w-0 items-center gap-2 rounded-[10px] px-2.5 text-[13px] text-muted-foreground shadow-[inset_0_0_0_1px_var(--line-2)] focus-within:shadow-[inset_0_0_0_1px_var(--ring)]">
                    <i className="size-5 shrink-0 rounded-md shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)]" style={{ background: HEX.test(value) ? value : "transparent" }} />
                    <span className="max-[380px]:sr-only">{label}</span>
                    <input value={value} spellCheck={false} maxLength={7} aria-label={`${label} colour`}
                      onChange={(e) => { const v = e.target.value.trim(); set(v); if (HEX.test(v)) update({ [key]: v.toUpperCase() }); }}
                      className="min-w-0 flex-1 bg-transparent font-semibold text-ink uppercase outline-none" />
                  </label>
                ))}
              </div>
            </section>

            <section className="border-b border-line py-4">
              <h3 className="mb-2.5 text-[12.5px] font-semibold text-muted-foreground">Middle</h3>
              <div className="grid grid-cols-4 gap-2">
                {middles.map((m) => (
                  <button key={m.key} type="button" aria-pressed={style.middle === m.key} disabled={m.key === "logo" && uploading}
                    onClick={() => (m.key === "logo" && !logoUrl ? file.current?.click() : update({ middle: m.key }))} className={option}>
                    <span className="grid size-8 place-items-center">{m.art}</span>{m.label}
                  </button>
                ))}
              </div>
              {logoUrl && <button type="button" onClick={() => file.current?.click()} className="mt-2 text-[12.5px] font-semibold text-muted-foreground underline decoration-line-2 underline-offset-[3px] hover:text-ink">Upload a different logo</button>}
              <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" tabIndex={-1} aria-label="Upload your logo"
                onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) upload(f); }} />
            </section>

            <section className="border-b border-line py-4">
              <h3 className="mb-2.5 text-[12.5px] font-semibold text-muted-foreground">Dots</h3>
              <div className="grid grid-cols-3 gap-2">
                {([["round", "Rounded"], ["dot", "Dots"], ["square", "Square"]] as [QrDots, string][]).map(([k, l]) => (
                  <button key={k} type="button" aria-pressed={style.dots === k} onClick={() => update({ dots: k })} className={option}>
                    <QrCode value="ruka" style={{ ...style, foreground: "#17171A", background: "#FFFFFF", dots: k, middle: "none", caption: "" }} className="size-8 rounded-sm" label="" />{l}
                  </button>
                ))}
              </div>
            </section>

            <section className="py-4">
              <h3 className="mb-2.5 flex text-[12.5px] font-semibold text-muted-foreground">Words under the code<span className="ml-auto font-normal">Optional</span></h3>
              <label className="flex h-[38px] items-center gap-2 rounded-[10px] px-3 shadow-[inset_0_0_0_1px_var(--line-2)] focus-within:shadow-[inset_0_0_0_1px_var(--ring)]">
                <span className="sr-only">Words under the code</span>
                <input value={style.caption} maxLength={QR_CAPTION_MAX} placeholder="Scan me" onChange={(e) => update({ caption: e.target.value })} className="min-w-0 flex-1 bg-transparent text-[13.5px] outline-none placeholder:text-muted-foreground" />
                <small className="text-[12px] text-muted-foreground">{style.caption.length}/{QR_CAPTION_MAX}</small>
              </label>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => update({ caption: s })} className="h-[26px] rounded-full bg-sunken px-2.5 text-[12px] text-ink-2 shadow-[inset_0_0_0_1px_var(--line)] hover:text-ink">{s}</button>
                ))}
              </div>
            </section>
          </div>
        </div>

        <div className="flex items-center gap-2 border-t border-line px-[18px] py-3">
          <span className="mr-auto text-[12.5px] text-muted-foreground max-sm:hidden">The PNG is 2048 px wide, sharp enough for an A4 poster.</span>
          <Button variant="outline" className="max-sm:flex-1" onClick={async () => toast((await copyPng(svg)) ? "QR code copied" : "This browser can't copy images. Download the PNG instead.")}>Copy</Button>
          <Button variant="outline" className="max-sm:flex-1" onClick={() => downloadSvg(svg, name)}>SVG</Button>
          <Button className="max-sm:flex-[1.6]" onClick={() => downloadPng(svg, name).catch(() => toast("Couldn't make the PNG. Try the SVG."))}><Download className="size-4" aria-hidden />Download PNG</Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

// Pictures come from Ruka's own icon cache and uploads, so next/image adds nothing here.
function Tile({ src, small = false }: { src: string; small?: boolean }) {
  const loaded = useQrImage(src);
  if (!loaded) return <span className="grid size-7 place-items-center rounded-lg bg-sunken text-muted-foreground shadow-[inset_0_0_0_1px_var(--line)]"><Globe className="size-4" /></span>;
  return (
    <span className="grid size-7 place-items-center overflow-hidden rounded-lg bg-white shadow-[inset_0_0_0_1px_var(--line)]">
      {/* eslint-disable-next-line @next/next/no-img-element -- see above */}
      <img src={loaded} alt="" className={small ? "size-4" : "size-6 object-contain"} />
    </span>
  );
}

function QrMark() {
  return (
    <svg viewBox="0 0 30 30" width="28" height="28" aria-hidden>
      <rect width="30" height="30" rx="9" fill="#f2542d" /><circle cx="8" cy="20" r="2.6" fill="#fff" />
      <path d="M8 20C10 9 20 7 23.5 18" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <path d="M19.6 17.2 23.8 19.2l1.4-4.4" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
