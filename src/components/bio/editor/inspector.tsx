"use client";

import { Copy, Trash2, X } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { percentChange, type BlockStats } from "@/lib/pages/block-stats";
import type { Block, BlockSize, PageDocument } from "@/lib/pages/document";
import { canResize, tileSize } from "@/lib/pages/layout";
import { BLOCK_NAMES, BlockContentFields, Field } from "./block-fields";
import type { EditorLink } from "./editor";
import { ImagePicker } from "./image-picker";
import { BlockIcon, blockLinkId } from "./outline";

export function InspectorShell({ icon, title, onClose, children, footer }: { icon: React.ReactNode; title: string; onClose?: () => void; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-[52px] shrink-0 items-center gap-2.5 border-b px-3.5 font-semibold">
        {icon}
        <h2 className="min-w-0 flex-1 truncate text-[14px]">{title}</h2>
        {onClose && <Button size="icon-xs" variant="ghost" onClick={onClose} aria-label="Close"><X /></Button>}
      </div>
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">{children}</div>
      {footer && <div className="flex gap-1.5 border-t p-3">{footer}</div>}
    </div>
  );
}

export function Section({ title, aside, children, className }: { title?: string; aside?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("flex flex-col gap-3 border-b px-3.5 py-4 last:border-b-0", className)}>
      {title && <h3 className="flex items-center text-[11.5px] font-semibold text-muted-foreground">{title}{aside && <span className="ml-auto font-medium">{aside}</span>}</h3>}
      {children}
    </section>
  );
}

const DAY_LETTER = ["S", "M", "T", "W", "T", "F", "S"];

