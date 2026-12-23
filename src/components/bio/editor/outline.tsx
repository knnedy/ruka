"use client";

import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useEffect, useId, useState } from "react";
import { Clock, EyeOff, FileText, GripVertical, Heading, Image as ImageIcon, Link2, Music, Palette, Plus, Settings2, Users } from "lucide-react";
import { cn } from "cn";
import { Favicon } from "@/components/links/favicon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { siteHost } from "@/lib/links/site-color";
import { compactCount, type BlockStats } from "@/lib/pages/block-stats";
import type { Block, PageDocument } from "@/lib/pages/document";
import { getPageTheme } from "@/lib/pages/themes";
import { PLATFORM } from "./block-fields";
import { LinkPicker, type PickedLink } from "./link-picker";
import type { EditorLink, Selection } from "./editor";

export const ADD_BLOCKS: { type: Block["type"]; label: string; detail: string; icon: typeof Link2 }[] = [
  { type: "link", label: "Link", detail: "A button or tile that opens one of your links", icon: Link2 },
  { type: "heading", label: "Heading", detail: "A title to group what follows", icon: Heading },
  { type: "text", label: "Text", detail: "A short paragraph about you or an offer", icon: FileText },
  { type: "social", label: "Social icons", detail: "Small icons for your profiles", icon: Users },
  { type: "embed", label: "Video or music", detail: "YouTube, Spotify or SoundCloud, plays on tap", icon: Music },
  { type: "image", label: "Image", detail: "A photo, with an optional link", icon: ImageIcon },
];

const TYPE_ICON: Record<Block["type"], typeof Link2> = { link: Link2, heading: Heading, text: FileText, social: Users, embed: Music, image: ImageIcon };

export function blockTitle(b: Block, links: EditorLink[]) {
  switch (b.type) {
    case "link": return b.label || links.find((l) => l.id === b.linkId)?.slug || "Choose a link";
    case "heading":
    case "text": return b.text || "Empty";
    case "social": return b.items.map((i) => PLATFORM[i.platform]).join(", ");
    case "embed": return b.url ? `${{ youtube: "YouTube", spotify: "Spotify", soundcloud: "SoundCloud" }[b.provider]} player` : "Paste a link";
    case "image": return b.alt || (b.uploadId ? "Image" : "Upload an image");
  }
}

export function blockLinkId(b: Block) {
  return b.type === "link" ? b.linkId || null : b.type === "image" ? b.linkId : null;
}

/** The small square that stands for a Block: its photo, its site's icon, or its type. */
export function BlockIcon({ block: b, links, images, className }: { block: Block; links: EditorLink[]; images: Record<string, string>; className?: string }) {
  const photo = b.type === "image" ? images[b.uploadId] : b.type === "link" && b.thumbnailUploadId ? images[b.thumbnailUploadId] : null;
  const box = cn("grid size-[26px] shrink-0 place-items-center overflow-hidden rounded-[7px]", className);
  if (photo) {
    // eslint-disable-next-line @next/next/no-img-element -- uploaded images, already resized
    return <span className={box}><img src={photo} alt="" className="size-full object-cover" /></span>;
  }
  if (b.type === "link") {
    const dest = links.find((l) => l.id === b.linkId)?.destination;
    if (dest) return <Favicon host={siteHost(dest)} className={cn("size-[26px] rounded-[7px] [&_img]:size-[15px]", className)} />;
  }
  const Icon = TYPE_ICON[b.type];
  return <span className={cn(box, "bg-sunken text-ink-2")}><Icon className="size-3.5" aria-hidden /></span>;
}

function Node({ on, onClick, icon, label, detail }: { on: boolean; onClick: () => void; icon: React.ReactNode; label: string; detail?: string }) {
  return (
    <button type="button" onClick={onClick} aria-current={on || undefined} className={cn("relative flex h-[38px] w-full items-center gap-2.5 rounded-[9px] px-2 text-left hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", on && "bg-brand-soft hover:bg-brand-soft")}>
      {on && <span className="absolute top-2.5 bottom-2.5 -left-2.5 w-[3px] rounded-r-[3px] bg-brand" aria-hidden />}
      {icon}
      <span className={cn("min-w-0 flex-1 truncate font-medium", on && "font-semibold")}>{label}</span>
      {detail && <span className="max-w-[45%] truncate text-[12px] text-muted-foreground">{detail}</span>}
    </button>
  );
}

