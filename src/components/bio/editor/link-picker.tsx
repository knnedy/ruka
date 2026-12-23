"use client";

import { useState, useTransition } from "react";
import { ArrowLeft, Loader2, Plus, Search } from "lucide-react";
import { cn } from "cn";
import { shortenLink } from "@/app/(app)/links/actions";
import { Favicon } from "@/components/links/favicon";
import { siteHost } from "@/lib/links/site-color";
import { looksLikeUrl } from "@/lib/pages/link-label";
import type { EditorLink } from "./editor";

export type PickedLink = { link: EditorLink; isNew: boolean };

const strip = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "");

/** Choose a link: search your links, or paste an address to shorten it. */
export function LinkPicker({ links, usedIds, onPick, onBack, title = "Add a link", usedLabel = "On this page" }: {
  links: EditorLink[]; usedIds: Set<string>; onPick: (p: PickedLink) => void; onBack?: () => void; title?: string; usedLabel?: string;
}) {
  const [q, setQ] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const query = q.trim().toLowerCase();
  const isUrl = looksLikeUrl(q);
  // Links not on the page yet come first; the rest stay pickable for a second button.
  const matches = links
    .filter((l) => !query || l.slug.includes(query) || l.destination.toLowerCase().includes(query) || l.title?.toLowerCase().includes(query))
    .sort((a, b) => Number(usedIds.has(a.id)) - Number(usedIds.has(b.id)))
    .slice(0, 40);

  const shorten = () => start(async () => {
    setError(null);
    const destination = /^https?:\/\//i.test(q.trim()) ? q.trim() : `https://${q.trim()}`;
    const r = await shortenLink({ destination });
    if (!r.ok) return setError(r.error.fields?.destination?.[0] ?? r.error.message);
    onPick({ link: { id: r.data.id, slug: r.data.slug, destination, title: null, active: true }, isNew: true });
  });

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-1 px-1 pt-0.5 pb-1.5">
        {onBack && <button type="button" onClick={onBack} aria-label="Back to all blocks" className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-hover hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"><ArrowLeft className="size-4" /></button>}
        <b className={cn("text-[13.5px] font-semibold", !onBack && "px-1.5")}>{title}</b>
      </div>
      <label className="mx-1 flex h-9 items-center gap-2 rounded-lg bg-sunken px-2.5 shadow-[inset_0_0_0_1px_var(--line)] focus-within:shadow-[inset_0_0_0_1px_var(--ring)]">
        <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <span className="sr-only">Search your links, or paste a long link</span>
        <input
          autoFocus
          value={q}
          onChange={(e) => { setQ(e.target.value); setError(null); }}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            if (isUrl) shorten();
            else if (matches[0]) onPick({ link: matches[0], isNew: false });
          }}
          placeholder="Search your links, or paste a long link"
          inputMode="url"
          className="min-w-0 flex-1 bg-transparent text-[13.5px] outline-none placeholder:text-muted-foreground"
        />
      </label>
      {isUrl && (
        <button type="button" onClick={shorten} disabled={pending} className="mx-1 mt-1.5 flex items-center gap-2.5 rounded-lg bg-brand-soft px-2.5 py-2 text-left hover:brightness-[0.97] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-70">
          <span className="grid size-7 shrink-0 place-items-center rounded-md bg-brand-fill text-white">{pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Plus className="size-4" aria-hidden />}</span>
          <span className="min-w-0"><b className="block text-[13px] font-semibold text-brand-ink">Shorten and add</b><span className="block truncate text-[12px] text-ink-2">{strip(q.trim())}</span></span>
        </button>
      )}
      <p aria-live="polite" className="mx-2 mt-1.5 text-[12.5px] text-danger empty:hidden">{error}</p>
      {links.length === 0 ? (
        <p className="px-3 pt-3 pb-2 text-[12.5px] text-muted-foreground">You have no links yet. Paste one above and Ruka shortens it for you.</p>
      ) : (
        <>
          {!(isUrl && matches.length === 0) && <p className="px-2.5 pt-3 pb-1 text-[11.5px] font-semibold text-muted-foreground">{query ? `${matches.length} ${matches.length === 1 ? "match" : "matches"}` : "Your links"}</p>}
          <ul className="no-scrollbar max-h-[280px] overflow-y-auto">
            {matches.map((l) => (
              <li key={l.id}>
                <button type="button" onClick={() => onPick({ link: l, isNew: false })} className={cn("flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left hover:bg-hover focus-visible:bg-hover focus-visible:outline-none", !l.active && "opacity-60")}>
                  <Favicon host={siteHost(l.destination)} className="size-7 rounded-md" />
                  <span className="min-w-0 flex-1">
                    <b className="block truncate text-[13px] font-semibold">{l.title ?? strip(l.destination)}</b>
                    <span className="block truncate text-[12px] text-muted-foreground">/{l.slug}{l.title ? ` · ${strip(l.destination)}` : ""}</span>
                  </span>
                  {usedIds.has(l.id) ? <span className="shrink-0 text-[11.5px] text-muted-foreground">{usedLabel}</span> : !l.active && <span className="shrink-0 text-[11.5px] text-muted-foreground">Not working</span>}
                </button>
              </li>
            ))}
            {matches.length === 0 && !isUrl && <li className="px-2.5 py-3 text-[12.5px] text-muted-foreground">No links match. Paste a full address to shorten a new one.</li>}
          </ul>
        </>
      )}
    </div>
  );
}
