"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cn } from "cn";
import { bulkDeleteLinksAction, bulkUpdateLinksAction } from "@/app/(app)/links/actions";
import { CheckIcon, PauseIcon, TagIcon, TrashIcon, XIcon } from "@/components/ruka/icons";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { tagColor } from "@/lib/links/tag-color";

export type BulkRow = { id: string; paused: boolean; tags: { id: string; name: string }[] };
type Tag = { id: string; name: string };

const plural = (n: number) => `${n} ${n === 1 ? "link" : "links"}`;
const tool = "inline-flex h-9 items-center gap-1.5 rounded-[10px] px-2.5 text-[13px] font-semibold text-white/85 transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none disabled:opacity-50 aria-expanded:bg-white/10";

/** Floats over the list while Links are selected: tag, pause or resume, delete. */
export function BulkBar({ selected, total, tags, onSelectAll, onClear }: { selected: BulkRow[]; total: number; tags: Tag[]; onSelectAll: () => void; onClear: () => void }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [confirm, setConfirm] = useState(false);
  const [shown, setShown] = useState(selected);
  // Keep the last selection on screen while the bar slides away; `selected` must be memoised.
  if (selected.length > 0 && selected !== shown) setShown(selected);
  const rows = selected.length > 0 ? selected : shown;
  const open = selected.length > 0;
  const ids = rows.map((r) => r.id);
  const allPaused = rows.length > 0 && rows.every((r) => r.paused);

  const run = (fn: () => Promise<{ ok: true } | { ok: false; error: { message: string } }>, done: string, after?: () => void) =>
    start(async () => {
      const r = await fn();
      if (!r.ok) return void toast(r.error.message);
      toast(done);
      after?.();
      router.refresh();
    });

  return (
    <>
      <div
        role="toolbar"
        aria-label="Selected links"
        inert={!open}
        data-open={open || undefined}
        className="fixed bottom-[80px] left-1/2 z-40 flex max-w-[calc(100vw-24px)] -translate-x-1/2 translate-y-3 items-center gap-0.5 rounded-2xl bg-ink p-1.5 text-white opacity-0 shadow-[0_12px_32px_-8px_rgb(0_0_0/0.35),0_2px_6px_rgb(0_0_0/0.12)] transition-[opacity,translate] duration-200 ease-out data-open:translate-y-0 data-open:opacity-100 motion-reduce:translate-y-0 motion-reduce:transition-opacity md:bottom-6 md:ml-[116px] dark:bg-[#2a2a2f] dark:ring-1 dark:ring-white/10"
      >
        <button type="button" onClick={onClear} aria-label="Clear selection" className={cn(tool, "w-9 justify-center px-0")}><XIcon width={16} height={16} /></button>
        <span aria-live="polite" className="px-1.5 text-[13px] font-semibold whitespace-nowrap tabular-nums">{rows.length} selected</span>
        {rows.length < total && <button type="button" onClick={onSelectAll} className={cn(tool, "text-white/70 max-sm:hidden")}>Select all {total}</button>}
        <span className="mx-1 h-5 w-px bg-white/15" aria-hidden />
        <TagMenu rows={rows} tags={tags} pending={pending} onChange={(change, done) => run(() => bulkUpdateLinksAction({ ids, ...change }), done)} />
        <button type="button" disabled={pending} className={tool} onClick={() => run(() => bulkUpdateLinksAction({ ids, status: allPaused ? "active" : "paused" }), allPaused ? `${plural(rows.length)} live again` : `Paused ${plural(rows.length)}`)}>
          {allPaused ? <ResumeIcon /> : <PauseIcon width={15} height={15} />}
          <span className="max-sm:sr-only">{allPaused ? "Resume" : "Pause"}</span>
        </button>
        <button type="button" disabled={pending} className={cn(tool, "text-[#ff9b8f] hover:text-[#ffb4aa]")} onClick={() => setConfirm(true)}>
          <TrashIcon width={15} height={15} />
          <span className="max-sm:sr-only">Delete</span>
        </button>
      </div>
      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>Delete {plural(rows.length)}?</DialogTitle>
            <DialogDescription>Anyone who opens them, or scans their QR codes, gets a not-found page. Their stats go too. The addresses can&apos;t be used again.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Keep them</DialogClose>
            <Button variant="destructive" disabled={pending} onClick={() => run(() => bulkDeleteLinksAction({ ids }), `Deleted ${plural(rows.length)}`, () => { setConfirm(false); onClear(); })}>
              Delete {plural(rows.length)}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

const ResumeIcon = () => (
  <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" /></svg>
);

type Change = { addTags?: string[]; removeTagIds?: string[] };

/** Each tag shows whether all, some or none of the selection has it; picking it adds or removes. */
function TagMenu({ rows, tags, pending, onChange }: { rows: BulkRow[]; tags: Tag[]; pending: boolean; onChange: (change: Change, done: string) => void }) {
  const [q, setQ] = useState("");
  const term = q.trim().replace(/\s+/g, " ");
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of rows) for (const t of r.tags) m.set(t.id, (m.get(t.id) ?? 0) + 1);
    return m;
  }, [rows]);
  const shown = tags.filter((t) => t.name.toLowerCase().includes(term.toLowerCase()));
  const exact = tags.some((t) => t.name.toLowerCase() === term.toLowerCase());
  const n = rows.length;

  const toggle = (t: Tag) => {
    const all = counts.get(t.id) === n;
    onChange(all ? { removeTagIds: [t.id] } : { addTags: [t.name] }, all ? `Removed “${t.name}” from ${plural(n)}` : `Added “${t.name}” to ${plural(n)}`);
  };
  const add = () => {
    if (!term || exact) return;
    onChange({ addTags: [term] }, `Added “${term}” to ${plural(n)}`);
    setQ("");
  };

  return (
    <Popover onOpenChange={(o) => { if (!o) setQ(""); }}>
      <PopoverTrigger disabled={pending} className={tool}><TagIcon width={15} height={15} /><span className="max-sm:sr-only">Tags</span></PopoverTrigger>
      <PopoverContent side="top" sideOffset={10} className="w-64 gap-1 p-1.5">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (shown.length === 1 && exact) toggle(shown[0]); else add(); } }}
          placeholder="Find or add a tag"
          aria-label="Find or add a tag"
          maxLength={32}
          className="h-9 rounded-lg bg-sunken px-2.5 text-[13px] outline-none placeholder:text-muted-foreground focus-visible:shadow-[inset_0_0_0_1px_var(--ring)]"
        />
        <ul className="no-scrollbar max-h-[240px] overflow-y-auto">
          {shown.map((t) => {
            const c = counts.get(t.id) ?? 0;
            const state = c === n ? "all" : c > 0 ? "some" : "none";
            return (
              <li key={t.id}>
                <button
                  type="button"
                  aria-pressed={state === "all" ? true : state === "some" ? "mixed" : false}
                  disabled={pending}
                  onClick={() => toggle(t)}
                  className="flex h-9 w-full items-center gap-2.5 rounded-md px-2 text-left text-[13px] hover:bg-hover focus-visible:bg-hover focus-visible:outline-none disabled:opacity-60"
                >
                  <span className={cn("grid size-4 shrink-0 place-items-center rounded-[4px] shadow-[inset_0_0_0_1px_var(--line-2)]", state !== "none" && "bg-ink text-surface shadow-none")} aria-hidden>
                    {state === "all" ? <CheckIcon width={12} height={12} /> : state === "some" ? <i className="h-[2px] w-2 rounded-full bg-current" /> : null}
                  </span>
                  <i className="size-1.5 shrink-0 rounded-[2px]" style={{ background: tagColor(t.name) }} aria-hidden />
                  <span className="min-w-0 flex-1 truncate">{t.name}</span>
                  {state === "some" && <span className="text-[11.5px] text-muted-foreground">{c} of {n}</span>}
                </button>
              </li>
            );
          })}
          {term && !exact && (
            <li>
              <button type="button" disabled={pending} onClick={add} className="flex h-9 w-full items-center gap-2.5 rounded-md px-2 text-left text-[13px] hover:bg-hover focus-visible:bg-hover focus-visible:outline-none">
                <span className="grid size-4 place-items-center text-muted-foreground" aria-hidden>+</span>
                <span className="truncate">Add “<b className="font-semibold">{term}</b>”</span>
              </button>
            </li>
          )}
          {!term && tags.length === 0 && <li className="px-2 py-2.5 text-[12.5px] text-muted-foreground">No tags yet. Type one to add it.</li>}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
