"use client";

import { Command } from "cmdk";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { jumpSearchAction } from "@/app/(app)/jump-actions";
import { GearIcon, GlobeIcon, LinksIcon, PageIcon, PlusIcon, QrSmallIcon, SearchIcon, StatsIcon, QrIcon } from "@/components/ruka/icons";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { copyText } from "@/lib/copy-text";
import type { JumpResults } from "@/server/services/jump";

export const JUMP_EVENT = "ruka:jump";
export const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform);
export const openJumpMenu = () => window.dispatchEvent(new Event(JUMP_EVENT));

const shortUrl = (host: string, slug: string) => `${host.startsWith("localhost") ? "http" : "https"}://${host}/${slug}`;
const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

const GO = [
  { label: "Links", href: "/links", icon: LinksIcon },
  { label: "Link in bio", href: "/bio", icon: PageIcon },
  { label: "QR codes", href: "/qr", icon: QrIcon },
  { label: "Stats", href: "/stats", icon: StatsIcon },
  { label: "Domains", href: "/domains", icon: GlobeIcon },
  { label: "Settings", href: "/settings", icon: GearIcon },
];
const CREATE = [
  { label: "New link", href: "/links?new=1", icon: PlusIcon, words: "shorten create add" },
  { label: "New QR code", href: "/qr?new=1", icon: PlusIcon, words: "create make" },
  { label: "Add a domain", href: "/domains?add=1", icon: PlusIcon, words: "custom connect" },
];

const has = (term: string, s: string) => !term || s.toLowerCase().includes(term);
const goItems = (term: string) => GO.filter((g) => has(term, g.label));
const createItems = (term: string) => CREATE.filter((c) => has(term, `${c.label} ${c.words}`));
// The row Enter opens once results arrive: the best Link, else the first thing listed.
function firstValue(r: JumpResults, q: string) {
  const term = q.trim().toLowerCase();
  if (r.links[0]) return `link:${r.links[0].id}`;
  if (r.pages[0]) return `page:${r.pages[0].id}`;
  const [a, b] = term ? [goItems(term), createItems(term)] : [createItems(term), goItems(term)];
  return a[0]?.href ?? b[0]?.href ?? "";
}

const item = "flex h-11 cursor-pointer items-center gap-3 rounded-[10px] px-2.5 text-[14px] text-ink-2 select-none data-[selected=true]:bg-sunken data-[selected=true]:text-ink data-[selected=true]:shadow-[inset_0_0_0_1px_var(--line)]";
const heading = "[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:pt-2.5 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-[11.5px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-muted-foreground";
const tile = "grid size-7 shrink-0 place-items-center rounded-lg bg-sunken text-ink-2 shadow-[inset_0_0_0_1px_var(--line)]";

