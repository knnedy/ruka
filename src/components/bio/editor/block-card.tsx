"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, ChevronDown, EyeOff, GripVertical, Loader2, Plus, Trash2 } from "lucide-react";
import { cn } from "cn";
import { shortenLink } from "@/app/(app)/links/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { socialPlatforms, type Block } from "@/lib/pages/document";
import { embedUrl } from "@/lib/pages/embeds";
import type { EditorLink } from "./editor";
import { ImagePicker } from "./image-picker";

const NAMES: Record<Block["type"], string> = { link: "Link", heading: "Heading", text: "Text", social: "Social icons", embed: "Video or music", image: "Image" };
const PLATFORM: Record<string, string> = { instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", x: "X", threads: "Threads", bluesky: "Bluesky", facebook: "Facebook", linkedin: "LinkedIn", github: "GitHub", twitch: "Twitch", discord: "Discord", spotify: "Spotify", email: "Email", website: "Website" };

function summary(b: Block, links: EditorLink[]) {
  switch (b.type) {
    case "link": return b.label || links.find((l) => l.id === b.linkId)?.slug || "Choose a link";
    case "heading":
    case "text": return b.text;
    case "social": return b.items.map((i) => PLATFORM[i.platform]).join(", ");
    case "embed": return b.url || "Paste a link";
    case "image": return b.alt || (b.uploadId ? "Image" : "Upload an image");
  }
}

const toLocal = (iso: string | null) => (iso ? new Date(new Date(iso).getTime() - new Date(iso).getTimezoneOffset() * 60_000).toISOString().slice(0, 16) : "");
const fromLocal = (v: string) => (v ? new Date(v).toISOString() : null);

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[12.5px] font-semibold">{label}</label>
      {children}
    </div>
  );
}

function LinkSelect({ id, value, onChange, links, setLinks, allowNone = false }: { id: string; value: string | null; onChange: (id: string | null, slug?: string) => void; links: EditorLink[]; setLinks: React.Dispatch<React.SetStateAction<EditorLink[]>>; allowNone?: boolean }) {
  const [adding, setAdding] = useState(links.length === 0);
  const [dest, setDest] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (adding) {
    return (
      <div className="flex flex-col gap-1.5">
        <div className="flex gap-1.5">
          <Input id={id} value={dest} onChange={(e) => setDest(e.target.value)} placeholder="Paste a long link" inputMode="url" aria-describedby={`${id}-err`} />
          <Button
            type="button"
            size="sm"
            className="h-10"
            disabled={pending}
            onClick={() => start(async () => {
              setError(null);
              const r = await shortenLink({ destination: dest });
              if (!r.ok) return setError(r.error.fields?.destination?.[0] ?? r.error.message);
              setLinks((ls) => [{ id: r.data.id, slug: r.data.slug, destination: dest, active: true }, ...ls]);
              onChange(r.data.id, r.data.slug);
              setAdding(false);
              setDest("");
            })}
          >
            {pending && <Loader2 className="animate-spin" aria-hidden />}Shorten
          </Button>
        </div>
        <p id={`${id}-err`} aria-live="polite" className="text-[12.5px] text-danger empty:hidden">{error}</p>
        {links.length > 0 && <button type="button" onClick={() => setAdding(false)} className="self-start text-[12.5px] font-semibold text-muted-foreground underline underline-offset-2">Pick an existing link instead</button>}
      </div>
    );
  }
  return (
    <div className="flex gap-1.5">
      <select id={id} value={value ?? ""} onChange={(e) => onChange(e.target.value || null, links.find((l) => l.id === e.target.value)?.slug)} className="h-10 min-w-0 flex-1 rounded-md border border-input bg-surface px-2.5 text-sm">
        {allowNone && <option value="">No link</option>}
        {!allowNone && !value && <option value="">Choose a link</option>}
        {links.map((l) => <option key={l.id} value={l.id}>{l.slug} · {l.destination.replace(/^https?:\/\/(www\.)?/, "").slice(0, 40)}{l.active ? "" : " (not working)"}</option>)}
      </select>
      <Button type="button" size="icon" variant="outline" onClick={() => setAdding(true)} aria-label="Shorten a new link"><Plus /></Button>
    </div>
  );
}

