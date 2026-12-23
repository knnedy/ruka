"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Globe, Loader2, MoreHorizontal } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { checkDomainAction, removeDomainAction, setDefaultDomainAction, setDomainRootAction } from "@/app/(app)/domains/actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { copyText } from "@/lib/copy-text";
import type { DnsRecord } from "@/lib/domains/hostname";

export type DomainCardData = {
  id: string; hostname: string; status: "pending" | "connected"; isDefault: boolean; links: number;
  added: string; connected: string | null; checkedAt: string | null; registrable: string;
  root: { mode: "page" | "link" | "none"; pageId: string | null; linkId: string | null };
  records: DnsRecord[];
};
type Option = { id: string; label: string };

const card = "relative rounded-[14px] bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.04),0_0_0_1px_var(--line)]";
const scheme = (h: string) => (h.startsWith("localhost") ? "http" : "https");
const pill = "inline-flex h-[22px] items-center gap-1.5 rounded-full px-2 text-[12px] font-bold";

export function DomainCard({ d, pages, links, canRemove }: { d: DomainCardData; pages: Option[]; links: Option[]; canRemove: boolean }) {
  const router = useRouter();
  const [removing, setRemoving] = useState(false);
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<{ ok: boolean; error?: { message: string } }>, done?: string) => start(async () => {
    const r = await fn();
    if (!r.ok) return void toast(r.error?.message ?? "Something went wrong.");
    if (done) toast(done);
    router.refresh();
  });

  return (
    <article className={card} aria-label={d.hostname}>
      <div className="flex items-center gap-3.5 p-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-[11px] bg-sunken text-ink-2 shadow-[inset_0_0_0_1px_var(--line)]"><Globe className="size-5" aria-hidden /></span>
        <div className="min-w-0 flex-1">
          <h2 className="flex flex-wrap items-center gap-2 text-[15.5px] font-bold tracking-[-0.015em]">
            <span className="break-all">{d.hostname}</span>
            {d.status === "connected" ? <span className={cn(pill, "bg-ok/12 text-ok")}><i className="size-1.5 rounded-full bg-current" />Connected</span>
              : <span className={cn(pill, "bg-warn/15 text-warn")}><i className="size-1.5 animate-pulse rounded-full bg-current motion-reduce:animate-none" />Waiting for DNS</span>}
            {d.isDefault && d.status === "connected" && <span className={cn(pill, "bg-sunken text-ink-2 shadow-[inset_0_0_0_1px_var(--line-2)]")}>Default for new links</span>}
          </h2>
          <p className="mt-0.5 text-[12.5px] text-muted-foreground">
            {d.status === "connected" ? `${d.links} ${d.links === 1 ? "link" : "links"} · connected ${d.connected} · secure (https)` : `Added ${d.added} · ${d.links ? `${d.links} links` : "no links yet"}`}
          </p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger aria-label={`More for ${d.hostname}`} className="grid size-[34px] shrink-0 place-items-center rounded-[9px] text-muted-foreground hover:bg-hover hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"><MoreHorizontal className="size-[18px]" /></DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            {d.status === "connected" && <>
              <DropdownMenuItem onClick={() => window.open(`${scheme(d.hostname)}://${d.hostname}`, "_blank", "noopener")}>Open {d.hostname}</DropdownMenuItem>
              <DropdownMenuItem onClick={async () => toast((await copyText(`${scheme(d.hostname)}://${d.hostname}`)) ? "Address copied" : "Couldn't copy")}>Copy address</DropdownMenuItem>
              {!d.isDefault && <DropdownMenuItem onClick={() => run(() => setDefaultDomainAction({ id: d.id }), `New links will use ${d.hostname}`)}>Use for new links</DropdownMenuItem>}
              {canRemove && <DropdownMenuSeparator />}
            </>}
            {canRemove && <DropdownMenuItem variant="destructive" onClick={() => setRemoving(true)}>Remove domain</DropdownMenuItem>}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {d.status === "connected" ? <RootChoice d={d} pages={pages} links={links} disabled={pending} onSave={(root) => run(() => setDomainRootAction({ id: d.id, root }))} />
        : <Setup d={d} onConnected={() => { toast(`${d.hostname} is connected`); router.refresh(); }} />}

      <Dialog open={removing} onOpenChange={setRemoving}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>Remove {d.hostname}?</DialogTitle>
            <DialogDescription>
              {d.links ? `Its ${d.links} ${d.links === 1 ? "link stops" : "links stop"} working, and so does anything printed with them, including QR codes. You can add the domain again later, but those addresses stay retired.` : "Nothing uses it yet. You can add it again any time."}
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <DialogClose render={<Button variant="outline" autoFocus />}>Keep it</DialogClose>
            <Button variant="destructive" disabled={pending} onClick={() => { setRemoving(false); run(() => removeDomainAction({ id: d.id }), `${d.hostname} removed`); }}>Remove domain</Button>
          </div>
        </DialogContent>
      </Dialog>
    </article>
  );
}