/** ⌘K, / or the search box: find a Link or Page, go anywhere, start something new. */
export function JumpMenu() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const mac = useSyncExternalStore(() => () => {}, isMac, () => true);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<JumpResults | null>(null);
  const [loading, setLoading] = useState(false);
  const [value, setValue] = useState("");
  const seq = useRef(0);
  const isOpen = useRef(false);
  useEffect(() => { isOpen.current = open; }, [open]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Asks the server shortly after typing stops; an older answer never replaces a newer one.
  const search = (next: string) => {
    setQ(next);
    setValue("");
    const mine = ++seq.current;
    setLoading(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const r = await jumpSearchAction({ q: next });
      if (mine !== seq.current) return;
      setLoading(false);
      if (!r.ok) return;
      setResults(r.data);
      setValue(firstValue(r.data, next));
    }, next ? 140 : 0);
  };
  const latest = useRef(search);
  useEffect(() => { latest.current = search; });

  useEffect(() => {
    const show = () => { setOpen(true); latest.current(""); };
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest("input, textarea, select, [contenteditable]");
      const cmdK = e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey);
      if (cmdK || (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey)) {
        e.preventDefault();
        if (cmdK && isOpen.current) return setOpen(false);
        show();
      }
    };
    window.addEventListener(JUMP_EVENT, show);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener(JUMP_EVENT, show); window.removeEventListener("keydown", onKey); clearTimeout(timer.current); };
  }, []);

  const close = (o: boolean) => { setOpen(o); if (!o) { setQ(""); setValue(""); } };
  const go = (href: string) => { close(false); if (href !== pathname) router.push(href); };
  const copy = async (url: string) => { close(false); toast((await copyText(url)) ? `Copied ${bare(url)}` : "Couldn't copy. Select the address and copy it instead."); };

  const term = q.trim().toLowerCase();
  const goTo = goItems(term);
  const create = createItems(term);
  const links = results?.links ?? [];
  const pages = results?.pages ?? [];
  const nothing = !loading && results && !links.length && !pages.length && !goTo.length && !create.length;

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent showCloseButton={false} className="top-[12vh] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-[560px] max-sm:top-3 max-sm:w-[calc(100%-24px)]">
        <DialogTitle className="sr-only">Jump to</DialogTitle>
        <DialogDescription className="sr-only">Search your links and link in bio, or go to a page.</DialogDescription>
        <Command shouldFilter={false} loop value={value} onValueChange={setValue}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || !(e.metaKey || e.ctrlKey) || !value.startsWith("link:")) return;
            const l = links.find((x) => `link:${x.id}` === value);
            if (l) { e.preventDefault(); copy(shortUrl(l.host, l.slug)); }
          }}>
          <div className="flex items-center gap-2.5 border-b border-line px-4">
            <SearchIcon width={17} height={17} className="shrink-0 text-muted-foreground" />
            <Command.Input value={q} onValueChange={search} placeholder="Search links, link in bio, or jump to…" aria-label="Search"
              className="h-[52px] min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted-foreground" />
            {loading && q && <span className="size-3.5 shrink-0 rounded-full border-2 border-line-2 border-t-ink-2 motion-safe:animate-spin" aria-hidden />}
          </div>
          <Command.List className={`max-h-[min(420px,60vh)] overflow-y-auto overscroll-contain p-1.5 ${heading}`}>
            {nothing && <p className="px-3 py-8 text-center text-[13.5px] text-muted-foreground">Nothing matches &ldquo;{q.trim()}&rdquo;. Try part of the address or where it goes.</p>}
            {links.length > 0 && (
              <Command.Group heading={term ? "Links" : "Recent links"}>
                {links.map((l) => (
                  <Command.Item key={l.id} value={`link:${l.id}`} onSelect={() => go(`/links/${l.id}`)} className={item}>
                    <span className={tile}><LinksIcon width={15} height={15} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-ink">{l.host}/{l.slug}</span>
                      <span className="block truncate text-[12.5px] text-muted-foreground">{l.title ? `${l.title} · ` : ""}{bare(l.destination)}</span>
                    </span>
                    {l.hasQr && <QrSmallIcon width={15} height={15} className="shrink-0 text-muted-foreground" aria-label="Has a QR code" />}
                  </Command.Item>
                ))}
              </Command.Group>
            )}
            {term && links.length > 0 && (
              <Command.Item value="search-all" onSelect={() => go(`/links?q=${encodeURIComponent(q.trim())}`)} className={item}>
                <span className={tile}><SearchIcon width={15} height={15} /></span>
                <span className="min-w-0 flex-1 truncate">See every link matching &ldquo;<b className="font-semibold text-ink">{q.trim()}</b>&rdquo;</span>
              </Command.Item>
            )}
            {pages.length > 0 && (
              <Command.Group heading="Link in bio">
                {pages.map((p) => (
                  <Command.Item key={p.id} value={`page:${p.id}`} onSelect={() => go(`/bio/${p.id}`)} className={item}>
                    <span className={tile}><PageIcon width={15} height={15} /></span>
                    <span className="min-w-0 flex-1"><span className="block truncate font-semibold text-ink">{p.name}</span><span className="block truncate text-[12.5px] text-muted-foreground">@{p.handle} · open the editor</span></span>
                  </Command.Item>
                ))}
              </Command.Group>
            )}
            {!term && (<>{create.length > 0 && (
              <Command.Group heading="Create">
                {create.map((c) => (
                  <Command.Item key={c.href} value={c.href} onSelect={() => go(c.href)} className={item}>
                    <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand"><c.icon width={15} height={15} /></span>{c.label}
                  </Command.Item>
                ))}
              </Command.Group>
            )}</>)}
            {goTo.length > 0 && (
              <Command.Group heading="Go to">
                {goTo.map((g) => (
                  <Command.Item key={g.href} value={g.href} onSelect={() => go(g.href)} className={item}>
                    <span className={tile}><g.icon width={15} height={15} /></span>{g.label}
                  </Command.Item>
                ))}
              </Command.Group>
            )}
            {term && (<>{create.length > 0 && (
              <Command.Group heading="Create">
                {create.map((c) => (
                  <Command.Item key={c.href} value={c.href} onSelect={() => go(c.href)} className={item}>
                    <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand"><c.icon width={15} height={15} /></span>{c.label}
                  </Command.Item>
                ))}
              </Command.Group>
            )}</>)}
          </Command.List>
          <div className="flex items-center gap-4 border-t border-line bg-sunken px-4 py-2 text-[12px] text-muted-foreground max-sm:hidden">
            <span><Kbd>↑</Kbd><Kbd>↓</Kbd> move</span><span><Kbd>↵</Kbd> open</span>
            {value.startsWith("link:") && <span><Kbd>{mac ? "⌘" : "Ctrl"}</Kbd><Kbd>↵</Kbd> copy short link</span>}
            <span className="ml-auto"><Kbd>esc</Kbd> close</span>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return <kbd className="mr-1 inline-grid h-[18px] min-w-[18px] place-items-center rounded-[5px] bg-surface px-1 font-sans text-[11px] font-semibold text-ink-2 shadow-[inset_0_0_0_1px_var(--line-2)]">{children}</kbd>;
}