export function BlockCard({ block: b, index, count, onChange, onPatch, onMove, links, setLinks, images, setImages }: {
  block: Block;
  index: number;
  count: number;
  onChange: (next: Block | null) => void;
  // Applies a change to the latest version of this Block (safe after an await).
  onPatch: (fn: (b: Block) => Block) => void;
  onMove: (to: number) => void;
  links: EditorLink[];
  setLinks: React.Dispatch<React.SetStateAction<EditorLink[]>>;
  images: Record<string, string>;
  setImages: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  host: string;
}) {
  const [open, setOpen] = useState(false);
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({ id: b.id });
  const set = (patch: Partial<Block>) => onChange({ ...b, ...patch } as Block);
  const fid = (name: string) => `block-${b.id}-${name}`;
  const scheduled = Boolean(b.showFrom || b.hideAfter);

  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={cn("rounded-xl border bg-surface", isDragging && "relative z-10 shadow-lg", b.hidden && "opacity-60")}>
      <div className="flex items-center gap-1 p-1.5 pl-1">
        <button type="button" {...attributes} {...listeners} aria-label={`Reorder ${NAMES[b.type]} block ${index + 1}. Press space, then use the arrow keys`} className="grid h-8 w-6 cursor-grab place-items-center rounded-md text-muted-foreground hover:bg-sunken active:cursor-grabbing">
          <GripVertical className="size-4" aria-hidden />
        </button>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex min-w-0 flex-1 items-center gap-2 rounded-md px-1 py-1 text-left">
          <span className="text-[11.5px] font-semibold text-muted-foreground">{NAMES[b.type]}</span>
          <span className="truncate text-sm font-semibold">{summary(b, links)}</span>
          {b.hidden && <EyeOff className="size-3.5 shrink-0 text-muted-foreground" aria-label="Hidden" />}
          <ChevronDown className={cn("ml-auto size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} aria-hidden />
        </button>
        <Button type="button" size="icon-xs" variant="ghost" disabled={index === 0} onClick={() => onMove(index - 1)} aria-label="Move up"><ArrowUp /></Button>
        <Button type="button" size="icon-xs" variant="ghost" disabled={index === count - 1} onClick={() => onMove(index + 1)} aria-label="Move down"><ArrowDown /></Button>
      </div>

      {open && (
        <div className="flex flex-col gap-3 border-t p-3">
          {b.type === "link" && (
            <>
              <Field label="Short link" id={fid("link")}>
                <LinkSelect id={fid("link")} value={b.linkId || null} links={links} setLinks={setLinks} onChange={(id, slug) => onPatch((cur) => (cur.type === "link" ? { ...cur, linkId: id ?? "", label: cur.label || slug || "" } : cur))} />
              </Field>
              <Field label="Button text" id={fid("label")}><Input id={fid("label")} value={b.label} maxLength={120} onChange={(e) => set({ label: e.target.value } as Partial<Block>)} /></Field>
              <ImagePicker label="Thumbnail (optional)" purpose="block_image" value={b.thumbnailUploadId} images={images} setImages={setImages} onChange={(id) => onPatch((cur) => (cur.type === "link" ? { ...cur, thumbnailUploadId: id } : cur))} />
            </>
          )}
          {(b.type === "heading" || b.type === "text") && (
            <Field label={b.type === "heading" ? "Heading" : "Text"} id={fid("text")}>
              {b.type === "heading" ? (
                <Input id={fid("text")} value={b.text} maxLength={120} onChange={(e) => set({ text: e.target.value } as Partial<Block>)} />
              ) : (
                <Textarea id={fid("text")} value={b.text} maxLength={1000} rows={4} onChange={(e) => set({ text: e.target.value } as Partial<Block>)} />
              )}
            </Field>
          )}
          {b.type === "social" && (
            <div className="flex flex-col gap-2">
              {b.items.map((item, i) => (
                <div key={i} className="flex gap-1.5">
                  <select aria-label={`Platform ${i + 1}`} value={item.platform} onChange={(e) => set({ items: b.items.map((it, j) => (j === i ? { ...it, platform: e.target.value as typeof item.platform } : it)) } as Partial<Block>)} className="h-10 w-32 rounded-md border border-input bg-surface px-2 text-sm">
                    {socialPlatforms.map((p) => <option key={p} value={p}>{PLATFORM[p]}</option>)}
                  </select>
                  <Input aria-label={`${PLATFORM[item.platform]} address`} value={item.url} placeholder={item.platform === "email" ? "you@example.com" : "https://"} onChange={(e) => set({ items: b.items.map((it, j) => (j === i ? { ...it, url: e.target.value } : it)) } as Partial<Block>)} />
                  <Button type="button" size="icon" variant="ghost" disabled={b.items.length === 1} onClick={() => set({ items: b.items.filter((_, j) => j !== i) } as Partial<Block>)} aria-label={`Remove ${PLATFORM[item.platform]}`}><Trash2 /></Button>
                </div>
              ))}
              {b.items.length < 20 && <Button type="button" size="sm" variant="outline" className="self-start" onClick={() => set({ items: [...b.items, { platform: "website", url: "" }] } as Partial<Block>)}><Plus />Add another</Button>}
            </div>
          )}
          {b.type === "embed" && (
            <>
              <Field label="From" id={fid("provider")}>
                <select id={fid("provider")} value={b.provider} onChange={(e) => set({ provider: e.target.value as typeof b.provider } as Partial<Block>)} className="h-10 rounded-md border border-input bg-surface px-2.5 text-sm">
                  <option value="youtube">YouTube</option><option value="spotify">Spotify</option><option value="soundcloud">SoundCloud</option>
                </select>
              </Field>
              <Field label="Link to the video or track" id={fid("url")}>
                <Input id={fid("url")} value={b.url} inputMode="url" placeholder="https://" onChange={(e) => set({ url: e.target.value } as Partial<Block>)} aria-describedby={fid("url-hint")} />
              </Field>
              <p id={fid("url-hint")} className={cn("text-[12.5px]", b.url && !embedUrl(b.provider, b.url) ? "text-danger" : "text-muted-foreground")}>
                {b.url && !embedUrl(b.provider, b.url) ? "That doesn't look like a link Ruka can play. Copy it from the Share button." : "Visitors tap to play, so nothing loads from the service until they do."}
              </p>
            </>
          )}
          {b.type === "image" && (
            <>
              <ImagePicker label="Image" purpose="block_image" value={b.uploadId || null} images={images} setImages={setImages} onChange={(id) => onPatch((cur) => (cur.type === "image" ? { ...cur, uploadId: id ?? "" } : cur))} />
              <Field label="Describe it for people who can't see it" id={fid("alt")}><Input id={fid("alt")} value={b.alt} maxLength={300} onChange={(e) => set({ alt: e.target.value } as Partial<Block>)} /></Field>
              <Field label="Opens a link (optional)" id={fid("imglink")}><LinkSelect id={fid("imglink")} value={b.linkId} allowNone links={links} setLinks={setLinks} onChange={(id) => onPatch((cur) => (cur.type === "image" ? { ...cur, linkId: id } : cur))} /></Field>
            </>
          )}

          <div className="grid grid-cols-2 gap-x-3 gap-y-2 border-t pt-3 text-[13px]">
            {b.type === "link" && <label className="flex items-center justify-between gap-2">Featured<Switch checked={b.featured} onCheckedChange={(v) => set({ featured: v })} /></label>}
            <label className="flex items-center justify-between gap-2">Sensitive<Switch checked={b.sensitive} onCheckedChange={(v) => set({ sensitive: v })} /></label>
            <label className="flex items-center justify-between gap-2">Hidden<Switch checked={b.hidden} onCheckedChange={(v) => set({ hidden: v })} /></label>
            <label className="flex items-center justify-between gap-2">Schedule<Switch checked={scheduled} onCheckedChange={(v) => set(v ? { showFrom: new Date().toISOString() } : { showFrom: null, hideAfter: null })} /></label>
          </div>
          {scheduled && (
            <div className="grid grid-cols-2 gap-2">
              <Field label="Show from" id={fid("from")}><Input id={fid("from")} type="datetime-local" value={toLocal(b.showFrom)} onChange={(e) => set({ showFrom: fromLocal(e.target.value) })} /></Field>
              <Field label="Hide after" id={fid("to")}><Input id={fid("to")} type="datetime-local" value={toLocal(b.hideAfter)} onChange={(e) => set({ hideAfter: fromLocal(e.target.value) })} /></Field>
            </div>
          )}
          <Button type="button" size="sm" variant="destructive" className="self-start" onClick={() => onChange(null)}><Trash2 />Remove block</Button>
        </div>
      )}
    </li>
  );
}
