"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { ChevronLeft, ExternalLink, Laptop, Loader2, Redo2, Smartphone, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { discardDraftAction, publishPageAction, saveDraftAction } from "@/app/(app)/bio/actions";
import { BioPage } from "@/components/bio/bio-page";
import { Button } from "@/components/ui/button";
import { pageDocumentSchema, type PageDocument } from "@/lib/pages/document";
import type { ContrastIssue } from "@/lib/pages/themes";
import { ContentPanel } from "./content-panel";
import { DesignPanel } from "./design-panel";
import { SettingsPanel } from "./settings-panel";

export type EditorLink = { id: string; slug: string; destination: string; active: boolean };
export type EditorProps = {
  page: { id: string; handle: string; name: string; published: boolean; hasChanges: boolean };
  initial: PageDocument;
  links: EditorLink[];
  images: Record<string, string>;
  host: string;
};

type Status = { kind: "saved" } | { kind: "saving" } | { kind: "dirty" } | { kind: "invalid"; message: string } | { kind: "error"; message: string };
const HISTORY = 60;

export function PageEditor({ page, initial, links: initialLinks, images: initialImages, host }: EditorProps) {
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
  const [tab, setTab] = useState<"content" | "design" | "settings">("content");
  const [device, setDevice] = useState<"phone" | "desktop">("phone");
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [publishing, startPublish] = useTransition();
  const first = useRef(true);
  const saveSeq = useRef(0);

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

  const statusText = {
    saved: unpublished ? "Unpublished changes" : published ? "Live" : "Draft saved",
    saving: "Saving…",
    dirty: "Unsaved",
    invalid: "Not saved",
    error: "Not saved",
  }[status.kind];

  return (
    <div className="grid h-screen grid-rows-[60px_minmax(0,1fr)] bg-bg">
      <header className="flex items-center gap-2 border-b bg-surface px-3 sm:gap-3 sm:px-4">
        <Link href="/bio" className="flex items-center gap-1 rounded-md px-1 font-semibold text-muted-foreground hover:text-ink"><ChevronLeft className="size-4" /><span className="hidden sm:inline">Bio pages</span></Link>
        <span className="hidden h-[34px] items-center rounded-[10px] bg-sunken px-3 font-semibold sm:flex"><span className="font-normal text-muted-foreground">{host}/</span>@{handle}</span>
        <span role="status" className={cn("flex items-center gap-1.5 text-[13px] font-semibold", status.kind === "invalid" || status.kind === "error" ? "text-danger" : unpublished ? "text-warn" : "text-ok")}>
          <span className="size-[7px] rounded-full bg-current" aria-hidden />
          <span className="max-w-[40vw] truncate" title={status.kind === "invalid" || status.kind === "error" ? status.message : undefined}>
            {statusText}{(status.kind === "invalid" || status.kind === "error") && <span className="hidden font-normal sm:inline">: {status.message}</span>}
          </span>
        </span>
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <Button size="icon-sm" variant="ghost" onClick={undo} disabled={!past.length} aria-label="Undo"><Undo2 /></Button>
          <Button size="icon-sm" variant="ghost" onClick={redo} disabled={!future.length} aria-label="Redo"><Redo2 /></Button>
          <div className="hidden rounded-[10px] bg-sunken p-[3px] md:flex" role="group" aria-label="Preview size">
            {(["phone", "desktop"] as const).map((d) => (
              <button key={d} type="button" aria-pressed={device === d} onClick={() => setDevice(d)} className={cn("grid h-[30px] w-[34px] place-items-center rounded-[7px] text-muted-foreground", device === d && "bg-surface text-ink shadow-[0_0_0_1px_var(--line)]")} aria-label={d === "phone" ? "Phone preview" : "Desktop preview"}>
                {d === "phone" ? <Smartphone className="size-4" /> : <Laptop className="size-4" />}
              </button>
            ))}
          </div>
          {published && <a href={`/@${handle}`} target="_blank" className="hidden sm:block"><Button variant="outline" size="sm" render={<span />} nativeButton={false}><ExternalLink />View</Button></a>}
          {published && unpublished && (confirmDiscard ? (
            <span className="flex items-center gap-1">
              <Button size="sm" variant="destructive" onClick={discard}>Discard changes</Button>
              <Button size="sm" variant="ghost" onClick={() => setConfirmDiscard(false)}>Keep</Button>
            </span>
          ) : (
            <Button size="sm" variant="ghost" className="hidden sm:inline-flex" onClick={() => setConfirmDiscard(true)}>Discard</Button>
          ))}
          <Button variant="brand" size="sm" onClick={publish} disabled={publishing || (!unpublished && published) || status.kind === "invalid"}>
            {publishing && <Loader2 className="animate-spin" aria-hidden />}
            {published ? "Publish changes" : "Publish"}
          </Button>
        </div>
      </header>

      <div className="grid min-h-0 md:grid-cols-[400px_minmax(0,1fr)]">
        <aside className="flex min-h-0 flex-col border-r bg-surface">
          <div role="tablist" aria-label="Editor" className="flex gap-1 border-b px-4 pt-3">
            {(["content", "design", "settings"] as const).map((t) => (
              <button key={t} role="tab" type="button" aria-selected={tab === t} onClick={() => setTab(t)} className={cn("px-3 pt-1.5 pb-2.5 font-semibold text-muted-foreground capitalize", tab === t && "text-ink shadow-[inset_0_-2px_var(--ink)]")}>{t}</button>
            ))}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto" role="tabpanel">
            {tab === "content" && <ContentPanel doc={doc} update={update} links={links} setLinks={setLinks} images={images} setImages={setImages} host={host} />}
            {tab === "design" && <DesignPanel doc={doc} update={update} warnings={warnings} images={images} setImages={setImages} />}
            {tab === "settings" && <SettingsPanel pageId={page.id} name={page.name} handle={handle} setHandle={setHandle} host={host} doc={doc} update={update} />}
          </div>
        </aside>
        <main className="hidden min-h-0 flex-col items-center justify-center gap-4 overflow-hidden p-6 md:flex" aria-label="Preview">
          <div className={cn("overflow-hidden bg-[#0e0e10] shadow-[0_30px_60px_-30px_rgb(0_0_0/0.45)]", device === "phone" ? "h-[min(660px,100%)] w-[330px] shrink-0 rounded-[46px] p-2.5" : "h-full w-full max-w-[1000px] rounded-2xl p-2")}>
            <div className={cn("h-full overflow-y-auto", device === "phone" ? "rounded-[37px]" : "rounded-lg")}>
              <BioPage doc={doc} refs={{ links: Object.fromEntries(links.map((l) => [l.id, { href: `/${l.slug}`, active: l.active }])), images }} preview />
            </div>
          </div>
          <p className="text-[13px] text-muted-foreground">Changes show here straight away. Visitors see them when you publish.</p>
        </main>
      </div>
    </div>
  );
}
