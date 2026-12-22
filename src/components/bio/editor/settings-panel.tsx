"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { deletePageAction, renamePageAction } from "@/app/(app)/bio/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { PageDocument } from "@/lib/pages/document";

export function SettingsPanel({ pageId, name, handle, setHandle, host, doc, update }: {
  pageId: string;
  name: string;
  handle: string;
  setHandle: (h: string) => void;
  host: string;
  doc: PageDocument;
  update: (change: (d: PageDocument) => PageDocument) => void;
}) {
  const router = useRouter();
  const [draftHandle, setDraftHandle] = useState(handle);
  const [pageName, setPageName] = useState(name);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, start] = useTransition();
  const setSeo = (patch: Partial<PageDocument["seo"]>) => update((d) => ({ ...d, seo: { ...d.seo, ...patch } }));

  return (
    <div className="flex flex-col">
      <section className="flex flex-col gap-2.5 border-b px-3.5 py-4">
        <h3 className="text-[11.5px] font-semibold text-muted-foreground">Address and name</h3>
        <label htmlFor="settings-handle" className="text-[13px] font-semibold">Page address</label>
        <div className="flex h-10 items-center rounded-md border border-input bg-surface pl-3 focus-within:border-ring focus-within:ring-3 focus-within:ring-sunken">
          <span className="text-muted-foreground">{host}/@</span>
          <input id="settings-handle" value={draftHandle} onChange={(e) => setDraftHandle(e.target.value)} spellCheck={false} autoComplete="off" className="h-full min-w-0 flex-1 bg-transparent pl-px font-semibold outline-none" />
        </div>
        <label htmlFor="settings-name" className="text-[13px] font-semibold">Name in your dashboard</label>
        <Input id="settings-name" value={pageName} maxLength={80} onChange={(e) => setPageName(e.target.value)} />
        <Button
          type="button"
          size="sm"
          className="self-start"
          disabled={pending || (draftHandle === handle && pageName === name)}
          onClick={() => start(async () => {
            const r = await renamePageAction({ id: pageId, handle: draftHandle, name: pageName });
            if (!r.ok) return setMsg({ ok: false, text: r.error.fields?.handle?.[0] ?? r.error.message });
            setHandle(r.data.handle);
            setDraftHandle(r.data.handle);
            setMsg({ ok: true, text: `Saved. Your page is at ${host}/@${r.data.handle}. The old address stops working.` });
          })}
        >
          {pending && <Loader2 className="animate-spin" aria-hidden />}Save address
        </Button>
        {msg && <p aria-live="polite" className={msg.ok ? "text-[13px] text-ok" : "text-[13px] text-danger"}>{msg.text}</p>}
      </section>

      <section className="flex flex-col gap-2.5 border-b px-3.5 py-4">
        <h3 className="text-[11.5px] font-semibold text-muted-foreground">Search and sharing</h3>
        <label htmlFor="seo-title" className="text-[13px] font-semibold">Title <span className="font-normal text-muted-foreground">(defaults to your name)</span></label>
        <Input id="seo-title" value={doc.seo.title ?? ""} maxLength={70} onChange={(e) => setSeo({ title: e.target.value || null })} />
        <label htmlFor="seo-description" className="text-[13px] font-semibold">Description <span className="font-normal text-muted-foreground">(defaults to your bio)</span></label>
        <Textarea id="seo-description" value={doc.seo.description ?? ""} maxLength={200} rows={2} onChange={(e) => setSeo({ description: e.target.value || null })} />
        <label className="flex items-center justify-between gap-3 text-[13px]">
          <span><b className="block font-semibold">Show in search engines</b><small className="text-muted-foreground">Turn off to keep the page out of Google.</small></span>
          <Switch checked={doc.seo.indexable} onCheckedChange={(v) => setSeo({ indexable: v })} />
        </label>
        <label className="flex items-center justify-between gap-3 text-[13px]">
          <span><b className="block font-semibold">&ldquo;Made with Ruka&rdquo; footer</b><small className="text-muted-foreground">Free to remove.</small></span>
          <Switch checked={doc.showFooter} onCheckedChange={(v) => update((d) => ({ ...d, showFooter: v }))} />
        </label>
      </section>

      <section className="m-3.5 flex flex-col gap-2.5 rounded-[10px] border border-danger/30 p-3">
        <h3 className="text-[13px] font-semibold text-danger">Delete page</h3>
        <p className="text-[13px] text-ink-2">Removes the page and its stats. Your links keep working.</p>
        {confirmDelete ? (
          <div className="flex gap-2">
            <Button type="button" size="sm" variant="destructive" onClick={() => start(async () => { const r = await deletePageAction({ id: pageId }); if (r.ok) router.push("/bio"); })}>Delete for good</Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setConfirmDelete(false)}>Keep it</Button>
          </div>
        ) : (
          <Button type="button" size="sm" variant="destructive" className="self-start" onClick={() => setConfirmDelete(true)}>Delete page</Button>
        )}
      </section>
    </div>
  );
}