function StatsCard({ linkId, stats }: { linkId: string; stats: BlockStats }) {
  const week = stats.links[linkId] ?? { clicks: 0, previous: 0, daily: stats.days.map(() => 0) };
  const change = percentChange(week.clicks, week.previous);
  const share = stats.total ? Math.round((week.clicks / stats.total) * 100) : 0;
  const max = Math.max(1, ...week.daily);
  return (
    <div className="rounded-[10px] bg-sunken p-3">
      <div className="flex items-baseline gap-2">
        <b className="text-[22px] font-bold tracking-[-0.03em]">{week.clicks.toLocaleString("en")}</b>
        {change !== null && <small className={cn("text-[12px] font-semibold", change >= 0 ? "text-ok" : "text-danger")}>{change >= 0 ? "+" : ""}{change}%</small>}
      </div>
      <p className="mt-0.5 mb-2.5 text-[12px] text-muted-foreground">
        {week.clicks === 0 ? "No clicks from this page in the last 7 days." : `Clicks in the last 7 days · ${share}% of this page's clicks`}
      </p>
      <div className="grid h-11 grid-cols-7 items-end gap-1" aria-hidden>
        {week.daily.map((n, i) => (
          <i key={i} className={cn("block rounded-t-[3px] rounded-b-[1px]", i === week.daily.length - 1 ? "bg-brand" : "bg-line-2")} style={{ height: `${Math.max(6, (n / max) * 100)}%` }} />
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 text-center text-[10.5px] text-muted-foreground" aria-hidden>
        {stats.days.map((d) => <span key={d}>{DAY_LETTER[new Date(`${d}T00:00:00Z`).getUTCDay()]}</span>)}
      </div>
    </div>
  );
}

const SIZES: { size: BlockSize; label: string; cells: string }[] = [
  { size: "auto", label: "Auto", cells: "" },
  { size: "small", label: "Small", cells: "grid-cols-2" },
  { size: "wide", label: "Wide", cells: "grid-cols-1 grid-rows-[1fr_2fr]" },
  { size: "large", label: "Large", cells: "grid-cols-1" },
];

function SizePicker({ block, onChange, grid, onUseGrid }: { block: Block; onChange: (s: BlockSize) => void; grid: boolean; onUseGrid: () => void }) {
  const auto = tileSize({ ...block, size: "auto" } as Block);
  return (
    <>
      <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Size in the grid">
        {SIZES.map(({ size, label, cells }) => {
          const on = block.size === size;
          return (
            <button key={size} type="button" aria-pressed={on} onClick={() => onChange(size)} className={cn("flex flex-col items-center gap-1.5 rounded-[9px] px-1 pt-2.5 pb-1.5 text-[11.5px] font-semibold text-ink-2 shadow-[inset_0_0_0_1px_var(--line-2)]", on && "bg-hover text-ink shadow-[inset_0_0_0_1.5px_var(--ink)]")}>
              {size === "auto" ? (
                <span className="grid h-[22px] w-[30px] place-items-center rounded-[3px] border border-dashed border-line-2 text-[10px] text-muted-foreground">A</span>
              ) : (
                <span className={cn("grid h-[22px] w-[30px] gap-0.5", cells)}>
                  <i className={cn("rounded-[3px]", on ? "bg-brand" : "bg-line-2", size === "wide" && "row-start-1")} />
                  {size === "small" && <i className="rounded-[3px] bg-line" />}
                  {size === "wide" && <i className="rounded-[3px] bg-line" />}
                </span>
              )}
              {label}
            </button>
          );
        })}
      </div>
      {block.size === "auto" && <p className="text-[12px] text-muted-foreground">Auto makes this {auto === "large" ? "a large tile because it's featured" : `a ${auto} tile`}.</p>}
      {!grid && (
        <p className="text-[12px] text-muted-foreground">
          Sizes show in the grid layout. <button type="button" onClick={onUseGrid} className="font-semibold text-ink underline underline-offset-2">Use the grid</button>
        </p>
      )}
    </>
  );
}

const toLocal = (iso: string | null) => (iso ? new Date(new Date(iso).getTime() - new Date(iso).getTimezoneOffset() * 60_000).toISOString().slice(0, 16) : "");
const fromLocal = (v: string) => (v ? new Date(v).toISOString() : null);

function ToggleRow({ label, detail, checked, onChange, children }: { label: string; detail?: string; checked: boolean; onChange: (v: boolean) => void; children?: React.ReactNode }) {
  return (
    <div className="border-t first:border-t-0">
      <label className="flex min-h-11 items-center gap-3 px-3 py-2 text-[13px]">
        <span className="min-w-0 flex-1"><span className="block font-medium">{label}</span>{detail && <span className="block text-[12px] text-muted-foreground">{detail}</span>}</span>
        <Switch checked={checked} onCheckedChange={onChange} />
      </label>
      {children}
    </div>
  );
}

type BlockProps = {
  block: Block;
  doc: PageDocument;
  update: (change: (d: PageDocument) => PageDocument) => void;
  stats: BlockStats;
  links: EditorLink[];
  setLinks: React.Dispatch<React.SetStateAction<EditorLink[]>>;
  images: Record<string, string>;
  setImages: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  onClose: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
};

export function BlockInspector({ block: b, doc, update, stats, links, setLinks, images, setImages, onClose, onDuplicate, onDelete }: BlockProps) {
  const onPatch = (fn: (x: Block) => Block) => update((d) => ({ ...d, blocks: d.blocks.map((x) => (x.id === b.id ? fn(x) : x)) }));
  const set = (patch: Partial<Block>) => onPatch((x) => ({ ...x, ...patch }) as Block);
  const linkId = blockLinkId(b);
  const scheduled = Boolean(b.showFrom || b.hideAfter);
  const fid = (name: string) => `block-${b.id}-${name}`;
  const title = b.type === "link" && b.featured ? "Featured link" : BLOCK_NAMES[b.type];

  return (
    <InspectorShell
      icon={<BlockIcon block={b} links={links} images={images} />}
      title={title}
      onClose={onClose}
      footer={<>
        <Button variant="outline" size="sm" className="flex-1" onClick={onDuplicate}><Copy />Duplicate</Button>
        <Button variant="outline" size="sm" className="flex-1 text-danger hover:text-danger" onClick={onDelete}><Trash2 />Delete</Button>
      </>}
    >
      {linkId && <Section><StatsCard linkId={linkId} stats={stats} /></Section>}
      <Section title="Content">
        <BlockContentFields block={b} set={set} onPatch={onPatch} links={links} setLinks={setLinks} images={images} setImages={setImages} />
      </Section>
      {canResize(b) && (
        <Section title="Size in the grid">
          <SizePicker block={b} grid={doc.layout === "grid"} onChange={(size) => set({ size })} onUseGrid={() => update((d) => ({ ...d, layout: "grid" }))} />
        </Section>
      )}
      <Section title="Visibility">
        <div className="rounded-[10px] shadow-[inset_0_0_0_1px_var(--line)]">
          <ToggleRow label="Show on page" checked={!b.hidden} onChange={(v) => set({ hidden: !v })} />
          {b.type === "link" && <ToggleRow label="Featured" detail="Shows bigger, with its image" checked={b.featured} onChange={(v) => set({ featured: v })} />}
          <ToggleRow label="Schedule" detail={scheduled ? undefined : "Always shown"} checked={scheduled} onChange={(v) => set(v ? { showFrom: new Date().toISOString() } : { showFrom: null, hideAfter: null })}>
            {scheduled && (
              <div className="grid grid-cols-2 gap-2 px-3 pb-3">
                <Field label="Show from" id={fid("from")}><Input id={fid("from")} type="datetime-local" value={toLocal(b.showFrom)} onChange={(e) => set({ showFrom: fromLocal(e.target.value) })} /></Field>
                <Field label="Hide after" id={fid("to")}><Input id={fid("to")} type="datetime-local" value={toLocal(b.hideAfter)} onChange={(e) => set({ hideAfter: fromLocal(e.target.value) })} /></Field>
              </div>
            )}
          </ToggleRow>
          <ToggleRow label="Ask before showing" detail="For sensitive content" checked={b.sensitive} onChange={(v) => set({ sensitive: v })} />
        </div>
      </Section>
    </InspectorShell>
  );
}

const SHAPES = ["circle", "rounded", "square", "hidden"] as const;

export function ProfileInspector({ doc, update, images, setImages }: { doc: PageDocument; update: BlockProps["update"]; images: Record<string, string>; setImages: BlockProps["setImages"] }) {
  const setProfile = (patch: Partial<PageDocument["profile"]>) => update((d) => ({ ...d, profile: { ...d.profile, ...patch } }));
  const shape = doc.theme.overrides?.avatarShape;
  const avatar = doc.profile.avatarUploadId ? images[doc.profile.avatarUploadId] : null;
  return (
    <InspectorShell
      icon={avatar ? (
        // eslint-disable-next-line @next/next/no-img-element -- uploaded images, already resized
        <img src={avatar} alt="" className="size-[26px] rounded-[7px] object-cover" />
      ) : <span className="size-[26px] rounded-[7px] bg-sunken" />}
      title="Profile"
    >
      <Section title="About you">
        <ImagePicker label="Photo" purpose="avatar" value={doc.profile.avatarUploadId} images={images} setImages={setImages} onChange={(id) => setProfile({ avatarUploadId: id })} round />
        <Field label="Name" id="profile-name"><Input id="profile-name" value={doc.profile.displayName} maxLength={80} onChange={(e) => setProfile({ displayName: e.target.value })} /></Field>
        <Field label="Bio" id="profile-bio" hint={<span className="text-right text-[11.5px] text-muted-foreground">{doc.profile.bio.length}/300</span>}>
          <Textarea id="profile-bio" value={doc.profile.bio} maxLength={300} rows={4} onChange={(e) => setProfile({ bio: e.target.value })} />
        </Field>
      </Section>
      <Section title="Photo shape">
        <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Photo shape">
          {SHAPES.map((s) => {
            const on = (shape ?? "circle") === s;
            return (
              <button key={s} type="button" aria-pressed={on} onClick={() => update((d) => ({ ...d, theme: { ...d.theme, overrides: { ...(d.theme.overrides ?? {}), avatarShape: s } } }))} className={cn("flex flex-col items-center gap-1.5 rounded-[9px] px-1 pt-2.5 pb-1.5 text-[11.5px] font-semibold text-ink-2 capitalize shadow-[inset_0_0_0_1px_var(--line-2)]", on && "bg-hover text-ink shadow-[inset_0_0_0_1.5px_var(--ink)]")}>
                <span className={cn("size-5 bg-ink-2", s === "circle" && "rounded-full", s === "rounded" && "rounded-[6px]", s === "hidden" && "bg-transparent outline-1 outline-line-2 outline-dashed")} />
                {s}
              </button>
            );
          })}
        </div>
      </Section>
      {doc.layout === "hero" && (
        <Section title="Cover photo">
          <ImagePicker label="Cover photo" hint="Shown across the top in the Cover layout." purpose="cover" value={doc.profile.coverUploadId} images={images} setImages={setImages} onChange={(id) => setProfile({ coverUploadId: id })} />
        </Section>
      )}
    </InspectorShell>
  );
}