function BlockRow({ block: b, on, onSelect, links, images, clicks }: { block: Block; on: boolean; onSelect: () => void; links: EditorLink[]; images: Record<string, string>; clicks: number | null }) {
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({ id: b.id });
  const title = blockTitle(b, links);
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={cn("group relative", isDragging && "z-10")}>
      <div className={cn("relative flex h-[38px] items-center gap-1 rounded-[9px] pr-2 hover:bg-hover", on && "bg-brand-soft hover:bg-brand-soft", isDragging && "bg-surface shadow-lg")}>
        {on && <span className="absolute top-2.5 bottom-2.5 -left-2.5 w-[3px] rounded-r-[3px] bg-brand" aria-hidden />}
        <button type="button" {...attributes} {...listeners} aria-label={`Reorder ${title}. Press space, then use the arrow keys`} className="grid h-full w-5 shrink-0 cursor-grab place-items-center text-muted-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100 active:cursor-grabbing">
          <GripVertical className="size-3.5" aria-hidden />
        </button>
        <button type="button" onClick={onSelect} aria-current={on || undefined} className={cn("flex h-full min-w-0 flex-1 items-center gap-2.5 text-left focus-visible:outline-none", b.hidden && "opacity-50")}>
          <BlockIcon block={b} links={links} images={images} />
          <span className={cn("min-w-0 flex-1 truncate font-medium", on && "font-semibold")}>{title}</span>
        </button>
        {b.hidden ? <EyeOff className="size-3.5 shrink-0 text-muted-foreground" aria-label="Hidden" /> : (b.showFrom || b.hideAfter) ? <Clock className="size-3.5 shrink-0 text-muted-foreground" aria-label="Scheduled" /> : null}
        {clicks !== null && !b.hidden && <span className="text-[11.5px] text-muted-foreground tabular-nums" title={`${clicks} clicks in the last 7 days`}>{compactCount(clicks)}</span>}
      </div>
    </li>
  );
}

export type AddBlock = (type: Block["type"], picked?: PickedLink) => void;

