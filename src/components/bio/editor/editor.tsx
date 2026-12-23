"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { ArrowDown, ArrowUp, Check, Copy, ExternalLink, EyeOff, Laptop, Loader2, Minus, Palette, Plus, Redo2, Settings2, Smartphone, Trash2, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { discardDraftAction, publishPageAction, saveDraftAction } from "@/app/(app)/bio/actions";
import { BioPage } from "@/components/bio/bio-page";
import { LogoMark } from "@/components/ruka/logo";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { siteHost } from "@/lib/links/site-color";
import type { BlockStats } from "@/lib/pages/block-stats";
import { pageDocumentSchema, type Block, type PageDocument } from "@/lib/pages/document";
import type { ContrastIssue } from "@/lib/pages/themes";
import { DesignPanel } from "./design-panel";
import { BlockInspector, InspectorShell, ProfileInspector } from "./inspector";
import { Outline, type AddBlock } from "./outline";
import type { PickedLink } from "./link-picker";
import { defaultLinkLabel } from "@/lib/pages/link-label";
import { uuid } from "@/lib/uuid";
import { copyText } from "@/lib/copy-text";
import { SettingsPanel } from "./settings-panel";

const viewTab = "h-8 flex-1 rounded-[7px] text-[13px] font-semibold text-muted-foreground";
const viewTabOn = "bg-surface text-ink shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_1px_var(--line)]";

export type EditorLink = { id: string; slug: string; destination: string; title: string | null; active: boolean };
export type Selection = { kind: "profile" } | { kind: "design" } | { kind: "settings" } | { kind: "block"; id: string };
export type EditorProps = {
  page: { id: string; handle: string; name: string; published: boolean; hasChanges: boolean };
  initial: PageDocument;
  links: EditorLink[];
  images: Record<string, string>;
  stats: BlockStats;
  host: string;
};

type Status = { kind: "saved" } | { kind: "saving" } | { kind: "dirty" } | { kind: "invalid"; message: string } | { kind: "error"; message: string };
const HISTORY = 60;

const base = () => ({ id: uuid(), hidden: false, featured: false, sensitive: false, showFrom: null, hideAfter: null, size: "auto" as const });

// New Blocks start incomplete (no Link, no upload); the status bar names what's missing.
function makeBlock(type: Block["type"], picked?: PickedLink): Block {
  switch (type) {
    case "link": return { ...base(), type, linkId: picked?.link.id ?? "", label: picked ? defaultLinkLabel(picked.link) : "", thumbnailUploadId: null };
    case "heading": return { ...base(), type, text: "New section" };
    case "text": return { ...base(), type, text: "Say something about yourself." };
    case "social": return { ...base(), type, items: [{ platform: "instagram", url: "" }] };
    case "embed": return { ...base(), type, provider: "youtube", url: "" } as unknown as Block;
    case "image": return { ...base(), type, uploadId: "", alt: "", linkId: null } as unknown as Block;
  }
}

/** The small dark toolbar on the selected Block in the preview. */
function CanvasTools({ onMove, onDuplicate, onHide, onDelete }: { onMove: (by: number) => void; onDuplicate: () => void; onHide: () => void; onDelete: () => void }) {
  const actions = [
    { label: "Move up", icon: ArrowUp, run: () => onMove(-1) },
    { label: "Move down", icon: ArrowDown, run: () => onMove(1) },
    { label: "Duplicate", icon: Copy, run: onDuplicate },
    { label: "Hide", icon: EyeOff, run: onHide },
    { label: "Delete", icon: Trash2, run: onDelete },
  ];
  return (
    <div className="flex gap-px rounded-lg bg-[#141416] p-0.5 font-sans shadow-[0_6px_16px_-6px_rgb(0_0_0/0.5)]">
      {actions.map(({ label, icon: Icon, run }) => (
        <button key={label} type="button" onClick={run} aria-label={label} title={label} className="grid h-6 w-[26px] place-items-center rounded-md text-[#e4e4e8] hover:bg-white/12"><Icon className="size-3.5" aria-hidden /></button>
      ))}
    </div>
  );
}

