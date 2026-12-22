"use client";

import { useState, useTransition } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { cn } from "cn";
import { shortenLink } from "@/app/(app)/links/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { socialPlatforms, type Block } from "@/lib/pages/document";
import { embedUrl } from "@/lib/pages/embeds";
import type { EditorLink } from "./editor";
import { ImagePicker } from "./image-picker";

export const BLOCK_NAMES: Record<Block["type"], string> = { link: "Link", heading: "Heading", text: "Text", social: "Social icons", embed: "Video or music", image: "Image" };
export const PLATFORM: Record<string, string> = { instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", x: "X", threads: "Threads", bluesky: "Bluesky", facebook: "Facebook", linkedin: "LinkedIn", github: "GitHub", twitch: "Twitch", discord: "Discord", spotify: "Spotify", email: "Email", website: "Website" };

const select = "h-9 min-w-0 rounded-md border border-input bg-surface px-2.5 text-sm";

export function Field({ label, id, children, hint }: { label: string; id: string; children: React.ReactNode; hint?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[12.5px] font-semibold text-muted-foreground">{label}</label>
      {children}
      {hint}
    </div>
  );
}

/** Pick one of the Workspace's Links, or shorten a new one on the spot. */
export function LinkSelect({ id, value, onChange, links, setLinks, allowNone = false }: { id: string; value: string | null; onChange: (id: string | null, slug?: string) => void; links: EditorLink[]; setLinks: React.Dispatch<React.SetStateAction<EditorLink[]>>; allowNone?: boolean }) {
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
            disabled={pending || !dest.trim()}
            onClick={() => start(async () => {
              setError(null);
              const r = await shortenLink({ destination: dest });
              if (!r.ok) return setError(r.error.fields?.destination?.[0] ?? r.error.message);
              setLinks((ls) => [{ id: r.data.id, slug: r.data.slug, destination: dest, title: null, active: true }, ...ls]);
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
      <select id={id} value={value ?? ""} onChange={(e) => onChange(e.target.value || null, links.find((l) => l.id === e.target.value)?.slug)} className={cn(select, "flex-1")}>
        {allowNone && <option value="">No link</option>}
        {!allowNone && !value && <option value="">Choose a link</option>}
        {links.map((l) => <option key={l.id} value={l.id}>{l.slug} · {l.destination.replace(/^https?:\/\/(www\.)?/, "").slice(0, 40)}{l.active ? "" : " (not working)"}</option>)}
      </select>
      <Button type="button" size="icon" variant="outline" onClick={() => setAdding(true)} aria-label="Shorten a new link"><Plus /></Button>
    </div>
  );
}

type FieldProps = {
  block: Block;
  set: (patch: Partial<Block>) => void;
  onPatch: (fn: (b: Block) => Block) => void;
  links: EditorLink[];
  setLinks: React.Dispatch<React.SetStateAction<EditorLink[]>>;
  images: Record<string, string>;
  setImages: React.Dispatch<React.SetStateAction<Record<string, string>>>;
};

/** The fields that make up one Block's content. */
export function BlockContentFields({ block: b, set, onPatch, links, setLinks, images, setImages }: FieldProps) {
  const fid = (name: string) => `block-${b.id}-${name}`;
  switch (b.type) {
    case "link":
      return (
        <>
          <Field label="Label" id={fid("label")}>
            <Input id={fid("label")} value={b.label} maxLength={120} onChange={(e) => set({ label: e.target.value } as Partial<Block>)} />
          </Field>
          <Field label="Goes to" id={fid("link")}>
            <LinkSelect id={fid("link")} value={b.linkId || null} links={links} setLinks={setLinks} onChange={(id, slug) => onPatch((cur) => (cur.type === "link" ? { ...cur, linkId: id ?? "", label: cur.label || slug || "" } : cur))} />
          </Field>
          <ImagePicker label="Image" hint="Fills large tiles and featured cards." purpose="block_image" value={b.thumbnailUploadId} images={images} setImages={setImages} onChange={(id) => onPatch((cur) => (cur.type === "link" ? { ...cur, thumbnailUploadId: id } : cur))} />
        </>
      );
    case "heading":
      return <Field label="Heading" id={fid("text")}><Input id={fid("text")} value={b.text} maxLength={120} onChange={(e) => set({ text: e.target.value } as Partial<Block>)} /></Field>;
    case "text":
      return <Field label="Text" id={fid("text")}><Textarea id={fid("text")} value={b.text} maxLength={1000} rows={5} onChange={(e) => set({ text: e.target.value } as Partial<Block>)} /></Field>;
    case "social":
      return (
        <div className="flex flex-col gap-2">
          {b.items.map((item, i) => (
            <div key={i} className="flex gap-1.5">
              <select aria-label={`Platform ${i + 1}`} value={item.platform} onChange={(e) => set({ items: b.items.map((it, j) => (j === i ? { ...it, platform: e.target.value as typeof item.platform } : it)) } as Partial<Block>)} className={cn(select, "w-[112px] shrink-0")}>
                {socialPlatforms.map((p) => <option key={p} value={p}>{PLATFORM[p]}</option>)}
              </select>
              <Input aria-label={`${PLATFORM[item.platform]} address`} value={item.url} placeholder={item.platform === "email" ? "you@example.com" : "https://"} onChange={(e) => set({ items: b.items.map((it, j) => (j === i ? { ...it, url: e.target.value } : it)) } as Partial<Block>)} />
              <Button type="button" size="icon" variant="ghost" disabled={b.items.length === 1} onClick={() => set({ items: b.items.filter((_, j) => j !== i) } as Partial<Block>)} aria-label={`Remove ${PLATFORM[item.platform]}`}><Trash2 /></Button>
            </div>
          ))}
          {b.items.length < 20 && <Button type="button" size="sm" variant="outline" className="self-start" onClick={() => set({ items: [...b.items, { platform: "website", url: "" }] } as Partial<Block>)}><Plus />Add another</Button>}
        </div>
      );
    case "embed": {
      const bad = Boolean(b.url) && !embedUrl(b.provider, b.url);
      return (
        <>
          <Field label="From" id={fid("provider")}>
            <select id={fid("provider")} value={b.provider} onChange={(e) => set({ provider: e.target.value as typeof b.provider } as Partial<Block>)} className={select}>
              <option value="youtube">YouTube</option><option value="spotify">Spotify</option><option value="soundcloud">SoundCloud</option>
            </select>
          </Field>
          <Field label="Link to the video or track" id={fid("url")} hint={<p className={cn("text-[12.5px]", bad ? "text-danger" : "text-muted-foreground")}>{bad ? "That doesn't look like a link Ruka can play. Copy it from the Share button." : "Visitors tap to play, so nothing loads from the service until they do."}</p>}>
            <Input id={fid("url")} value={b.url} inputMode="url" placeholder="https://" onChange={(e) => set({ url: e.target.value } as Partial<Block>)} />
          </Field>
        </>
      );
    }
    case "image":
      return (
        <>
          <ImagePicker label="Image" purpose="block_image" value={b.uploadId || null} images={images} setImages={setImages} onChange={(id) => onPatch((cur) => (cur.type === "image" ? { ...cur, uploadId: id ?? "" } : cur))} />
          <Field label="Describe it for people who can't see it" id={fid("alt")}><Input id={fid("alt")} value={b.alt} maxLength={300} onChange={(e) => set({ alt: e.target.value } as Partial<Block>)} /></Field>
          <Field label="Opens a link (optional)" id={fid("imglink")}><LinkSelect id={fid("imglink")} value={b.linkId} allowNone links={links} setLinks={setLinks} onChange={(id) => onPatch((cur) => (cur.type === "image" ? { ...cur, linkId: id } : cur))} /></Field>
        </>
      );
  }
}