export function AddBlockMenu({ onAdd, links, usedIds, className }: { onAdd: AddBlock; links: EditorLink[]; usedIds: Set<string>; className?: string }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"types" | "link">("types");
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey) return;
      if ((e.target as HTMLElement).closest("input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <Popover open={open} onOpenChange={(o) => { setOpen(o); if (!o) setStep("types"); }}>
      <PopoverTrigger render={<button type="button" className={cn("flex h-9 w-full items-center gap-2 rounded-[9px] border-[1.5px] border-dashed border-line-2 px-2.5 font-semibold text-ink-2 transition-colors hover:border-ink-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", className)} />}>
        <Plus className="size-4" aria-hidden />
        Add block
        <kbd className="ml-auto grid h-[18px] min-w-[18px] place-items-center rounded-[5px] px-1 text-[10.5px] font-semibold text-muted-foreground shadow-[inset_0_0_0_1px_var(--line-2)]">/</kbd>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[min(340px,calc(100vw-24px))] gap-0 p-1.5">
        {step === "link" ? (
          <LinkPicker links={links} usedIds={usedIds} onBack={() => setStep("types")} onPick={(picked) => { onAdd("link", picked); setOpen(false); setStep("types"); }} />
        ) : ADD_BLOCKS.map(({ type, label, detail, icon: Icon }) => (
          <button key={type} type="button" onClick={() => { if (type === "link") setStep("link"); else { onAdd(type); setOpen(false); } }} className="flex items-center gap-3 rounded-md px-2 py-2 text-left hover:bg-hover focus-visible:bg-hover focus-visible:outline-none">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-sunken text-ink-2"><Icon className="size-4" aria-hidden /></span>
            <span className="min-w-0"><b className="block text-[13.5px] font-semibold">{label}</b><span className="block text-[12px] text-muted-foreground">{detail}</span></span>
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
}

type Props = {
  doc: PageDocument;
  update: (change: (d: PageDocument) => PageDocument) => void;
  selection: Selection;
  onSelect: (s: Selection) => void;
  onAdd: AddBlock;
  links: EditorLink[];
  images: Record<string, string>;
  stats: BlockStats;
  handle: string;
};

export function Outline({ doc, update, selection, onSelect, onAdd, links, images, stats, handle }: Props) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const avatar = doc.profile.avatarUploadId ? images[doc.profile.avatarUploadId] : null;
  // dnd-kit numbers its a11y IDs with a global counter; a stable ID keeps hydration in step.
  const dndId = useId();

  function onDragEnd(e: DragEndEvent) {
    if (!e.over || e.active.id === e.over.id) return;
    const from = doc.blocks.findIndex((b) => b.id === e.active.id);
    const to = doc.blocks.findIndex((b) => b.id === e.over?.id);
    if (from >= 0 && to >= 0) update((d) => ({ ...d, blocks: arrayMove(d.blocks, from, to) }));
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col px-2.5 pt-3 pb-1">
          <Node
            on={selection.kind === "profile"}
            onClick={() => onSelect({ kind: "profile" })}
            label="Profile"
            detail={doc.profile.displayName}
            icon={avatar ? (
              // eslint-disable-next-line @next/next/no-img-element -- uploaded images, already resized
              <img src={avatar} alt="" className="size-[26px] shrink-0 rounded-[7px] object-cover" />
            ) : <span className="grid size-[26px] shrink-0 place-items-center rounded-[7px] bg-sunken text-[11px] font-bold text-ink-2">{doc.profile.displayName.slice(0, 1).toUpperCase() || "?"}</span>}
          />
          <Node on={selection.kind === "design"} onClick={() => onSelect({ kind: "design" })} label="Design" detail={getPageTheme(doc.theme.baseThemeId).name} icon={<span className="grid size-[26px] shrink-0 place-items-center rounded-[7px] bg-sunken text-ink-2"><Palette className="size-3.5" aria-hidden /></span>} />
          <Node on={selection.kind === "settings"} onClick={() => onSelect({ kind: "settings" })} label="Settings" detail={`@${handle}`} icon={<span className="grid size-[26px] shrink-0 place-items-center rounded-[7px] bg-sunken text-ink-2"><Settings2 className="size-3.5" aria-hidden /></span>} />
        </div>

        <div className="px-2.5 pt-3">
          <h2 className="mx-2 mb-1.5 flex text-[11.5px] font-semibold text-muted-foreground">Blocks{doc.blocks.length > 0 && <span className="ml-auto font-medium">Clicks · 7 days</span>}</h2>
          {doc.blocks.length === 0 && <p className="mx-2 mb-2 text-[13px] text-muted-foreground">Nothing here yet. Add a link to get started.</p>}
          <DndContext id={dndId} sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={doc.blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
              <ol className="flex flex-col">
                {doc.blocks.map((b) => {
                  const linkId = blockLinkId(b);
                  return (
                    <BlockRow
                      key={b.id}
                      block={b}
                      on={selection.kind === "block" && selection.id === b.id}
                      onSelect={() => onSelect({ kind: "block", id: b.id })}
                      links={links}
                      images={images}
                      clicks={linkId ? stats.links[linkId]?.clicks ?? 0 : null}
                    />
                  );
                })}
              </ol>
            </SortableContext>
          </DndContext>
          <AddBlockMenu onAdd={onAdd} links={links} usedIds={new Set(doc.blocks.map(blockLinkId).filter((id): id is string => Boolean(id)))} className="my-2" />
        </div>
      </div>

      <div className="flex items-center gap-2 border-t px-3.5 py-2.5 text-[12.5px] text-muted-foreground">
        Layout
        <div className="ml-auto flex gap-0.5 rounded-[9px] bg-sunken p-[3px] shadow-[inset_0_0_0_1px_var(--line)]" role="group" aria-label="Layout">
          {(["list", "grid", "hero"] as const).map((l) => (
            <button key={l} type="button" aria-pressed={doc.layout === l} onClick={() => update((d) => ({ ...d, layout: l }))} className={cn("h-[26px] rounded-[6px] px-2.5 text-[12.5px] font-semibold text-muted-foreground", doc.layout === l && "bg-surface text-ink shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_1px_var(--line)]")}>
              {{ list: "List", grid: "Grid", hero: "Cover" }[l]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