// The preview is a phone browser's visible area (390×760), scaled like a design tool canvas.
const PHONE = { width: 390, height: 760, bezel: 10 };
const CHROME = { x: 48, y: 112 };
const ZOOMS = [0.5, 0.6, 0.75, 0.9, 1, 1.1, 1.25, 1.5];
const ZOOM_KEY = "ruka.editor.zoom";
type Zoom = "fit" | number;

// The zoom choice lives in localStorage (per browser); the server always renders "fit".
function subscribeZoom(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(ZOOM_KEY, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(ZOOM_KEY, onChange);
  };
}

function useFitScale(stage: React.RefObject<HTMLElement | null>) {
  const [scale, setScale] = useState<number | null>(null);
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const fit = () => {
      const { width, height } = el.getBoundingClientRect();
      if (!width || !height) return;
      const w = PHONE.width + PHONE.bezel * 2;
      const h = PHONE.height + PHONE.bezel * 2;
      setScale(Math.max(0.4, Math.min(1.25, (width - CHROME.x) / w, (height - CHROME.y) / h)));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [stage]);
  return scale;
}

const panel = "flex min-h-0 flex-col overflow-hidden rounded-[14px] bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.04),0_0_0_1px_var(--line)]";

export function PageEditor({ page, initial, links: initialLinks, images: initialImages, stats, host }: EditorProps) {
  const [doc, setDoc] = useState(initial);
  const [past, setPast] = useState<PageDocument[]>([]);
  const [future, setFuture] = useState<PageDocument[]>([]);
  const [status, setStatus] = useState<Status>({ kind: "saved" });
  const [unpublished, setUnpublished] = useState(page.hasChanges || !page.published);
  const [published, setPublished] = useState(page.published);
  const [handle, setHandle] = useState(page.handle);
  const [warnings, setWarnings] = useState<ContrastIssue[]>([]);
  const [links, setLinks] = useState(initialLinks);
  const [images, setImages] = useState(initialImages);
  const [selection, setSelection] = useState<Selection>(() => {
    const start = initial.blocks.find((b) => b.type === "link") ?? initial.blocks[0];
    return start ? { kind: "block", id: start.id } : { kind: "profile" };
  });
  const [view, setView] = useState<"outline" | "edit" | "preview">("outline");
  const [device, setDevice] = useState<"phone" | "desktop">("phone");
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [publishing, startPublish] = useTransition();
  const first = useRef(true);
  const saveSeq = useRef(0);
  const screen = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLElement>(null);
  const fit = useFitScale(stage);
  const zoomRaw = useSyncExternalStore(subscribeZoom, () => localStorage.getItem(ZOOM_KEY) ?? "fit", () => "fit");
  const zoom: Zoom = ZOOMS.includes(Number(zoomRaw)) ? Number(zoomRaw) : "fit";
  const scale = fit === null ? null : zoom === "fit" ? fit : zoom;
  const [zoomMenu, setZoomMenu] = useState(false);
  const setZoom = (z: Zoom) => {
    setZoomMenu(false);
    localStorage.setItem(ZOOM_KEY, String(z));
    window.dispatchEvent(new Event(ZOOM_KEY));
  };
  const stepZoom = (dir: 1 | -1) => {
    const current = scale ?? 1;
    const next = dir > 0 ? ZOOMS.find((z) => z > current + 0.001) : [...ZOOMS].reverse().find((z) => z < current - 0.001);
    if (next) setZoom(next);
  };

  const docRef = useRef(initial);
  const commit = useCallback((next: PageDocument) => {
    docRef.current = next;
    setDoc(next);
    setUnpublished(true);
  }, []);

  const update = useCallback((change: (d: PageDocument) => PageDocument) => {
    const current = docRef.current;
    const next = change(current);
    if (next === current) return;
    setPast((p) => [...p.slice(-HISTORY + 1), current]);
    setFuture([]);
    commit(next);
  }, [commit]);

  const undo = useCallback(() => {
    if (!past.length) return;
    setFuture((f) => [docRef.current, ...f]);
    commit(past[past.length - 1]);
    setPast((p) => p.slice(0, -1));
  }, [past, commit]);

  const redo = useCallback(() => {
    if (!future.length) return;
    setPast((p) => [...p, docRef.current]);
    commit(future[0]);
    setFuture((f) => f.slice(1));
  }, [future, commit]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest("input, textarea, [contenteditable]")) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  const save = useCallback(async (next: PageDocument) => {
    const parsed = pageDocumentSchema.safeParse(next);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const where = issue?.path[0] === "blocks" && typeof issue.path[1] === "number" ? `Block ${issue.path[1] + 1}: ` : "";
      setStatus({ kind: "invalid", message: `${where}${issue?.message ?? "Something needs fixing"}` });
      return false;
    }
    const seq = ++saveSeq.current;
    setStatus({ kind: "saving" });
    const r = await saveDraftAction({ id: page.id, document: parsed.data });
    if (seq !== saveSeq.current) return r.ok;
    if (!r.ok) {
      setStatus({ kind: "error", message: r.error.message });
      return false;
    }
    setWarnings(r.data.warnings);
    setStatus({ kind: "saved" });
    return true;
  }, [page.id]);

  // Autosave a moment after the last change.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const id = setTimeout(() => void save(doc), 900);
    return () => clearTimeout(id);
  }, [doc, save]);

  // Keep the selected Block in view on the preview.
  useEffect(() => {
    if (selection.kind !== "block") return;
    const el = screen.current?.querySelector(`[data-block="${selection.id}"]`);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  }, [selection]);

  function select(next: Selection) {
    setSelection(next);
    setView("edit");
  }

  function publish() {
    startPublish(async () => {
      if (!(await save(doc))) return;
      const r = await publishPageAction({ id: page.id });
      if (!r.ok) return void toast(r.error.message);
      setUnpublished(false);
      setPublished(true);
      toast(`Published. Live at ${host}/@${r.data.handle}`);
    });
  }

  async function discard() {
    const r = await discardDraftAction({ id: page.id });
    if (!r.ok) return void toast(r.error.message);
    window.location.reload();
  }

  const addBlock: AddBlock = (type, picked) => {
    if (picked?.isNew) setLinks((ls) => [picked.link, ...ls]);
    const block = makeBlock(type, picked);
    update((d) => ({ ...d, blocks: [...d.blocks, block] }));
    select({ kind: "block", id: block.id });
  };
  const moveBlock = (id: string, by: number) => update((d) => {
    const from = d.blocks.findIndex((b) => b.id === id);
    const to = from + by;
    if (from < 0 || to < 0 || to >= d.blocks.length) return d;
    const blocks = [...d.blocks];
    [blocks[from], blocks[to]] = [blocks[to], blocks[from]];
    return { ...d, blocks };
  });
  const duplicateBlock = (id: string) => {
    const copy = { ...structuredClone(doc.blocks.find((b) => b.id === id) as Block), id: uuid() };
    update((d) => {
      const i = d.blocks.findIndex((b) => b.id === id);
      return { ...d, blocks: [...d.blocks.slice(0, i + 1), copy, ...d.blocks.slice(i + 1)] };
    });
    setSelection({ kind: "block", id: copy.id });
  };
  const deleteBlock = (id: string) => {
    const i = doc.blocks.findIndex((b) => b.id === id);
    const next = doc.blocks[i + 1] ?? doc.blocks[i - 1];
    update((d) => ({ ...d, blocks: d.blocks.filter((b) => b.id !== id) }));
    setSelection(next ? { kind: "block", id: next.id } : { kind: "profile" });
    toast("Block deleted. Press Ctrl+Z to bring it back.");
  };

  const refs = useMemo(() => ({
    links: Object.fromEntries(links.map((l) => {
      const h = siteHost(l.destination);
      return [l.id, { href: `/${l.slug}`, active: l.active, host: h, icon: h ? `/api/favicon?host=${encodeURIComponent(h)}` : null }];
    })),
    images,
  }), [links, images]);

  const selectedBlock = selection.kind === "block" ? doc.blocks.find((b) => b.id === selection.id) : undefined;
  const invalid = status.kind === "invalid" || status.kind === "error";
  const statusText = {
    saved: unpublished ? (published ? "Unpublished changes · saved" : "Draft · saved") : "Live",
    saving: "Saving…",
    dirty: "Unsaved",
    invalid: "Not saved",
    error: "Not saved",
  }[status.kind];

  const tools = selectedBlock && (
    <CanvasTools
      onMove={(by) => moveBlock(selectedBlock.id, by)}
      onDuplicate={() => duplicateBlock(selectedBlock.id)}
      onHide={() => update((d) => ({ ...d, blocks: d.blocks.map((b) => (b.id === selectedBlock.id ? { ...b, hidden: true } : b)) }))}
      onDelete={() => deleteBlock(selectedBlock.id)}
    />
  );

  let inspector: React.ReactNode;
  if (selectedBlock) {
    inspector = (
      <BlockInspector
        key={selectedBlock.id}
        block={selectedBlock}
        doc={doc}
        update={update}
        stats={stats}
        links={links}
        setLinks={setLinks}
        images={images}
        setImages={setImages}
        onClose={() => setSelection({ kind: "profile" })}
        onDuplicate={() => duplicateBlock(selectedBlock.id)}
        onDelete={() => deleteBlock(selectedBlock.id)}
      />
    );
  } else if (selection.kind === "design") {
    inspector = <InspectorShell icon={<span className="grid size-[26px] place-items-center rounded-[7px] bg-brand-soft text-brand-ink"><Palette className="size-3.5" aria-hidden /></span>} title="Design"><DesignPanel doc={doc} update={update} warnings={warnings} images={images} setImages={setImages} /></InspectorShell>;
  } else if (selection.kind === "settings") {
    inspector = <InspectorShell icon={<span className="grid size-[26px] place-items-center rounded-[7px] bg-sunken text-ink-2"><Settings2 className="size-3.5" aria-hidden /></span>} title="Settings"><SettingsPanel pageId={page.id} name={page.name} handle={handle} setHandle={setHandle} host={host} doc={doc} update={update} /></InspectorShell>;
  } else {
    inspector = <ProfileInspector doc={doc} update={update} images={images} setImages={setImages} />;
  }

  return (
    <div className="grid h-dvh grid-rows-[52px_auto_minmax(0,1fr)] bg-bg lg:grid-rows-[52px_minmax(0,1fr)]">
      <header className="flex min-w-0 items-center gap-2.5 px-3">
        <Link href="/links" aria-label="Back to your workspace" title="Back to your workspace" className="rounded-md p-1 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"><LogoMark className="h-[19px] w-[26px]" /></Link>
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 font-semibold text-muted-foreground">
          <Link href="/bio" className="shrink-0 hover:text-ink max-sm:sr-only">Link in bio</Link>
          <span aria-hidden className="max-sm:hidden">/</span>
          <span className="truncate text-ink">{page.name}</span>
        </nav>
        <span role="status" className={cn("hidden min-w-0 items-center gap-1.5 text-[12.5px] md:flex", invalid ? "text-danger" : "text-muted-foreground")} title={invalid ? status.message : undefined}>
          <span className={cn("size-[7px] shrink-0 rounded-full", invalid ? "bg-danger" : unpublished ? "bg-warn shadow-[0_0_0_3px_color-mix(in_oklab,var(--color-warn)_16%,transparent)]" : "bg-ok")} aria-hidden />
          <span className="truncate">{statusText}{invalid && `: ${status.message}`}</span>
        </span>
        <div className="ml-auto flex shrink-0 items-center gap-1">
          <Button size="icon-sm" variant="ghost" onClick={undo} disabled={!past.length} aria-label="Undo" title="Undo (Ctrl+Z)"><Undo2 /></Button>
          <Button size="icon-sm" variant="ghost" className="max-[359px]:hidden" onClick={redo} disabled={!future.length} aria-label="Redo" title="Redo (Ctrl+Shift+Z)"><Redo2 /></Button>
          {published && unpublished && (confirmDiscard ? (
            <span className="flex items-center gap-1">
              <Button size="sm" variant="destructive" onClick={discard}>Discard changes</Button>
              <Button size="sm" variant="ghost" onClick={() => setConfirmDiscard(false)}>Keep</Button>
            </span>
          ) : (
            <Button size="sm" variant="ghost" className="hidden sm:inline-flex" onClick={() => setConfirmDiscard(true)}>Discard</Button>
          ))}
          {published && <Button variant="outline" size="sm" className="hidden sm:inline-flex" render={<a href={`/@${handle}`} target="_blank" rel="noopener" />} nativeButton={false}><ExternalLink />View</Button>}
          <Button variant="brand" size="sm" onClick={publish} disabled={publishing || (!unpublished && published) || status.kind === "invalid"}>
            {publishing && <Loader2 className="animate-spin" aria-hidden />}
            {published ? <>Publish<span className="max-sm:hidden"> changes</span></> : "Publish"}
          </Button>
        </div>
      </header>

      {/* Phones get three views; tablets show the outline and the inspector together, so two. */}
      <div className="mx-2 mb-2 flex gap-0.5 rounded-[10px] bg-sunken p-[3px] md:hidden" role="group" aria-label="Editor view">
        {(["outline", "edit", "preview"] as const).map((v) => (
          <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={cn(viewTab, view === v && viewTabOn)}>
            {{ outline: "Page", edit: "Edit", preview: "Preview" }[v]}
          </button>
        ))}
      </div>
      <div className="mx-2 mb-2 hidden gap-0.5 rounded-[10px] bg-sunken p-[3px] md:flex lg:hidden" role="group" aria-label="Editor view">
        <button type="button" aria-pressed={view !== "preview"} onClick={() => setView("edit")} className={cn(viewTab, view !== "preview" && viewTabOn)}>Edit</button>
        <button type="button" aria-pressed={view === "preview"} onClick={() => setView("preview")} className={cn(viewTab, view === "preview" && viewTabOn)}>Preview</button>
      </div>

      <div className="grid min-h-0 gap-2 px-2 pb-2 md:grid-cols-[264px_minmax(0,1fr)] lg:grid-cols-[264px_minmax(0,1fr)_324px] xl:grid-cols-[280px_minmax(0,1fr)_344px]">
        <aside aria-label="Page outline" className={cn(panel, view === "outline" ? "flex" : view === "edit" ? "hidden md:flex" : "hidden lg:flex")}>
          <Outline doc={doc} update={update} selection={selection} onSelect={select} onAdd={addBlock} links={links} images={images} stats={stats} handle={handle} />
        </aside>

        <main ref={stage} aria-label="Preview" className={cn("relative min-h-0 overflow-hidden rounded-[14px] [container-type:size] shadow-[inset_0_0_0_1px_var(--line)]", view === "preview" ? "block md:col-span-2 lg:col-span-1" : "hidden lg:block")} style={{ background: "radial-gradient(var(--line-2) 1px, transparent 1.2px) 0 0 / 16px 16px, var(--bg)" }}>
          <div className="absolute top-3 left-1/2 z-10 flex -translate-x-1/2 gap-0.5 rounded-[11px] bg-surface p-1 shadow-[0_0_0_1px_var(--line),0_8px_24px_-14px_rgb(0_0_0/0.25)]" role="group" aria-label="Preview size">
            {(["phone", "desktop"] as const).map((d) => (
              <button key={d} type="button" aria-pressed={device === d} onClick={() => setDevice(d)} aria-label={d === "phone" ? "Phone preview" : "Desktop preview"} className={cn("grid h-[26px] w-[30px] place-items-center rounded-[7px] text-muted-foreground hover:text-ink", device === d && "bg-sunken text-ink")}>
                {d === "phone" ? <Smartphone className="size-[15px]" /> : <Laptop className="size-[15px]" />}
              </button>
            ))}
            {device === "phone" && scale !== null && (
              <span className="ml-0.5 flex items-center border-l border-line pl-1">
                <button type="button" onClick={() => stepZoom(-1)} disabled={scale <= ZOOMS[0]} aria-label="Zoom out" className="grid h-[26px] w-6 place-items-center rounded-[7px] text-muted-foreground hover:text-ink disabled:opacity-40"><Minus className="size-3.5" /></button>
                <Popover open={zoomMenu} onOpenChange={setZoomMenu}>
                  <PopoverTrigger render={<button type="button" aria-label="Zoom" className="h-[26px] min-w-[52px] rounded-[7px] px-1.5 text-[12px] font-semibold text-ink-2 tabular-nums hover:bg-sunken" />}>
                    {Math.round(scale * 100)}%
                  </PopoverTrigger>
                  <PopoverContent align="center" className="w-44 gap-0 p-1">
                    <button type="button" onClick={() => setZoom("fit")} className="flex h-8 items-center justify-between rounded-md px-2 text-left text-[13px] hover:bg-hover">
                      Fit to screen<span className="text-[12px] text-muted-foreground tabular-nums">{Math.round((fit ?? 1) * 100)}%</span>
                    </button>
                    <div className="my-1 h-px bg-line" />
                    {ZOOMS.map((z) => (
                      <button key={z} type="button" onClick={() => setZoom(z)} className="flex h-8 items-center justify-between rounded-md px-2 text-left text-[13px] tabular-nums hover:bg-hover">
                        {Math.round(z * 100)}%{zoom === z && <Check className="size-3.5" aria-hidden />}
                      </button>
                    ))}
                  </PopoverContent>
                </Popover>
                <button type="button" onClick={() => stepZoom(1)} disabled={scale >= ZOOMS[ZOOMS.length - 1]} aria-label="Zoom in" className="grid h-[26px] w-6 place-items-center rounded-[7px] text-muted-foreground hover:text-ink disabled:opacity-40"><Plus className="size-3.5" /></button>
              </span>
            )}
          </div>
          <div className="no-scrollbar absolute inset-0 overflow-auto">
          <div className="flex min-h-full min-w-fit items-center justify-center px-6 pt-14 pb-14">
          {(() => {
            const page = <BioPage doc={doc} refs={refs} preview selection={{ selected: selection.kind === "block" ? selection.id : selection.kind === "profile" ? "profile" : null, onSelect: (target) => select(target === "profile" ? { kind: "profile" } : { kind: "block", id: target }), tools }} />;
            if (device === "desktop") {
              return (
                <div className="h-[calc(100cqh-112px)] w-full max-w-[1000px] shrink-0 rounded-2xl bg-[#0e0e10] p-2 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.45)]">
                  <div ref={screen} className="no-scrollbar h-full overflow-y-auto rounded-lg">{page}</div>
                </div>
              );
            }
            const s = scale ?? 1;
            const w = PHONE.width + PHONE.bezel * 2;
            const h = PHONE.height + PHONE.bezel * 2;
            return (
              <div className={cn("relative shrink-0", scale === null && "invisible")} style={{ width: w * s, height: h * s }}>
                <div className="absolute top-0 left-0 origin-top-left rounded-[56px] bg-[#0e0e10] shadow-[0_40px_80px_-30px_rgb(0_0_0/0.45),inset_0_0_0_1px_rgb(255_255_255/0.08)]" style={{ width: w, height: h, padding: PHONE.bezel, transform: `scale(${s})` }}>
                  <div ref={screen} className="no-scrollbar h-full overflow-y-auto rounded-[46px]">{page}</div>
                </div>
              </div>
            );
          })()}
          </div>
          </div>
          <div className="absolute bottom-3 left-1/2 flex h-8 -translate-x-1/2 items-center gap-2 rounded-full bg-surface pr-1 pl-3 text-[12.5px] font-semibold whitespace-nowrap shadow-[0_0_0_1px_var(--line)]">
            <span><span className="font-normal text-muted-foreground">{host}/</span>@{handle}</span>
            {published ? <span className="flex items-center gap-1 text-[12px] text-ok"><Check className="size-3" aria-hidden />Live</span> : <span className="text-[12px] text-muted-foreground">Not published</span>}
            <button type="button" aria-label="Copy page address" onClick={() => copyText(`https://${host}/@${handle}`).then((ok) => toast(ok ? "Address copied" : "Couldn't copy the address"))} className="grid size-7 place-items-center rounded-full text-muted-foreground hover:bg-sunken hover:text-ink"><Copy className="size-3.5" aria-hidden /></button>
          </div>
        </main>

        <aside aria-label="Inspector" className={cn(panel, view === "edit" ? "flex" : view === "outline" ? "hidden md:flex" : "hidden lg:flex")}>{inspector}</aside>
      </div>
    </div>
  );
}