const ROOT_TEXT = { page: "Your link in bio, so you can print just the domain", link: "A link you pick, like your shop or website", none: "A not-found page" };

function RootChoice({ d, pages, links, disabled, onSave }: { d: DomainCardData; pages: Option[]; links: Option[]; disabled: boolean; onSave: (root: unknown) => void }) {
  const [mode, setMode] = useState(d.root.mode);
  const pageId = d.root.pageId ?? pages[0]?.id ?? "";
  const linkId = d.root.linkId ?? "";
  const pick = (m: typeof mode) => {
    if (m === "page" && !pages[0]) return void toast("Make a link in bio first.");
    setMode(m);
    if (m === "page") onSave({ mode: "page", pageId });
    if (m === "none") onSave({ mode: "none" });
    if (m === "link" && linkId) onSave({ mode: "link", linkId });
  };
  const select = "h-8 min-w-0 max-w-full cursor-pointer rounded-lg bg-surface px-2 text-[13px] font-semibold shadow-[inset_0_0_0_1px_var(--line-2)] outline-none focus-visible:ring-2 focus-visible:ring-ring";
  return (
    <div className="flex items-center gap-3.5 border-t border-line px-4 py-3 max-sm:flex-wrap">
      <div className="min-w-0 flex-1">
        <b className="block font-semibold">{d.hostname} on its own opens</b>
        <small className="block text-[12.5px] text-muted-foreground">{ROOT_TEXT[mode]}</small>
        {mode === "page" && pages.length > 1 && (
          <select aria-label="Which link in bio" className={cn(select, "mt-2")} defaultValue={pageId} onChange={(e) => onSave({ mode: "page", pageId: e.target.value })}>
            {pages.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
        )}
        {mode === "link" && (
          <select aria-label="Which link" className={cn(select, "mt-2")} defaultValue={linkId} onChange={(e) => e.target.value && onSave({ mode: "link", linkId: e.target.value })}>
            <option value="" disabled>Pick a link</option>
            {links.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
          </select>
        )}
      </div>
      <div className="flex shrink-0 gap-0.5 rounded-[10px] bg-sunken p-[3px] shadow-[inset_0_0_0_1px_var(--line)] max-sm:w-full" role="radiogroup" aria-label={`What ${d.hostname} opens on its own`}>
        {([["page", "Link in bio"], ["link", "A link"], ["none", "Nothing"]] as const).map(([m, l]) => (
          <button key={m} type="button" role="radio" aria-checked={mode === m} disabled={disabled} onClick={() => pick(m)}
            className={cn("h-7 rounded-[7px] px-2.5 text-[12.5px] font-semibold whitespace-nowrap focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none max-sm:flex-1", mode === m ? "bg-surface text-ink shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_1px_var(--line)]" : "text-muted-foreground hover:text-ink")}>{l}</button>
        ))}
      </div>
    </div>
  );
}

const STEPS = ["Added", "DNS records", "Secure (https)", "Ready"];

function Setup({ d, onConnected }: { d: DomainCardData; onConnected: () => void }) {
  const [checking, setChecking] = useState(false);
  const [found, setFound] = useState<{ routing: boolean; ownership: boolean } | null>(null);
  const [checkedAt, setCheckedAt] = useState(d.checkedAt);
  const [ago, setAgo] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const check = async () => {
    setChecking(true);
    const r = await checkDomainAction({ id: d.id });
    setChecking(false);
    if (!r.ok) return void toast(r.error.message);
    setFound(r.data.found);
    setCheckedAt(r.data.checkedAt);
    if (r.data.status === "connected") onConnected();
  };

  // Checks every minute while the page is open and visible.
  const latest = useRef(check);
  useEffect(() => { latest.current = check; });
  useEffect(() => {
    const t = setInterval(() => { if (document.visibilityState === "visible") latest.current(); }, 60_000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    const tick = () => {
      if (!checkedAt) return setAgo(null);
      const s = Math.round((Date.now() - new Date(checkedAt).getTime()) / 1000);
      setAgo(s < 10 ? "just now" : s < 60 ? `${s} seconds ago` : `${Math.round(s / 60)} min ago`);
    };
    tick();
    const t = setInterval(tick, 5000);
    return () => clearInterval(t);
  }, [checkedAt]);

  const message = checking ? "Checking…"
    : !found ? (ago ? `Checking every minute. Last checked ${ago}: no records yet.` : "Add the records, then check. Ruka also checks every minute while you're here.")
    : found.routing && !found.ownership ? `Found the ${d.records[0].type} record. Still waiting for the TXT record. New records can take up to an hour to show up.`
    : !found.routing && found.ownership ? `Found the TXT record. Still waiting for the ${d.records[0].type} record. New records can take up to an hour to show up.`
    : "No records yet. New records can take up to an hour to show up.";

  const copy = async (key: string, text: string) => {
    if (await copyText(text)) { setCopied(key); setTimeout(() => setCopied((c) => (c === key ? null : c)), 1400); }
  };

  return (
    <>
      <ol className="flex overflow-x-auto px-4 pb-3.5" aria-label="Setup steps">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === 1 ? "step" : undefined} className={cn("flex flex-1 shrink-0 items-center gap-2 text-[12.5px] font-semibold after:mx-2 after:h-[1.5px] after:flex-1 after:rounded after:bg-line last:after:hidden", i === 0 ? "text-ink-2 after:bg-ok" : i === 1 ? "text-ink" : "text-muted-foreground/70")}>
            <span className={cn("grid size-[22px] shrink-0 place-items-center rounded-full text-[11.5px]", i === 0 ? "bg-ok text-white" : i === 1 ? "shadow-[inset_0_0_0_1.5px_var(--ink)]" : "shadow-[inset_0_0_0_1.5px_var(--line-2)]")}>{i === 0 ? <Check className="size-3" aria-hidden /> : i + 1}</span>
            <span className={cn(i > 1 && "max-sm:sr-only", i === 0 && "max-sm:sr-only")}>{s}</span>
          </li>
        ))}
      </ol>
      <div className="border-t border-line p-4">
        <p className="mb-3 text-[13.5px] text-ink-2">Add these two records where you bought <b className="text-ink">{d.registrable}</b> (your registrar or DNS provider). {d.records[0].type === "CNAME" ? "Your website there keeps working." : ""}</p>
        <div className="overflow-hidden rounded-xl shadow-[0_0_0_1px_var(--line-2)]">
          <div className="grid grid-cols-[76px_1fr_1.6fr] gap-3 bg-sunken px-3 py-2 text-[11.5px] font-semibold text-muted-foreground max-sm:hidden"><span>Type</span><span>Name</span><span>Value</span></div>
          {d.records.map((r) => (
            <div key={r.type} className="grid grid-cols-[76px_1fr_1.6fr] items-center gap-3 border-t border-line px-3 py-2.5 first:border-t-0 sm:first:border-t max-sm:grid-cols-1 max-sm:gap-1.5">
              <span className="text-[12.5px] font-bold"><span className="font-normal text-muted-foreground sm:hidden">Type </span>{r.type}</span>
              {([["name", "Name", r.name], ["value", "Value", r.value]] as const).map(([k, label, text]) => (
                <span key={k} className="flex min-w-0 items-center gap-2">
                  <span className="w-11 shrink-0 text-[11.5px] text-muted-foreground sm:hidden">{label}</span>
                  <code className="min-w-0 flex-1 truncate font-mono text-[12.5px]">{text}</code>
                  <button type="button" onClick={() => copy(`${r.type}${k}`, text)} aria-label={`Copy ${r.type} ${label.toLowerCase()}`}
                    className={cn("h-[26px] shrink-0 rounded-[7px] bg-sunken px-2 text-[12px] font-semibold shadow-[inset_0_0_0_1px_var(--line-2)] hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", copied === `${r.type}${k}` ? "text-ok" : "text-ink-2")}>
                    {copied === `${r.type}${k}` ? "Copied" : "Copy"}
                  </button>
                </span>
              ))}
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2.5 text-[12.5px] text-muted-foreground">
          {checking ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : <span className="size-3.5 rounded-full border-2 border-line-2 border-t-ink-2 motion-safe:animate-spin" aria-hidden />}
          <span aria-live="polite" className="min-w-0 flex-1">{message}</span>
          <Button variant="outline" size="sm" className="max-sm:w-full" disabled={checking} onClick={check}>Check now</Button>
        </div>
        <p className="mt-3 text-[12.5px] text-muted-foreground">Can&apos;t find where to add records? Look for &ldquo;DNS&rdquo; or &ldquo;DNS management&rdquo; in your registrar&apos;s settings, or ask their support to add these two.</p>
      </div>
    </>
  );
}
